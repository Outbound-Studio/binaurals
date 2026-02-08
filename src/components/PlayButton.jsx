import { memo, useRef, useCallback } from "react";

function PlayButton({ isPlaying, onToggle }) {
  const buttonRef = useRef(null);

  // Only toggle if the click event originated directly on this button
  // (or its SVG children), not from a pointer that drifted in from
  // the volume slider.
  const handleClick = useCallback(
    (e) => {
      if (buttonRef.current && buttonRef.current.contains(e.target)) {
        onToggle();
      }
    },
    [onToggle]
  );

  // Prevent pointerdown on the button from interfering with nearby elements
  const handlePointerDown = useCallback((e) => {
    e.stopPropagation();
  }, []);

  return (
    <button
      ref={buttonRef}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      className={`
        group relative w-20 h-20 sm:w-24 sm:h-24 rounded-full
        flex items-center justify-center
        transition-all duration-300 ease-out
        cursor-pointer focus:outline-none select-none touch-none
        ${
          isPlaying
            ? "bg-accent-600 shadow-[0_0_30px_var(--color-accent-glow)]"
            : "bg-surface-700 hover:bg-surface-600"
        }
      `}
      aria-label={isPlaying ? "Stop" : "Play"}
    >
      {/* Outer ring pulse when playing */}
      {isPlaying && (
        <span className="absolute inset-0 rounded-full border-2 border-accent-400 animate-ping opacity-20 pointer-events-none" />
      )}

      {isPlaying ? (
        /* Stop icon (square) */
        <svg
          className="w-8 h-8 sm:w-10 sm:h-10 text-white pointer-events-none"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <rect x="6" y="6" width="12" height="12" rx="2" />
        </svg>
      ) : (
        /* Play icon (triangle) */
        <svg
          className="w-8 h-8 sm:w-10 sm:h-10 text-white -translate-x-[1px] pointer-events-none"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14z" />
        </svg>
      )}
    </button>
  );
}

export default memo(PlayButton);
