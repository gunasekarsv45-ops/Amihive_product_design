import React from "react";
import MasterDropdown from "../Universal/MasterDropdown.jsx";

const SORT_OPTIONS = [
  { value: "Featured Chronometry", label: "Featured Chronometry" },
  { value: "Newest", label: "Newest" },
  { value: "Price: Low to High", label: "Price: Low to High" },
  { value: "Price: High to Low", label: "Price: High to Low" },
  { value: "Customer Rating", label: "Customer Rating" },
];

export default function ProductListFilterBar({
  totalCount = 0,
  activeFilters = [],
  onRemoveFilter,
  onClearAll,
  sortBy = "Featured Chronometry",
  onSortChange,
}) {
  return (
    <div className="bg-surface-container-lowest rounded-lg p-space-md shadow-sm mb-space-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md">
      {/* Active Filter Tags */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-label-lg text-label-lg text-primary mr-2 font-bold tracking-tight">
          {totalCount} {totalCount === 1 ? "Product" : "Products"} available
        </span>
        {activeFilters.length > 0 && (
          <div className="h-4 w-px bg-surface-variant mx-1 hidden sm:block"></div>
        )}

        {activeFilters.map((filter) => {
          const isPrimary = filter.variant === "primary";
          return (
            <span
              key={filter.id}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label-sm text-label-sm ${
                isPrimary
                  ? "bg-primary-container text-on-primary"
                  : "bg-surface-container text-on-surface"
              }`}
            >
              {filter.label}
              <button
                type="button"
                onClick={() => onRemoveFilter && onRemoveFilter(filter.id)}
                className={`material-symbols-outlined text-[14px] cursor-pointer ${
                  isPrimary ? "hover:text-secondary-fixed" : "hover:text-error"
                }`}
                title="Remove filter"
              >
                close
              </button>
            </span>
          );
        })}

        {activeFilters.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-label-sm font-label-sm text-outline hover:text-primary underline ml-2 cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Sorting Component with MasterDropdown */}
      <div className="flex items-center gap-3 w-full md:w-auto justify-end">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline shrink-0">
          Sort By
        </span>
        <div className="min-w-[210px]">
          <MasterDropdown
            options={SORT_OPTIONS}
            value={sortBy}
            onChange={onSortChange}
            rightAlign={true}
            fullWidth={true}
          />
        </div>
      </div>
    </div>
  );
}
