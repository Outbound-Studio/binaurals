import { useReducer, useRef, useEffect, useCallback, useMemo } from "react";
import { useSearchParams, Link } from "react-router-dom";
import AudioEngine from "../audio/AudioEngine";
import PlayButton from "../components/PlayButton";
import MasterVolume from "../components/MasterVolume";
import GeneratorList from "../components/GeneratorList";
import PinkNoiseCard from "../components/PinkNoiseCard";
import { getPresetById } from "../presets";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

let nextId = 1;

function createGenerator(overrides = {}) {
  return {
    id: `gen-${nextId++}`,
    baseFrequency: 200,
    beatFrequency: 10,
    volume: 0.5,
    beatLocked: true,
    ...overrides,
  };
}

function buildInitialState(preset) {
  if (preset) {
    const generators = preset.generators.map((g) => createGenerator(g));
    return {
      isPlaying: false,
      masterVolume: 0.75,
      pinkNoise: preset.pinkNoise
        ? { ...preset.pinkNoise }
        : { enabled: false, volume: 0.3 },
      generators,
    };
  }

  return {
    isPlaying: false,
    masterVolume: 0.75,
    pinkNoise: { enabled: false, volume: 0.3 },
    generators: [createGenerator()],
  };
}

/* ------------------------------------------------------------------ */
/*  Reducer                                                            */
/* ------------------------------------------------------------------ */

function reducer(state, action) {
  switch (action.type) {
    case "PLAY":
      return { ...state, isPlaying: true };

    case "STOP":
      return { ...state, isPlaying: false };

    case "SET_MASTER_VOLUME":
      return { ...state, masterVolume: action.volume };

    case "TOGGLE_PINK_NOISE":
      return {
        ...state,
        pinkNoise: { ...state.pinkNoise, enabled: !state.pinkNoise.enabled },
      };

    case "SET_PINK_NOISE_VOLUME":
      return {
        ...state,
        pinkNoise: { ...state.pinkNoise, volume: action.volume },
      };

    case "ADD_GENERATOR": {
      if (state.generators.length >= 8) return state;
      const lockedGen = state.generators.find((g) => g.beatLocked);
      const beatFreq = lockedGen ? lockedGen.beatFrequency : 10;
      return {
        ...state,
        generators: [
          ...state.generators,
          createGenerator({ beatFrequency: beatFreq }),
        ],
      };
    }

    case "REMOVE_GENERATOR": {
      if (state.generators.length <= 1) return state;
      return {
        ...state,
        generators: state.generators.filter((g) => g.id !== action.id),
      };
    }

    case "UPDATE_GENERATOR": {
      return {
        ...state,
        generators: state.generators.map((g) =>
          g.id === action.id ? { ...g, ...action.changes } : g
        ),
      };
    }

    case "UPDATE_BEAT_FREQUENCY": {
      const { beatFrequency, sourceId } = action;
      return {
        ...state,
        generators: state.generators.map((g) => {
          if (g.id === sourceId || g.beatLocked) {
            return { ...g, beatFrequency };
          }
          return g;
        }),
      };
    }

    default:
      return state;
  }
}

/* ------------------------------------------------------------------ */
/*  Player Page                                                        */
/* ------------------------------------------------------------------ */

export default function Player() {
  const [searchParams] = useSearchParams();
  const presetId = searchParams.get("preset");

  // Build initial state from preset (if any) – only on first render
  const initial = useMemo(() => {
    const preset = presetId ? getPresetById(presetId) : null;
    return buildInitialState(preset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const presetName = presetId ? getPresetById(presetId)?.name : null;

  const [state, dispatch] = useReducer(reducer, initial);
  const engineRef = useRef(null);

  const getEngine = useCallback(() => {
    if (!engineRef.current) {
      engineRef.current = new AudioEngine();
    }
    return engineRef.current;
  }, []);

  /* Sync play / stop ------------------------------------------------ */
  useEffect(() => {
    const engine = getEngine();
    if (state.isPlaying) {
      engine.start(state.generators);
    } else {
      engine.stop();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.isPlaying]);

  /* Sync generator parameter changes while playing ------------------- */
  useEffect(() => {
    const engine = getEngine();
    if (!engine.isPlaying) return;

    const currentIds = new Set(engine.generators.keys());
    const desiredIds = new Set(state.generators.map((g) => g.id));

    for (const id of currentIds) {
      if (!desiredIds.has(id)) engine.removeGenerator(id);
    }

    for (const gen of state.generators) {
      if (currentIds.has(gen.id)) {
        engine.updateGenerator(gen.id, gen);
      } else {
        engine.addGenerator(gen.id, gen);
      }
    }
  }, [state.generators, getEngine]);

  /* Sync pink noise -------------------------------------------------- */
  useEffect(() => {
    const engine = getEngine();
    if (!engine.isPlaying) return;
    if (state.pinkNoise.enabled) {
      engine.startPinkNoise(state.pinkNoise.volume);
    } else {
      engine.stopPinkNoise();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.pinkNoise.enabled, state.isPlaying, getEngine]);

  useEffect(() => {
    const engine = getEngine();
    engine.setPinkNoiseVolume(state.pinkNoise.volume);
  }, [state.pinkNoise.volume, getEngine]);

  /* Sync master volume ----------------------------------------------- */
  useEffect(() => {
    const engine = getEngine();
    engine.setMasterVolume(state.masterVolume);
  }, [state.masterVolume, getEngine]);

  /* Cleanup on unmount ---------------------------------------------- */
  useEffect(() => {
    return () => {
      if (engineRef.current) {
        engineRef.current.dispose();
      }
    };
  }, []);

  /* Callbacks ------------------------------------------------------- */
  const handleTogglePlay = useCallback(() => {
    dispatch({ type: state.isPlaying ? "STOP" : "PLAY" });
  }, [state.isPlaying]);

  const handleAddGenerator = useCallback(() => {
    dispatch({ type: "ADD_GENERATOR" });
  }, []);

  const handleRemoveGenerator = useCallback((id) => {
    dispatch({ type: "REMOVE_GENERATOR", id });
  }, []);

  const handleUpdateGenerator = useCallback((id, changes) => {
    dispatch({ type: "UPDATE_GENERATOR", id, changes });
  }, []);

  const handleUpdateBeatFrequency = useCallback((sourceId, beatFrequency) => {
    dispatch({ type: "UPDATE_BEAT_FREQUENCY", sourceId, beatFrequency });
  }, []);

  const handleMasterVolumeChange = useCallback((volume) => {
    dispatch({ type: "SET_MASTER_VOLUME", volume });
  }, []);

  const handleTogglePinkNoise = useCallback(() => {
    dispatch({ type: "TOGGLE_PINK_NOISE" });
  }, []);

  const handlePinkNoiseVolumeChange = useCallback((volume) => {
    dispatch({ type: "SET_PINK_NOISE_VOLUME", volume });
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-8 sm:py-12">
      {/* Header */}
      <header className="text-center mb-8 sm:mb-12">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-300 transition-colors mb-4"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Presets
        </Link>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
          {presetName || "Binaural Beat Player"}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-400">
          Use headphones for the full binaural effect
        </p>
      </header>

      {/* Play / Pause + Master Volume */}
      <div className="flex flex-col items-center gap-6 mb-8 sm:mb-12">
        <PlayButton isPlaying={state.isPlaying} onToggle={handleTogglePlay} />
        <MasterVolume value={state.masterVolume} onChange={handleMasterVolumeChange} />
      </div>

      {/* Generators */}
      <GeneratorList
        generators={state.generators}
        onAdd={handleAddGenerator}
        onRemove={handleRemoveGenerator}
        onUpdate={handleUpdateGenerator}
        onUpdateBeatFrequency={handleUpdateBeatFrequency}
      />

      {/* Pink Noise */}
      <PinkNoiseCard
        enabled={state.pinkNoise.enabled}
        volume={state.pinkNoise.volume}
        onToggle={handleTogglePinkNoise}
        onVolumeChange={handlePinkNoiseVolumeChange}
      />
    </div>
  );
}
