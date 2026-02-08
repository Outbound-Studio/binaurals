import { memo, useCallback } from "react";

/**
 * Reusable slider with label, numeric value display, and optional unit.
 */
function Slider({
  label,
  value,
  min,
  max,
  step,
  unit = "",
  onChange,
  decimals = 1,
}) {
  const handleRange = useCallback(
    (e) => onChange(parseFloat(e.target.value)),
    [onChange]
  );

  const handleInput = useCallback(
    (e) => {
      const v = parseFloat(e.target.value);
      if (!Number.isNaN(v)) {
        onChange(Math.min(max, Math.max(min, v)));
      }
    },
    [onChange, min, max]
  );

  const displayValue =
    decimals === 0 ? Math.round(value) : value.toFixed(decimals);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide">
          {label}
        </label>
        <div className="flex items-center gap-1">
          <input
            type="number"
            value={displayValue}
            min={min}
            max={max}
            step={step}
            onChange={handleInput}
            className="w-16 bg-surface-800 border border-surface-600 rounded px-1.5 py-0.5
                       text-right text-sm text-slate-200 focus:outline-none focus:border-accent-500
                       [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none
                       [&::-webkit-inner-spin-button]:appearance-none"
          />
          {unit && (
            <span className="text-xs text-slate-500 w-6">{unit}</span>
          )}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={handleRange}
      />
    </div>
  );
}

export default memo(Slider);
