import { Link } from "react-router-dom";
import presets from "../presets";

/* Simple stroke SVG icons keyed by preset id */
const icons = {
  focus: (
    // Eye – focused vision
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="1.5" />
    </svg>
  ),
  relaxation: (
    // Cup of tea with steam
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 8H5a1 1 0 0 0-1 1v3a7 7 0 0 0 7 7h1a7 7 0 0 0 7-7V9a1 1 0 0 0-1-1z" />
      <path d="M18 10h1a3 3 0 0 1 0 6h-1" />
      <line x1="6" y1="21" x2="18" y2="21" />
      <path d="M8 4c0-1 1-2 2-1s1 2 0 3" />
      <path d="M12 4c0-1 1-2 2-1s1 2 0 3" />
    </svg>
  ),
  meditation: (
    // Lotus flower
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {/* Center petal */}
      <path d="M12 4c-1.5 3-1.5 7 0 10 1.5-3 1.5-7 0-10z" />
      {/* Left petals */}
      <path d="M7 6c-1 3 0 7 2.5 9C8 12 7.5 9 7 6z" />
      <path d="M3 9c0 3.5 2 6.5 5 8C5.5 14 4 11.5 3 9z" />
      {/* Right petals */}
      <path d="M17 6c1 3 0 7-2.5 9C16 12 16.5 9 17 6z" />
      <path d="M21 9c0 3.5-2 6.5-5 8 2.5-3 4-5.5 5-8z" />
      {/* Base curve */}
      <path d="M4 18c2.5 2 5 3 8 3s5.5-1 8-3" />
    </svg>
  ),
  sleep: (
    // Clean moon with Zzz
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z" />
      <path d="M14 3h3l-3 3h3" />
      <path d="M18 8h2l-2 2h2" />
    </svg>
  ),
  creativity: (
    // Lightbulb with separated rays
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 4a6 6 0 0 1 3.5 10.86V17a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-2.14A6 6 0 0 1 12 4z" />
      <line x1="9.5" y1="19.5" x2="14.5" y2="19.5" />
      <line x1="10" y1="22" x2="14" y2="22" />
      {/* Rays – spaced away from bulb */}
      <line x1="12" y1="1" x2="12" y2="2" />
      <line x1="4.2" y1="4.2" x2="5" y2="5" />
      <line x1="1" y1="10" x2="2" y2="10" />
      <line x1="19.8" y1="4.2" x2="19" y2="5" />
      <line x1="23" y1="10" x2="22" y2="10" />
    </svg>
  ),
};

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-12 sm:py-20">
      {/* Hero */}
      <header className="text-center mb-12 sm:mb-16 max-w-xl">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
          Binaural Beats
        </h1>
        <p className="mt-4 text-base sm:text-lg text-slate-400 leading-relaxed">
          Two slightly different frequencies played in each ear create a
          perceived third tone that can influence your brainwave state.
          Pick a preset to get started.
        </p>
      </header>

      {/* Preset grid */}
      <section className="w-full max-w-3xl">
        <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {presets.map((preset) => (
            <Link
              key={preset.id}
              to={`/player?preset=${preset.id}`}
              className="group bg-surface-800/60 border border-surface-600/50 rounded-xl p-5 sm:p-6
                         backdrop-blur-sm hover:border-accent-500/50 transition-all duration-200
                         hover:shadow-[0_0_20px_var(--color-accent-glow)] flex flex-col"
            >
              {/* Icon */}
              <div className="w-14 h-14 text-accent-400 mb-3 opacity-80 group-hover:opacity-100 transition-opacity">
                {icons[preset.id]}
              </div>

              {/* Tag */}
              <span className="text-xs font-semibold text-accent-400 uppercase tracking-wider mb-2">
                {preset.tag}
              </span>

              {/* Name */}
              <h2 className="text-lg font-bold text-white group-hover:text-accent-400 transition-colors mb-2">
                {preset.name}
              </h2>

              {/* Description */}
              <p className="text-sm text-slate-400 leading-relaxed flex-1">
                {preset.description}
              </p>

              {/* Footer info */}
              <div className="mt-4 pt-3 border-t border-surface-600/50 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  {preset.generators.length} generator{preset.generators.length > 1 ? "s" : ""}
                  {preset.pinkNoise?.enabled ? " + pink noise" : ""}
                </span>
                <span className="text-xs font-medium text-accent-400 group-hover:translate-x-0.5 transition-transform">
                  Start →
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Custom session link */}
        <div className="mt-8 flex justify-center">
          <Link
            to="/player"
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg
                       bg-surface-700/60 border border-surface-600/50
                       text-sm text-slate-400 hover:text-slate-200
                       hover:border-accent-500/40 transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Custom Session
          </Link>
        </div>
      </section>

      {/* Headphones reminder */}
      <p className="mt-12 text-xs text-slate-600 text-center">
        Headphones or earbuds required for the binaural effect
      </p>
    </div>
  );
}
