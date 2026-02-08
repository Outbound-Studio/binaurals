import { memo } from "react";
import GeneratorCard from "./GeneratorCard";

const MAX_GENERATORS = 8;

function GeneratorList({
  generators,
  onAdd,
  onRemove,
  onUpdate,
  onUpdateBeatFrequency,
}) {
  return (
    <section className="w-full max-w-3xl mb-8 sm:mb-10">
      <div className="flex flex-col gap-4 sm:gap-5">
        {generators.map((gen, i) => (
          <GeneratorCard
            key={gen.id}
            generator={gen}
            index={i}
            canRemove={generators.length > 1}
            onRemove={onRemove}
            onUpdate={onUpdate}
            onUpdateBeatFrequency={onUpdateBeatFrequency}
          />
        ))}
      </div>

      {/* Add generator button */}
      {generators.length < MAX_GENERATORS && (
        <div className="mt-4 sm:mt-5 flex justify-center">
          <button
            onClick={onAdd}
            className="flex items-center gap-2 px-4 py-2 rounded-lg
                       bg-surface-700/60 border border-surface-600/50
                       text-sm text-slate-400 hover:text-slate-200
                       hover:border-accent-500/40 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Generator
          </button>
        </div>
      )}
    </section>
  );
}

export default memo(GeneratorList);
