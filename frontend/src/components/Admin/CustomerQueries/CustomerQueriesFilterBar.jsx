import React from "react";
import { FiRotateCcw, FiSearch } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import { useAdminSupport } from "../../../context/AdminSupportContext";
import { CATEGORY_OPTIONS, PRIORITY_OPTIONS } from "./CustomerQueriesShared";

const TABS = ["All Queries", "Open", "In Progress", "Resolved", "Closed"];

export default function CustomerQueriesFilterBar() {
  const {
    tab,
    setTab,
    tabCounts,
    filters,
    setFilter,
    resetFilters,
  } = useAdminSupport();

  const isFiltered =
    filters.keyword ||
    filters.category !== "All Categories" ||
    filters.priority !== "All Priorities" ||
    tab !== "All Queries";

  return (
    <div className="bg-white rounded-t-xl relative z-30 overflow-visible">
      {/* Tabs Row */}
      <div className="flex gap-0.5 overflow-x-auto px-2.5 border-b border-[#ededf8] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-t-xl">
        {TABS.map((x) => {
          const isActive = tab === x;
          return (
            <button
              type="button"
              className={`h-11 border-0 bg-transparent px-3 text-xs font-extrabold cursor-pointer relative whitespace-nowrap transition-colors duration-150 ${
                isActive
                  ? "text-[#0056c3] after:content-[''] after:absolute after:left-2 after:right-2 after:bottom-0 after:h-[2px] after:bg-[#0056c3]"
                  : "text-[#191b23] hover:text-[#0056c3]"
              }`}
              onClick={() => setTab(x)}
              key={x}
            >
              {x}
              <b className="ml-1.5 px-1.5 py-0.5 rounded-full bg-[#ededf8] text-[10px] font-extrabold text-[#191b23]">
                {tabCounts[x] || 0}
              </b>
            </button>
          );
        })}
      </div>

      {/* Filter Controls Row */}
      <div className="p-3 flex items-center gap-2 flex-wrap border-b border-[#ededf8] relative z-30 overflow-visible max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:p-2.5 max-md:w-full">
        {/* Search Input */}
        <label className="h-[38px] border border-[#c2c6d5] rounded-lg bg-white flex items-center gap-2 px-2.5 text-xs font-extrabold text-[#191b23] flex-[1_1_240px] max-w-[320px] max-md:col-span-2 max-md:max-w-full max-md:w-full max-md:flex-none">
          <FiSearch className="text-[#737785] shrink-0 text-sm" />
          <input
            type="text"
            value={filters.keyword}
            onChange={(e) => setFilter("keyword", e.target.value)}
            placeholder="Search order ID, customer, email, ticket..."
            className="border-0 outline-none w-full bg-transparent text-xs font-semibold text-[#191b23] placeholder:text-[#737785] placeholder:font-normal"
          />
        </label>

        {/* Category Dropdown */}
        <div className="relative z-40 max-md:w-full">
          <MasterDropdown
            options={CATEGORY_OPTIONS}
            value={filters.category}
            onChange={(val) => setFilter("category", val)}
          />
        </div>

        {/* Priority Dropdown */}
        <div className="relative z-40 max-md:w-full">
          <MasterDropdown
            options={PRIORITY_OPTIONS}
            value={filters.priority}
            onChange={(val) => setFilter("priority", val)}
          />
        </div>

        {/* Reset Filter Button */}
        {isFiltered && (
          <button
            type="button"
            onClick={resetFilters}
            className="h-[38px] px-3.5 rounded-lg border border-[#c2c6d5] bg-white text-[#737785] hover:text-[#b91c1c] hover:border-red-300 hover:bg-red-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all duration-150 max-md:col-span-2 max-md:justify-center"
            title="Reset filters"
          >
            <FiRotateCcw className="text-xs" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
}
