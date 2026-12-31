import React from "react";
import { FiGrid, FiList, FiSliders } from "react-icons/fi";
import WishlistCategories from "./WishlistCategories";

export default function WishlistToolbar({
  tabs = [],
  activeTab = "all",
  onSelectTab,
  sortBy = "default",
  onSortChange,
  viewMode = "grid",
  onViewModeChange,
}) {
  return (
    <div className="bg-surface-container-lowest p-3 sm:p-4 rounded-xl border border-outline-variant/15 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
      {/* Category Filter Tabs */}
      <WishlistCategories
        tabs={tabs}
        activeTab={activeTab}
        onSelectTab={onSelectTab}
      />

      {/* Sort & View Mode Switcher */}
      <div className="flex items-center gap-2 justify-end">
        <div className="flex items-center gap-1.5">
          <FiSliders className="text-outline text-xs" />
          <select
            value={sortBy}
            onChange={(e) => onSortChange && onSortChange(e.target.value)}
            className="bg-surface-container-low text-primary text-xs font-semibold rounded-lg px-2.5 py-1.5 border border-outline-variant/15 focus:outline-none focus:border-secondary cursor-pointer"
          >
            <option value="default">Sort: Default Allocation</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>

        <div className="hidden sm:flex items-center bg-surface-container-low rounded-lg p-0.5 border border-outline-variant/15">
          <button
            type="button"
            onClick={() => onViewModeChange && onViewModeChange("grid")}
            className={`p-1.5 rounded-md transition-colors ${
              viewMode === "grid"
                ? "bg-white text-primary shadow-xs"
                : "text-outline hover:text-primary"
            }`}
            aria-label="Grid view"
          >
            <FiGrid size={14} />
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange && onViewModeChange("list")}
            className={`p-1.5 rounded-md transition-colors ${
              viewMode === "list"
                ? "bg-white text-primary shadow-xs"
                : "text-outline hover:text-primary"
            }`}
            aria-label="List view"
          >
            <FiList size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
