import { memo, useCallback } from "react";
import Slider from "./Slider";
import VerticalSlider from "./VerticalSlider";

function GeneratorCard({
  generator,
  index,
  canRemove,
  onRemove,
  onUpdate,
  onUpdateBeatFrequency,
}) {
  const { id, baseFrequency, beatFrequency, volume, beatLocked } = generator;

  const handleBaseFreqChange = useCallback(
    (v) => onUpdate(id, { baseFrequency: v }),
    [id, onUpdate]
  );

  const handleBeatFreqChange = useCallback(
    (v) => {
      if (beatLocked) {
        onUpdateBeatFrequency(id, v);
      } else {
        onUpdate(id, { beatFrequency: v });
      }
    },
    [id, beatLocked, onUpdate, onUpdateBeatFrequency]
  );

  const handleVolumeChange = useCallback(
    (v) => onUpdate(id, { volume: v / 100 }),
    [id, onUpdate]
  );

  const handleToggleLock = useCallback(
    () => onUpdate(id, { beatLocked: !beatLocked }),
    [id, beatLocked, onUpdate]
  );

  const handleRemove = useCallback(() => onRemove(id), [id, onRemove]);

  // Compute displayed left / right frequencies
  const leftFreq = Math.max(20, baseFrequency - beatFrequency / 2).toFixed(1);
  const rightFreq = (baseFrequency + beatFrequency / 2).toFixed(1);
  const volumePercent = Math.round(volume * 100);

  return (
    <div className="relative bg-surface-800/60 border border-surface-600/50 rounded-xl p-4 sm:p-5 backdrop-blur-sm flex gap-4 sm:gap-5">
      {/* Remove button – absolute top-right */}
      {canRemove && (
        <button
          onClick={handleRemove}
          className="absolute top-3 right-3 text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
          aria-label="Remove generator"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}

      {/* Left: header + frequency sliders */}
      <div className="flex-1 min-w-0">
        {/* Header row */}
        <div className="flex items-center gap-3 mb-3">
          <h3 className="text-sm font-semibold text-slate-200">
            Generator {index + 1}
          </h3>
          {/* L / R frequency display */}
          <div className="flex gap-2 text-[11px] text-slate-500">
            <span>L {leftFreq} Hz</span>
            <span>R {rightFreq} Hz</span>
          </div>
        </div>

        {/* Frequency sliders */}
        <div className="space-y-3">
          <Slider
            label="Base Frequency"
            value={baseFrequency}
            min={20}
            max={1000}
            step={1}
            unit="Hz"
            decimals={0}
            onChange={handleBaseFreqChange}
          />

          {/* Beat frequency row with lock toggle */}
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Slider
                label="Beat Frequency"
                value={beatFrequency}
                min={0.5}
                max={40}
                step={0.5}
                unit="Hz"
                decimals={1}
                onChange={handleBeatFreqChange}
              />
            </div>
            <button
              onClick={handleToggleLock}
              className={`
                mb-0.5 p-1.5 rounded transition-colors cursor-pointer
                ${beatLocked
                  ? "text-accent-400 bg-accent-600/20"
                  : "text-slate-500 hover:text-slate-300"
                }
              `}
              title={beatLocked ? "Beat frequency locked (synced)" : "Beat frequency unlocked (independent)"}
              aria-label={beatLocked ? "Unlock beat frequency" : "Lock beat frequency"}
            >
              {beatLocked ? (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 9.9-1" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Right: vertical volume slider */}
      <div className="flex flex-col items-center gap-1.5 shrink-0 w-8 mt-6">
        <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">Vol</span>
        <div className="h-16">
          <VerticalSlider
            value={volumePercent}
            min={0}
            max={100}
            onChange={handleVolumeChange}
          />
        </div>
        <span className="text-[11px] text-slate-400 tabular-nums">{volumePercent}%</span>
      </div>
    </div>
  );
}

export default memo(GeneratorCard);
