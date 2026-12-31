import React from "react";
import { FiSearch, FiX, FiFilter } from "react-icons/fi";

export default function SubCategoriesFilters({
  searchQuery = "",
  onSearchChange,
  categoryFilter = "All Categories",
  categoryOptions = ["All Categories"],
  onCategoryFilterChange,
  statusFilter = "All Status",
  onStatusFilterChange,
  activeTab = "All",
  onTabChange,
  tabCounts = { All: 0, Active: 0, Inactive: 0 },
}) {
  const tabs = [
    { id: "All", label: "All Subcategories", count: tabCounts.All },
    { id: "Active", label: "Active", count: tabCounts.Active },
    { id: "Inactive", label: "Inactive", count: tabCounts.Inactive },
  ];

  return (
    <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 mb-4 shadow-xs">
      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#f1f5f9] pb-3 mb-3.5 overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                isActive
                  ? "bg-[#0056c3] text-white shadow-xs"
                  : "bg-[#f8fafc] text-[#475569] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-[#e2e8f0] text-[#64748b]"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search input */}
        <div className="relative flex-1 min-w-[220px]">
          <FiSearch
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8]"
            size={16}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search subcategory by name, parent, or path..."
            className="w-full h-10 pl-9 pr-8 bg-[#f8fafc] border border-[#cbd5e1] rounded-lg text-xs text-[#0f172a] placeholder-[#94a3b8] focus:bg-white focus:outline-none focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#475569] p-0.5"
            >
              <FiX size={14} />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Parent Category Filter */}
          <div className="flex items-center gap-1.5 text-xs text-[#64748b]">
            <FiFilter size={13} className="text-[#94a3b8]" />
            <select
              value={categoryFilter}
              onChange={(e) => onCategoryFilterChange(e.target.value)}
              className="h-10 px-3 bg-[#f8fafc] border border-[#cbd5e1] rounded-lg text-xs font-semibold text-[#0f172a] focus:bg-white focus:outline-none focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 cursor-pointer"
            >
              {categoryOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="h-10 px-3 bg-[#f8fafc] border border-[#cbd5e1] rounded-lg text-xs font-semibold text-[#0f172a] focus:bg-white focus:outline-none focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 cursor-pointer"
            >
              <option value="All Status">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
