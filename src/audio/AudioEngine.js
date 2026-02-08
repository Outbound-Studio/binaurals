/**
 * AudioEngine - Web Audio API abstraction for binaural beat generation.
 *
 * Each generator creates two sine-wave oscillators routed to separate
 * stereo channels via a ChannelMergerNode:
 *   Left  channel frequency = baseFrequency - beatFrequency / 2
 *   Right channel frequency = baseFrequency + beatFrequency / 2
 *
 * All generators are summed into a shared master GainNode before
 * reaching the AudioContext destination (speakers / headphones).
 */
export default class AudioEngine {
  constructor() {
    this.ctx = null; // AudioContext – created lazily on first start()
    this.masterGain = null;  // 1/N auto-scaling node
    this.userGain = null;    // user-controlled master volume node
    this.generators = new Map(); // id -> { oscL, oscR, gainL, gainR, merger }
    this.pinkNoise = null;   // { source, gain } – when active
    this.isPlaying = false;
  }

  /* ------------------------------------------------------------------ */
  /*  Lifecycle                                                          */
  /* ------------------------------------------------------------------ */

  /**
   * Ensure an AudioContext exists (created on first call).
   * Must be called from a user-gesture handler to satisfy autoplay policy.
   */
  _ensureContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();

      // Master gain – auto-scaled by 1/N to guarantee the sum of N generators
      // never clips, regardless of individual volume settings.
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1;

      // User-controlled master volume (separate from the 1/N auto-scaling).
      this.userGain = this.ctx.createGain();
      this.userGain.gain.value = 0.75;

      // Chain: generators -> masterGain (1/N) -> userGain (user vol) -> destination
      this.masterGain.connect(this.userGain);
      this.userGain.connect(this.ctx.destination);
    }
  }

  /**
   * Resume the AudioContext and start all registered generators.
   * @param {Array<{id: string, baseFrequency: number, beatFrequency: number, volume: number}>} generatorConfigs
   */
  async start(generatorConfigs) {
    this._ensureContext();

    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }

    // Tear down any leftover oscillators from a previous session
    this._stopAllOscillators();

    // Create fresh oscillators for every generator
    for (const cfg of generatorConfigs) {
      this._createGeneratorNodes(cfg.id, cfg);
    }

    // Smooth fade-in to avoid click, scaled for number of sources
    const n = Math.max(1, this.generators.size + (this.pinkNoise ? 1 : 0));
    const target = 1 / n;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setValueAtTime(0, now);
    this.masterGain.gain.linearRampToValueAtTime(target, now + 0.05);

    this.isPlaying = true;
  }

  /**
   * Stop all oscillators (with a short fade-out to avoid click).
   */
  stop() {
    const hasAudio = this.generators.size > 0 || this.pinkNoise;
    if (this.ctx && hasAudio) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + 0.05);
      // Schedule actual stop slightly after fade-out completes
      setTimeout(() => {
        this._stopAllOscillators();
        this.stopPinkNoise();
      }, 60);
    } else {
      this._stopAllOscillators();
      this.stopPinkNoise();
    }
    this.isPlaying = false;
  }

  /**
   * Full teardown – disconnect everything.
   */
  dispose() {
    this.stop();
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.userGain = null;
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Generator management                                               */
  /* ------------------------------------------------------------------ */

  /**
   * Add a new generator while playing.
   */
  addGenerator(id, config) {
    if (!this.isPlaying) return;
    this._createGeneratorNodes(id, config);
    this._updateMasterGain();
  }

  /**
   * Remove a generator and tear down its audio nodes.
   */
  removeGenerator(id) {
    const gen = this.generators.get(id);
    if (!gen) return;
    this._destroyGeneratorNodes(gen);
    this.generators.delete(id);
    this._updateMasterGain();
  }

  /**
   * Set the user-controlled master volume (0–1).
   */
  setMasterVolume(volume) {
    if (!this.ctx || !this.userGain) return;
    const now = this.ctx.currentTime;
    this.userGain.gain.setTargetAtTime(volume, now, 0.02);
  }

  /* ------------------------------------------------------------------ */
  /*  Pink noise                                                         */
  /* ------------------------------------------------------------------ */

  /**
   * Start pink noise. Creates a looping AudioBuffer filled with pink
   * noise samples and routes it (mono, equal L+R) into masterGain.
   */
  startPinkNoise(volume = 0.3) {
    this._ensureContext();
    if (this.pinkNoise) return; // already running

    const ctx = this.ctx;
    const buffer = this._createPinkNoiseBuffer();
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gain = ctx.createGain();
    gain.gain.value = volume;

    source.connect(gain);
    gain.connect(this.masterGain);
    source.start();

    this.pinkNoise = { source, gain };
    this._updateMasterGain();
  }

  /**
   * Stop and tear down the pink noise source.
   */
  stopPinkNoise() {
    if (!this.pinkNoise) return;
    try { this.pinkNoise.source.stop(); } catch { /* already stopped */ }
    this.pinkNoise.source.disconnect();
    this.pinkNoise.gain.disconnect();
    this.pinkNoise = null;
    if (this.ctx) this._updateMasterGain();
  }

  /**
   * Update pink noise volume in real-time.
   */
  setPinkNoiseVolume(volume) {
    if (!this.pinkNoise || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.pinkNoise.gain.gain.setTargetAtTime(volume, now, 0.02);
  }

  /**
   * Update a generator's parameters in real-time (glitch-free).
   */
  updateGenerator(id, config) {
    const gen = this.generators.get(id);
    if (!gen) return;

    const { baseFrequency, beatFrequency, volume } = config;
    const leftFreq = this._clampFreq(baseFrequency - beatFrequency / 2);
    const rightFreq = this._clampFreq(baseFrequency + beatFrequency / 2);
    const now = this.ctx.currentTime;

    gen.oscL.frequency.setTargetAtTime(leftFreq, now, 0.02);
    gen.oscR.frequency.setTargetAtTime(rightFreq, now, 0.02);
    gen.gainL.gain.setTargetAtTime(volume, now, 0.02);
    gen.gainR.gain.setTargetAtTime(volume, now, 0.02);
  }

  /* ------------------------------------------------------------------ */
  /*  Internal helpers                                                   */
  /* ------------------------------------------------------------------ */

  /**
   * Scale master gain to 1/N where N = generators + pink noise (if active).
   * Guarantees the summed signal never exceeds 1.0.
   */
  _updateMasterGain() {
    const n = this.generators.size + (this.pinkNoise ? 1 : 0);
    const target = n > 0 ? 1 / n : 1;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(target, now, 0.04);
  }

  /**
   * Generate a looping AudioBuffer filled with pink noise.
   * Uses the Paul Kellet refined method (7 state variables) which produces
   * a good approximation of -3 dB/octave roll-off.
   */
  _createPinkNoiseBuffer() {
    const ctx = this.ctx;
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 2; // 2-second loop
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
      data[i] = pink * 0.11; // normalise to roughly -1..1
    }

    return buffer;
  }

  _clampFreq(freq) {
    return Math.max(20, Math.min(freq, 20000));
  }

  _createGeneratorNodes(id, { baseFrequency, beatFrequency, volume }) {
    const ctx = this.ctx;
    const leftFreq = this._clampFreq(baseFrequency - beatFrequency / 2);
    const rightFreq = this._clampFreq(baseFrequency + beatFrequency / 2);

    // Oscillators
    const oscL = ctx.createOscillator();
    oscL.type = "sine";
    oscL.frequency.value = leftFreq;

    const oscR = ctx.createOscillator();
    oscR.type = "sine";
    oscR.frequency.value = rightFreq;

    // Per-channel gain (volume)
    const gainL = ctx.createGain();
    gainL.gain.value = volume;

    const gainR = ctx.createGain();
    gainR.gain.value = volume;

    // Merge into stereo: input 0 → channel 0 (left), input 1 → channel 1 (right)
    const merger = ctx.createChannelMerger(2);

    oscL.connect(gainL).connect(merger, 0, 0);
    oscR.connect(gainR).connect(merger, 0, 1);
    merger.connect(this.masterGain);

    oscL.start();
    oscR.start();

    this.generators.set(id, { oscL, oscR, gainL, gainR, merger });
  }

  _destroyGeneratorNodes(gen) {
    try { gen.oscL.stop(); } catch { /* already stopped */ }
    try { gen.oscR.stop(); } catch { /* already stopped */ }
    gen.oscL.disconnect();
    gen.oscR.disconnect();
    gen.gainL.disconnect();
    gen.gainR.disconnect();
    gen.merger.disconnect();
  }

  _stopAllOscillators() {
    for (const [, gen] of this.generators) {
      this._destroyGeneratorNodes(gen);
    }
    this.generators.clear();
  }
}
