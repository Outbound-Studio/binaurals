import { memo, useCallback, useRef, useEffect } from "react";

/**
 * A custom vertical slider built with pointer events.
 * Moves the thumb directly via DOM ref for instant feedback,
 * then syncs value back to React via onChange.
 */
function VerticalSlider({ value, min, max, onChange }) {
  const trackRef = useRef(null);
  const thumbRef = useRef(null);
  const dragging = useRef(false);

  const fraction = (value - min) / (max - min);

  // Keep thumb in sync with prop value (when not dragging)
  useEffect(() => {
    if (!dragging.current && thumbRef.current) {
      thumbRef.current.style.bottom = `calc(${fraction * 100}% - 8px)`;
    }
  }, [fraction]);

  const update = useCallback(
    (clientY) => {
      const rect = trackRef.current.getBoundingClientRect();
      const ratio = 1 - (clientY - rect.top) / rect.height;
      const clamped = Math.max(0, Math.min(1, ratio));
      const newValue = Math.round(min + clamped * (max - min));

      // Move thumb immediately via DOM – no waiting for React
      if (thumbRef.current) {
        thumbRef.current.style.bottom = `calc(${clamped * 100}% - 8px)`;
      }

      onChange(newValue);
    },
    [min, max, onChange]
  );

  const handlePointerDown = useCallback(
    (e) => {
      e.preventDefault();
      dragging.current = true;
      trackRef.current.setPointerCapture(e.pointerId);
      update(e.clientY);
    },
    [update]
  );

  const handlePointerMove = useCallback(
    (e) => {
      if (!dragging.current) return;
      update(e.clientY);
    },
    [update]
  );

  const handlePointerUp = useCallback(() => {
    dragging.current = false;
  }, []);

  return (
    <div
      ref={trackRef}
      className="relative w-[18px] h-full cursor-pointer touch-none select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Track line */}
      <div className="absolute left-1/2 top-0 bottom-0 w-[4px] -translate-x-1/2 rounded-full bg-[#3d3a4d]" />

      {/* Thumb – positioned via ref for instant feedback */}
      <div
        ref={thumbRef}
        className="absolute left-1/2 -translate-x-1/2 w-[16px] h-[16px] rounded-full bg-[#6366f1] shadow-[0_0_8px_#6366f180] pointer-events-none"
        style={{ bottom: `calc(${fraction * 100}% - 8px)` }}
      />
    </div>
  );
}

export default memo(VerticalSlider);
