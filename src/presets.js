/**
 * Binaural beat presets.
 *
 * Each preset defines the generators, beat frequency, and optional pink noise
 * config that will be loaded into the player.
 */

const presets = [
  {
    id: "focus",
    name: "Deep Focus",
    tag: "10–40 Hz Multi-Band",
    description: "Layered alpha, beta, and gamma beats for calm, focused alertness.",
    generators: [
      { baseFrequency: 200, beatFrequency: 10, volume: 0.4, beatLocked: false },   // 10 Hz Alpha – calm foundation, reduces anxiety
      { baseFrequency: 300, beatFrequency: 18, volume: 0.4, beatLocked: false },   // 18 Hz Low Beta – sustained concentration
      { baseFrequency: 450, beatFrequency: 34, volume: 0.15, beatLocked: false },  // 34 Hz Gamma – cognitive processing, light touch
    ],
    pinkNoise: { enabled: false, volume: 0.2 },
  },
  {
    id: "relaxation",
    name: "Relaxation",
    tag: "10 Hz Alpha",
    description: "Calm your mind and release tension after a long day.",
    generators: [
      { baseFrequency: 200, beatFrequency: 10, volume: 0.5 },
      { baseFrequency: 300, beatFrequency: 10, volume: 0.4 },
    ],
    pinkNoise: { enabled: false, volume: 0.25 },
  },
  {
    id: "meditation",
    name: "Meditation",
    tag: "6 Hz Theta",
    description: "Enter a meditative state with deep theta-wave entrainment.",
    generators: [
      { baseFrequency: 150, beatFrequency: 6, volume: 0.5 },
      { baseFrequency: 300, beatFrequency: 6, volume: 0.35 },
    ],
    pinkNoise: { enabled: false, volume: 0.3 },
  },
  {
    id: "sleep",
    name: "Deep Sleep",
    tag: "2 Hz Delta",
    description: "Drift into restorative deep sleep with gentle delta waves.",
    generators: [
      { baseFrequency: 100, beatFrequency: 2, volume: 0.5 },
      { baseFrequency: 200, beatFrequency: 2, volume: 0.35 },
    ],
    pinkNoise: { enabled: true, volume: 0.35 },
  },
  {
    id: "creativity",
    name: "Creativity",
    tag: "7.5 Hz Alpha-Theta",
    description: "Unlock creative flow at the alpha-theta border.",
    generators: [
      { baseFrequency: 200, beatFrequency: 7.5, volume: 0.45 },
      { baseFrequency: 350, beatFrequency: 7.5, volume: 0.35 },
      { baseFrequency: 500, beatFrequency: 7.5, volume: 0.25 },
    ],
    pinkNoise: { enabled: false, volume: 0.2 },
  },
];

export default presets;

export function getPresetById(id) {
  return presets.find((p) => p.id === id) || null;
}
