import React from "react";
import { FiSearch, FiFilter, FiDownload, FiRefreshCw, FiUpload } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import { PRODUCT_TABS } from "./ProductsShared";

export default function ProductsFilters({
  tabs = PRODUCT_TABS,
  activeTab,
  onTabChange,
  counts = {},
  query,
  onQueryChange,
  category,
  onCategoryChange,
  categoryOptions = [],
  inventoryStatus,
  onInventoryStatusChange,
  onResetFilters,
  onExportFiltered,
  onRefresh,
  onImportClick,
  loading = false,
}) {
  return (
    <>
      <div className="flex gap-0.5 px-3.5 border-b border-[#ededf8] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-md:px-1.5">
        {tabs.map((x) => {
          const isActive = activeTab === x;
          return (
            <button
              type="button"
              key={x}
              className={`h-[46px] border-0 bg-transparent px-3.5 text-xs font-extrabold whitespace-nowrap relative cursor-pointer transition-colors duration-150 max-md:px-2.5 max-md:text-[11.5px] ${
                isActive
                  ? "text-[#0056c3] after:content-[''] after:absolute after:left-2 after:right-2 after:bottom-0 after:h-[2px] after:bg-[#0056c3]"
                  : "text-[#424753] hover:text-[#0056c3]"
              }`}
              onClick={() => onTabChange(x)}
            >
              {x}
              <b
                className={`ml-1.5 rounded-full py-0.5 px-2 text-[10px] font-extrabold ${
                  isActive
                    ? "bg-[#e7efff] text-[#0056c3]"
                    : "bg-[#ededf8] text-[#424753]"
                }`}
              >
                {counts[x] ?? 0}
              </b>
            </button>
          );
        })}
      </div>

      <div className="p-3.5 flex items-center gap-2 flex-wrap border-b border-[#ededf8] relative z-30 [&:has([data-dropdown-open='true'])]:!z-[999999] max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:p-2.5 max-md:w-full">
        <label className="flex-1 min-w-[240px] h-[38px] border border-[#c2c6d5] rounded-lg flex items-center gap-2 px-3 bg-white text-[#424753] max-md:col-span-2 max-md:w-full max-md:min-w-0">
          <FiSearch className="text-[#64748b] shrink-0" />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search by product name, SKU..."
            className="flex-1 min-w-0 border-0 outline-none bg-transparent text-xs font-semibold text-[#191b23] placeholder:text-[#64748b]"
          />
        </label>
        <div className="max-md:w-full max-md:min-w-0 [&_.master-dropdown-trigger]:max-md:w-full [&_.master-dropdown-trigger]:max-md:h-[38px] [&_.master-dropdown-trigger]:max-md:px-2.5 [&_.master-dropdown-trigger]:max-md:justify-between [&_.master-dropdown-trigger]:max-md:text-[11.5px] [&_.master-dropdown-label]:max-md:text-[11.5px]">
          <MasterDropdown
            options={categoryOptions}
            value={category}
            onChange={onCategoryChange}
          />
        </div>
        <div className="max-md:w-full max-md:min-w-0 [&_.master-dropdown-trigger]:max-md:w-full [&_.master-dropdown-trigger]:max-md:h-[38px] [&_.master-dropdown-trigger]:max-md:px-2.5 [&_.master-dropdown-trigger]:max-md:justify-between [&_.master-dropdown-trigger]:max-md:text-[11.5px] [&_.master-dropdown-label]:max-md:text-[11.5px]">
          <MasterDropdown
            options={[
              "All Inventory Status",
              "In Stock",
              "Low Stock",
              "Out of Stock",
            ]}
            value={inventoryStatus}
            onChange={onInventoryStatusChange}
          />
        </div>
        <div className="ml-auto max-md:hidden" />
        <button
          type="button"
          className="h-[34px] border border-[#c2c6d5] rounded-lg bg-white px-3 flex items-center gap-1.5 text-xs font-extrabold text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors cursor-pointer max-md:w-full max-md:h-[38px] max-md:justify-center max-md:text-[11.5px]"
          onClick={onResetFilters}
        >
          <FiFilter /> Filters
        </button>
        {onRefresh && (
          <button
            type="button"
            className="h-[34px] border border-[#c2c6d5] bg-white rounded-lg px-3 flex items-center justify-center gap-1.5 text-xs font-bold text-[#191b23] cursor-pointer hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors max-md:hidden"
            onClick={onRefresh}
            title="Refresh Products"
          >
            <FiRefreshCw className={loading ? "animate-spin text-[#0056c3]" : ""} /> Refresh
          </button>
        )}
        {onImportClick && (
          <button
            type="button"
            className="h-[34px] border border-[#c2c6d5] bg-white rounded-lg px-3 flex items-center justify-center gap-1.5 text-xs font-bold text-[#191b23] cursor-pointer hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors max-md:hidden"
            onClick={onImportClick}
            title="Bulk Import Products CSV"
          >
            <FiUpload /> Bulk Import
          </button>
        )}
        <button
          type="button"
          className="h-[34px] border border-[#c2c6d5] bg-white rounded-lg px-3 flex items-center justify-center gap-1.5 text-xs font-bold text-[#191b23] cursor-pointer hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors max-md:hidden"
          onClick={onExportFiltered}
        >
          <FiDownload /> Export
        </button>
      </div>
    </>
  );
}
