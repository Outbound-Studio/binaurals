import { memo, useCallback } from "react";

function MasterVolume({ value, onChange }) {
  const percentage = Math.round(value * 100);

  const handleRange = useCallback(
    (e) => onChange(parseFloat(e.target.value) / 100),
    [onChange]
  );

  return (
    <div className="flex items-center gap-3 w-56 touch-none">
      {/* Speaker icon */}
      <svg
        className="w-4 h-4 text-slate-500 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        {value > 0 && (
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        )}
        {value > 0.5 && (
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        )}
      </svg>

      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={percentage}
        onChange={handleRange}
        className="flex-1"
      />

      <span className="text-xs text-slate-500 w-8 text-right tabular-nums">
        {percentage}%
      </span>
    </div>
  );
}

export default memo(MasterVolume);
