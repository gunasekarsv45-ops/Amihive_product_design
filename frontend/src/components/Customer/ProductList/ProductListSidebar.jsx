import React, { useMemo, useState } from "react";
import MasterCheckbox from "../Universal/MasterCheckbox.jsx";
import MasterDropdown from "../Universal/MasterDropdown.jsx";

const SORT_OPTIONS = [
  { value: "Featured Chronometry", label: "Featured Chronometry" },
  { value: "Newest", label: "Newest" },
  { value: "Price: Low to High", label: "Price: Low to High" },
  { value: "Price: High to Low", label: "Price: High to Low" },
  { value: "Customer Rating", label: "Customer Rating" },
];

/**
 * All filter options come from the API:
 *   priceRange, brands      -> GET /search/filters
 *   movements, straps       -> GET /search/page-content  ([{ id, label, keyword }])
 * A section with no data is hidden.
 */
export default function ProductListSidebar({
  categories = [],
  selectedCategory = "",
  onCategoryChange,
  sortBy = "Featured Chronometry",
  onSortChange,
  hasActiveFilters = false,
  onClearAll,
  priceRange,
  priceMax,
  onPriceChange,
  inStockOnly = false,
  onInStockChange,
  brands = [],
  selectedBrands = [],
  onBrandChange,
  movements = [],
  selectedMovements = [],
  onMovementChange,
  straps = [],
  selectedStraps = [],
  onStrapChange,
}) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState({
    category: false,
    price: false,
    brand: false,
    movement: false,
    strap: false,
  });

  const toggleSection = (sectionKey) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  };

  const resolvedCategories = useMemo(() => {
    if (!categories || !Array.isArray(categories)) return [];
    return categories
      .map((cat) => {
        const name = typeof cat === "string" ? cat : cat.name;
        const count = typeof cat === "object" && cat.count != null ? cat.count : null;
        return { name, count };
      })
      .filter((c) => Boolean(c.name));
  }, [categories]);

  const toggle = (list, value, callback) => {
    if (!callback) return;
    callback(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const hasPrice =
    priceRange && priceMax !== null && priceMax !== undefined && priceRange.max > priceRange.min;

  const activeCount = useMemo(() => {
    let count = 0;
    if (selectedCategory) count += 1;
    if (hasPrice && priceMax < priceRange.max) count += 1;
    if (selectedBrands?.length) count += selectedBrands.length;
    if (selectedMovements?.length) count += selectedMovements.length;
    if (selectedStraps?.length) count += selectedStraps.length;
    if (inStockOnly) count += 1;
    return count;
  }, [
    selectedCategory,
    hasPrice,
    priceMax,
    priceRange,
    selectedBrands,
    selectedMovements,
    selectedStraps,
    inStockOnly,
  ]);

  const renderKeywordGroup = (sectionKey, title, options, selected, onChange) => {
    if (!options || options.length === 0) return null;
    const isCollapsed = Boolean(collapsedSections[sectionKey]);
    const selectedCount = selected?.length || 0;

    return (
      <div className="space-y-2 pt-space-xs border-t border-outline-variant/10">
        <button
          type="button"
          onClick={() => toggleSection(sectionKey)}
          className="w-full flex items-center justify-between py-1 text-left cursor-pointer group select-none"
        >
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline group-hover:text-primary transition-colors font-bold flex items-center gap-2">
            <span>{title}</span>
            {selectedCount > 0 && (
              <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
            )}
          </span>
          <span
            className={`material-symbols-outlined text-[18px] text-outline group-hover:text-primary transition-transform duration-200 ${
              isCollapsed ? "-rotate-90" : ""
            }`}
          >
            expand_more
          </span>
        </button>

        {!isCollapsed && (
          <div className="space-y-2 font-body-sm text-body-sm pt-1">
            {options.map((opt) => (
              <label key={opt.id} className="flex items-center cursor-pointer group">
                <span className="flex items-center gap-2.5">
                  <MasterCheckbox
                    checked={selected.includes(opt.keyword)}
                    onChange={() => toggle(selected, opt.keyword, onChange)}
                    size={18}
                    color="#002524"
                  />
                  <span className="text-on-surface group-hover:text-primary transition-colors">
                    {opt.label}
                  </span>
                </span>
              </label>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside className="lg:col-span-3 lg:sticky lg:top-24 self-start z-10 lg:max-h-[calc(100vh-7rem)] bg-surface-container-lowest p-3.5 sm:p-space-md rounded-2xl shadow-sm border border-outline-variant/15 flex flex-col transition-all">
      {/* Header bar: interactive toggle on mobile, static on desktop */}
      <div
        onClick={() => setIsMobileOpen((prev) => !prev)}
        className="flex items-center justify-between pb-space-xs lg:pb-space-sm border-b border-outline-variant/15 shrink-0 cursor-pointer lg:cursor-default select-none"
      >
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[20px] text-[#123B3A]">tune</span>
          <h3 className="font-headline-sm text-sm sm:text-base font-bold text-on-surface">
            Filters
          </h3>
          {activeCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-[#123B3A] text-white">
              {activeCount} active
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {hasActiveFilters && onClearAll && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClearAll();
              }}
              className="text-label-sm font-label-sm text-outline hover:text-primary underline cursor-pointer"
            >
              Clear All
            </button>
          )}

          {/* Mobile Collapse / Expand Button */}
          <button
            type="button"
            aria-label={isMobileOpen ? "Collapse filters" : "Expand filters"}
            className="lg:hidden flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container hover:bg-surface-variant text-primary text-xs font-bold transition-all cursor-pointer"
          >
            <span>{isMobileOpen ? "Collapse" : "Filters"}</span>
            <span
              className={`material-symbols-outlined text-[18px] transition-transform duration-200 ${
                isMobileOpen ? "rotate-180" : ""
              }`}
            >
              expand_more
            </span>
          </button>
        </div>
      </div>

      {/* Filter Options Content (Collapsible on mobile, always visible on desktop) */}
      <div
        className={`${
          isMobileOpen ? "flex mt-space-md" : "hidden"
        } lg:flex flex-col space-y-space-md overflow-y-auto scrollbar-none overscroll-contain flex-1 pr-1 pb-2`}
      >
        {/* Sort By inside Sidebar */}
        {onSortChange && (
          <div className="space-y-1.5 pb-space-xs border-b border-outline-variant/15">
            <span className="block font-label-sm text-label-sm uppercase tracking-wider text-outline font-bold">
              Sort By
            </span>
            <MasterDropdown
              options={SORT_OPTIONS}
              value={sortBy}
              onChange={onSortChange}
              fullWidth={true}
            />
          </div>
        )}

        {/* Category Filter - Bento Grid */}
        <div className="space-y-2 pt-space-xs">
          <button
            type="button"
            onClick={() => toggleSection("category")}
            className="w-full flex items-center justify-between py-1 text-left cursor-pointer group select-none"
          >
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline group-hover:text-primary transition-colors font-bold flex items-center gap-2">
              <span>Category</span>
              {selectedCategory && (
                <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
              )}
            </span>
            <span
              className={`material-symbols-outlined text-[18px] text-outline group-hover:text-primary transition-transform duration-200 ${
                collapsedSections.category ? "-rotate-90" : ""
              }`}
            >
              expand_more
            </span>
          </button>

          {!collapsedSections.category && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => onCategoryChange && onCategoryChange("")}
                className={`col-span-2 px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between group ${
                  !selectedCategory
                    ? "bg-[#123B3A] text-white border-[#123B3A] shadow-xs"
                    : "bg-surface-container-low hover:bg-surface-container text-on-surface border-outline-variant/20 hover:border-outline-variant/40"
                }`}
              >
                <span className="flex items-center gap-2 font-label-sm text-[13px] font-semibold">
                  <span
                    className={`material-symbols-outlined text-[18px] ${
                      !selectedCategory ? "text-white" : "text-secondary"
                    }`}
                  >
                    all_inclusive
                  </span>
                  <span>All Products</span>
                </span>
                <span
                  className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                    !selectedCategory
                      ? "bg-white/20 text-white"
                      : "bg-surface-container-high text-outline"
                  }`}
                >
                  All
                </span>
              </button>

              {resolvedCategories.map((cat) => {
                const isSelected = selectedCategory?.toLowerCase() === cat.name?.toLowerCase();
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => onCategoryChange && onCategoryChange(isSelected ? "" : cat.name)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[66px] group ${
                      isSelected
                        ? "bg-[#123B3A] text-white border-[#123B3A] shadow-xs"
                        : "bg-surface-container-low hover:bg-surface-container text-on-surface border-outline-variant/20 hover:border-outline-variant/40"
                    }`}
                  >
                    <span className="font-label-sm text-[12px] font-semibold leading-tight line-clamp-2">
                      {cat.name}
                    </span>
                    <div className="flex items-center justify-end mt-2">
                      {cat.count != null ? (
                        <span
                          className={`text-[11px] font-medium px-1.5 py-0.5 rounded-md ${
                            isSelected
                              ? "bg-white/20 text-white"
                              : "bg-surface-container-high text-outline"
                          }`}
                        >
                          {cat.count}
                        </span>
                      ) : (
                        <span className="h-4" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Price */}
        {hasPrice && (
          <div className="space-y-2 pt-space-xs border-t border-outline-variant/10">
            <button
              type="button"
              onClick={() => toggleSection("price")}
              className="w-full flex items-center justify-between py-1 text-left cursor-pointer group select-none"
            >
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline group-hover:text-primary transition-colors font-bold flex items-center gap-2">
                <span>Price Range</span>
                {priceMax < priceRange.max && (
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                )}
              </span>
              <span
                className={`material-symbols-outlined text-[18px] text-outline group-hover:text-primary transition-transform duration-200 ${
                  collapsedSections.price ? "-rotate-90" : ""
                }`}
              >
                expand_more
              </span>
            </button>

            {!collapsedSections.price && (
              <div className="space-y-space-xs bg-surface-container-low p-3 rounded-xl pt-2">
                <div className="flex justify-between items-center text-label-sm font-label-sm">
                  <span className="text-outline uppercase text-[11px]">Selected Range</span>
                  <span className="text-primary font-bold">
                    ₹{priceRange.min.toLocaleString("en-IN")} — ₹{priceMax.toLocaleString("en-IN")}
                  </span>
                </div>
                <input
                  className="w-full accent-primary h-1 bg-surface-variant rounded-lg cursor-pointer"
                  max={priceRange.max}
                  min={priceRange.min}
                  step="1"
                  type="range"
                  value={Math.min(Math.max(priceMax, priceRange.min), priceRange.max)}
                  onChange={(e) => onPriceChange && onPriceChange(Number(e.target.value))}
                />
                <div className="flex justify-between text-label-sm font-label-sm text-outline text-[11px]">
                  <span>₹{priceRange.min.toLocaleString("en-IN")}</span>
                  <span>₹{priceRange.max.toLocaleString("en-IN")}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Brands */}
        {brands.length > 0 && (
          <div className="space-y-2 pt-space-xs border-t border-outline-variant/10">
            <button
              type="button"
              onClick={() => toggleSection("brand")}
              className="w-full flex items-center justify-between py-1 text-left cursor-pointer group select-none"
            >
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline group-hover:text-primary transition-colors font-bold flex items-center gap-2">
                <span>Brand</span>
                {selectedBrands?.length > 0 && (
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                )}
              </span>
              <span
                className={`material-symbols-outlined text-[18px] text-outline group-hover:text-primary transition-transform duration-200 ${
                  collapsedSections.brand ? "-rotate-90" : ""
                }`}
              >
                expand_more
              </span>
            </button>

            {!collapsedSections.brand && (
              <div className="space-y-2 font-body-sm text-body-sm pr-1 pt-1 max-h-56 overflow-y-auto scrollbar-none">
                {brands.map((brand) => {
                  const name = typeof brand === "string" ? brand : brand.name;
                  const count = typeof brand === "object" ? brand.count : null;
                  return (
                    <label key={name} className="flex items-center justify-between cursor-pointer group">
                      <span className="flex items-center gap-2.5">
                        <MasterCheckbox
                          checked={selectedBrands.includes(name)}
                          onChange={() => toggle(selectedBrands, name, onBrandChange)}
                          size={18}
                          color="#002524"
                        />
                        <span className="text-on-surface group-hover:text-primary transition-colors">
                          {name}
                        </span>
                      </span>
                      {count != null && (
                        <span className="text-outline text-label-sm font-label-sm">{count}</span>
                      )}
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Movement + strap (DB driven, OR inside each group) */}
        {renderKeywordGroup("movement", "Movement", movements, selectedMovements, onMovementChange)}
        {renderKeywordGroup("strap", "Strap", straps, selectedStraps, onStrapChange)}

        {/* In stock */}
        <div className="pt-space-xs flex items-center justify-between border-t border-outline-variant/15">
          <div>
            <p className="font-label-md text-label-md text-on-surface font-medium">In-Stock Only</p>
            <p className="font-label-sm text-label-sm text-outline">Show available items only</p>
          </div>
          <MasterCheckbox
            checked={inStockOnly}
            onChange={(e) => onInStockChange && onInStockChange(e.target.checked)}
            size={20}
            color="#755a26"
          />
        </div>
      </div>
    </aside>
  );
}