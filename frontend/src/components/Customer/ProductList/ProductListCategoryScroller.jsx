import React from "react";

/**
 * Chips are built from the real categories (GET /search/filters).
 * chips: [{ id, label, icon?, count?, type }]
 */
export default function ProductListCategoryScroller({ chips = [], activeId = "all", onSelect }) {
  if (chips.length <= 1) return null;

  return (
    <div className="w-full overflow-x-auto scrollbar-none pb-space-sm mb-space-lg">
      <div className="flex items-center gap-3 min-w-max">
        {chips.map((chip) => {
          const isActive = activeId === chip.id;
          return (
            <button
              key={chip.id}
              onClick={() => onSelect && onSelect(chip)}
              type="button"
              className={`px-5 py-2.5 rounded-full font-label-md text-label-md tracking-wider flex items-center gap-2 shadow-sm transition-colors cursor-pointer ${
                isActive
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container-lowest text-on-surface hover:bg-surface-container-low"
              }`}
            >
              {chip.icon && (
                <span
                  className={`material-symbols-outlined text-[18px] ${
                    isActive ? "text-on-primary" : "text-secondary"
                  }`}
                >
                  {chip.icon}
                </span>
              )}
              {chip.label}
              {chip.count !== undefined && chip.count !== null && (
                <span className={`text-[11px] ${isActive ? "opacity-80" : "text-outline"}`}>
                  {chip.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}