import { memo, useCallback } from "react";

function PinkNoiseCard({ enabled, volume, onToggle, onVolumeChange }) {
  const percentage = Math.round(volume * 100);

  const handleRange = useCallback(
    (e) => onVolumeChange(parseFloat(e.target.value) / 100),
    [onVolumeChange]
  );

  return (
    <section className="w-full max-w-3xl mt-10 sm:mt-12">
      <div className="bg-surface-800/60 border border-surface-600/50 rounded-xl p-4 sm:p-5 backdrop-blur-sm">
        <div className="flex items-center justify-between gap-4">
          {/* Left side: toggle + label */}
          <button
            onClick={onToggle}
            className="flex items-center gap-3 cursor-pointer group"
          >
            {/* Toggle switch */}
            <span
              className={`
                relative inline-flex h-6 w-11 shrink-0 rounded-full
                transition-colors duration-200
                ${enabled ? "bg-accent-600" : "bg-surface-600"}
              `}
            >
              <span
                className={`
                  inline-block h-4 w-4 rounded-full bg-white
                  transform transition-transform duration-200 mt-1
                  ${enabled ? "translate-x-6 ml-0" : "translate-x-1"}
                `}
              />
            </span>
            <span className="text-sm font-semibold text-slate-200 group-hover:text-white transition-colors">
              Pink Noise
            </span>
          </button>

          {/* Right side: volume slider (only interactive when enabled) */}
          <div
            className={`flex items-center gap-3 flex-1 max-w-xs transition-opacity duration-200 ${
              enabled ? "opacity-100" : "opacity-30 pointer-events-none"
            }`}
          >
            {/* Noise wave icon */}
            <svg
              className="w-4 h-4 text-slate-500 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 12c1-3 3-6 5-6s3 6 5 6 3-6 5-6 3 3 5 6" />
            </svg>

            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={percentage}
              onChange={handleRange}
              className="flex-1"
              tabIndex={enabled ? 0 : -1}
            />

            <span className="text-xs text-slate-500 w-8 text-right tabular-nums">
              {percentage}%
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(PinkNoiseCard);
