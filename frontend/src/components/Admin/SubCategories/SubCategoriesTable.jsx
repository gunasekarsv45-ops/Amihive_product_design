import React, { useState, useMemo } from "react";
import {
  FiFolder,
  FiLayers,
  FiEye,
  FiEdit2,
  FiTrash2,
  FiLink,
  FiPackage,
  FiSearch,
  FiFilter,
  FiRefreshCw,
  FiCheckCircle,
  FiMinusCircle,
} from "react-icons/fi";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";
import AdminPagination from "../Universal/AdminPagination";
import MobileTableCards, { MobileTableCard } from "../Universal/MobileTableCards";
import { slugify } from "../Products/ProductsShared";

export default function SubCategoriesTable({
  subcategories = [],
  categories = [],
  loading = false,
  selected = [],
  onSelectRow,
  onSelectAll,
  onViewSubCategory,
  onEditSubCategory,
  onDeleteSubCategory,
  onOpenCreateModal,
  onRefresh,
  drawer = null,
}) {
  // Tabs: All, Active, Inactive
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [statusFilter, setStatusFilter] = useState("All Status");

  // Pagination state (default 6 as requested)
  const [pageSize, setPageSize] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);

  // Parent Category options
  const categoryOptions = useMemo(() => {
    const set = new Set(["All Categories"]);
    categories.forEach((c) => {
      if (c?.name) set.add(c.name);
    });
    subcategories.forEach((s) => {
      if (s?.parentCat) set.add(s.parentCat);
    });
    return Array.from(set);
  }, [categories, subcategories]);

  // Tab counts
  const tabCounts = useMemo(() => {
    let active = 0;
    let inactive = 0;
    subcategories.forEach((s) => {
      if (s.status === "Active") active++;
      else inactive++;
    });
    return {
      All: subcategories.length,
      Active: active,
      Inactive: inactive,
    };
  }, [subcategories]);

  const tabsList = [
    { id: "All", label: "All Subcategories", count: tabCounts.All },
    { id: "Active", label: "Active", count: tabCounts.Active },
    { id: "Inactive", label: "Inactive", count: tabCounts.Inactive },
  ];

  // Filtering
  const filteredItems = useMemo(() => {
    return subcategories.filter((item) => {
      // Tab filter
      if (activeTab === "Active" && item.status !== "Active") return false;
      if (activeTab === "Inactive" && item.status === "Active") return false;

      // Category filter
      if (
        categoryFilter !== "All Categories" &&
        item.parentCat !== categoryFilter
      ) {
        return false;
      }

      // Status dropdown filter
      if (statusFilter !== "All Status" && item.status !== statusFilter) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = (item.name || "").toLowerCase().includes(q);
        const matchParent = (item.parentCat || "").toLowerCase().includes(q);
        const matchSection = (item.catalogSection || "").toLowerCase().includes(q);
        const matchPath = (item.catalogSubPath || "").toLowerCase().includes(q);
        if (!matchName && !matchParent && !matchSection && !matchPath) {
          return false;
        }
      }

      return true;
    });
  }, [subcategories, activeTab, categoryFilter, statusFilter, searchQuery]);

  // Pagination calculation
  const totalItems = filteredItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const paginatedItems = filteredItems.slice(startIndex, startIndex + pageSize);

  const isAllSelected =
    paginatedItems.length > 0 &&
    paginatedItems.every((item) => selected.some((s) => String(s.id) === String(item.id)));

  const handleResetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("All Categories");
    setStatusFilter("All Status");
    setActiveTab("All");
    setCurrentPage(1);
  };

  return (
    <div className="bg-white border border-[#c2c6d5]/70 rounded-xl shadow-[0_4px_16px_rgba(25,27,35,0.06)] overflow-visible relative font-['Manrope',system-ui,sans-serif]">
      {/* Top Status Tabs */}
      <div className="flex gap-0.5 px-3.5 border-b border-[#ededf8] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-md:px-1.5 bg-white">
        {tabsList.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              type="button"
              key={tab.id}
              className={`h-[46px] border-0 bg-transparent px-3.5 text-xs font-extrabold whitespace-nowrap relative cursor-pointer transition-colors duration-150 max-md:px-2.5 max-md:text-[11.5px] ${
                isActive
                  ? "text-[#0056c3] after:content-[''] after:absolute after:left-2 after:right-2 after:bottom-0 after:h-[2px] after:bg-[#0056c3]"
                  : "text-[#424753] hover:text-[#0056c3]"
              }`}
              onClick={() => {
                setActiveTab(tab.id);
                setCurrentPage(1);
              }}
            >
              {tab.label}
              <b
                className={`ml-1.5 rounded-full py-0.5 px-2 text-[10px] font-extrabold ${
                  isActive
                    ? "bg-[#e7efff] text-[#0056c3]"
                    : "bg-[#ededf8] text-[#424753]"
                }`}
              >
                {tab.count ?? 0}
              </b>
            </button>
          );
        })}
      </div>

      {/* Filter / Search Bar */}
      <div className="p-3.5 flex items-center gap-2 flex-wrap border-b border-[#ededf8] relative z-30 [&:has([data-dropdown-open='true'])]:!z-[999999] max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:p-2.5 max-md:w-full bg-white">
        <label className="flex-1 min-w-[240px] h-[38px] border border-[#c2c6d5] rounded-lg flex items-center gap-2 px-3 bg-white text-[#424753] max-md:col-span-2 max-md:w-full max-md:min-w-0">
          <FiSearch className="text-[#64748b] shrink-0" size={14} />
          <input
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search subcategory by name, parent, or path..."
            className="flex-1 min-w-0 border-0 outline-none bg-transparent text-xs font-semibold text-[#191b23] placeholder:text-[#64748b]"
          />
        </label>

        {/* Parent Category Dropdown */}
        <div className="max-md:w-full max-md:min-w-0 min-w-[150px]">
          <MasterDropdown
            options={categoryOptions}
            value={categoryFilter}
            onChange={(val) => {
              setCategoryFilter(val);
              setCurrentPage(1);
            }}
          />
        </div>

        {/* Status Dropdown */}
        <div className="max-md:w-full max-md:min-w-0 min-w-[130px]">
          <MasterDropdown
            options={["All Status", "Active", "Inactive"]}
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="ml-auto max-md:hidden" />

        {/* Reset Filters */}
        <button
          type="button"
          className="h-[34px] border border-[#c2c6d5] rounded-lg bg-white px-3 flex items-center gap-1.5 text-xs font-extrabold text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors cursor-pointer max-md:w-full max-md:h-[38px] max-md:justify-center max-md:text-[11.5px]"
          onClick={handleResetFilters}
          title="Reset Filters"
        >
          <FiFilter /> Filters
        </button>

        {/* Refresh */}
        {onRefresh && (
          <button
            type="button"
            className="h-[34px] border border-[#c2c6d5] bg-white rounded-lg px-3 flex items-center justify-center gap-1.5 text-xs font-bold text-[#191b23] cursor-pointer hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors max-md:hidden"
            onClick={onRefresh}
            title="Refresh Table"
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        )}
      </div>

      {/* Desktop / Tablet Table */}
      <div className="overflow-x-auto min-w-full max-md:hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="w-10 h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[12.5px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                <AnimatedCheckbox
                  checked={isAllSelected}
                  onChange={(e) => onSelectAll(e.target.checked, paginatedItems)}
                />
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[12.5px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Subcategory (Level 2)
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[12.5px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Parent Category (Level 1)
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[12.5px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Catalog Section & Route
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-center text-[12.5px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Products
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-center text-[12.5px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Status
              </th>
              <th className="w-[140px] h-11 bg-[#f3f3fe] text-[#191b23] text-center text-[12.5px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="h-[58px] border-b border-[#ededf8]">
                  <td className="px-3.5"><div className="w-4 h-4 bg-slate-200 animate-pulse rounded" /></td>
                  <td className="px-3.5"><div className="h-4 bg-slate-200 animate-pulse rounded w-36" /></td>
                  <td className="px-3.5"><div className="h-4 bg-slate-200 animate-pulse rounded w-28" /></td>
                  <td className="px-3.5"><div className="h-4 bg-slate-200 animate-pulse rounded w-44" /></td>
                  <td className="px-3.5 text-center"><div className="h-4 bg-slate-200 animate-pulse rounded w-12 mx-auto" /></td>
                  <td className="px-3.5 text-center"><div className="h-5 bg-slate-200 animate-pulse rounded-full w-16 mx-auto" /></td>
                  <td className="px-3.5 text-center"><div className="h-7 w-20 bg-slate-200 animate-pulse rounded mx-auto" /></td>
                </tr>
              ))
            ) : paginatedItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="h-44 text-center text-sm font-semibold text-[#667085] bg-white">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <FiPackage className="text-4xl text-[#94a3b8]" strokeWidth={1.5} />
                    <span>No subcategories found matching the filter criteria.</span>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedItems.map((item) => {
                const isSelected = selected.some((s) => String(s.id) === String(item.id));
                const isDrawerActive = drawer?.id === item.id;
                const previewSlug = `/${slugify(item.catalogSection || "watches")}/${slugify(
                  item.catalogSubPath || item.name
                )}`;

                return (
                  <tr
                    key={item.id}
                    className={`h-[58px] border-b border-[#ededf8] transition-colors duration-180 hover:bg-[#fafbfe] ${
                      isSelected ? "!bg-[#f0f5ff]" : ""
                    } ${isDrawerActive ? "!bg-[#f0f6ff]/80 ring-1 ring-[#0056c3]/20" : ""}`}
                  >
                    {/* Checkbox */}
                    <td className="px-3.5 text-xs text-[#191b23]">
                      <AnimatedCheckbox
                        checked={isSelected}
                        onChange={() => onSelectRow(item)}
                      />
                    </td>

                    {/* Subcategory Name (Level 2) */}
                    <td className="px-3.5 text-xs text-[#191b23]">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onViewSubCategory && onViewSubCategory(item)}
                          className="w-8 h-8 rounded-lg bg-[#fef3c7] text-[#92400e] border border-[#fde68a] grid place-items-center shrink-0 cursor-pointer hover:scale-105 transition-transform"
                          title="View subcategory details"
                        >
                          <FiFolder size={15} />
                        </button>
                        <div>
                          <button
                            type="button"
                            onClick={() => onViewSubCategory && onViewSubCategory(item)}
                            className="text-left font-semibold text-[13px] text-[#191b23] hover:text-[#0056c3] cursor-pointer transition-colors block border-0 bg-transparent p-0"
                          >
                            {item.name}
                          </button>
                          <span className="inline-flex items-center py-0.5 px-2 bg-[#fef3c7] text-[#92400e] border border-[#fde68a] rounded-md text-[10.5px] font-bold mt-0.5">
                            Level 2
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Parent Category (Level 1) */}
                    <td className="px-3.5 text-xs text-[#191b23]">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold text-purple-700 bg-purple-50 border border-purple-200">
                        <FiLayers size={12} />
                        <span>{item.parentCat || "Mens Watches"}</span>
                      </span>
                    </td>

                    {/* Catalog Section & Route */}
                    <td className="px-3.5 text-xs text-[#191b23]">
                      <div>
                        <span className="font-semibold text-slate-700 block">
                          {item.catalogSection || "Watches"}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100 mt-0.5">
                          <FiLink size={10} />
                          <span className="truncate max-w-[200px]">{previewSlug}</span>
                        </span>
                      </div>
                    </td>

                    {/* Products */}
                    <td className="px-3.5 text-center text-xs font-extrabold text-[#191b23]">
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        <FiPackage size={11} className="text-slate-400" />
                        <span>{item.productCount || 0}</span>
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-3.5 text-center text-xs">
                      {item.status === "Active" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#15803d] bg-[#f0fdf4] border border-[#bbf7d0] px-2.5 py-0.5 rounded-full">
                          <FiCheckCircle size={11} /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#64748b] bg-[#f8fafc] border border-[#cbd5e1] px-2.5 py-0.5 rounded-full">
                          <FiMinusCircle size={11} /> Inactive
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-3.5 text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1 justify-center">
                        <button
                          type="button"
                          className="w-[32px] h-[32px] rounded-lg border border-[#c2c6d5] bg-white text-[#475569] hover:text-[#0056c3] hover:bg-[#f0f6ff] hover:border-[#bfdbfe] grid place-items-center text-sm cursor-pointer transition-colors"
                          onClick={() => onViewSubCategory && onViewSubCategory(item)}
                          title="View Details"
                        >
                          <FiEye size={13} />
                        </button>
                        <button
                          type="button"
                          className="w-[32px] h-[32px] rounded-lg border border-[#c2c6d5] bg-white text-[#475569] hover:text-[#d97706] hover:bg-[#fffbeb] hover:border-[#fde68a] grid place-items-center text-sm cursor-pointer transition-colors"
                          onClick={() => onEditSubCategory && onEditSubCategory(item)}
                          title="Edit Subcategory"
                        >
                          <FiEdit2 size={13} />
                        </button>
                        <button
                          type="button"
                          className="w-[32px] h-[32px] rounded-lg border border-[#c2c6d5] bg-white text-[#dc2626] hover:bg-[#ffe8e9] hover:border-[#e5484d] hover:text-[#b91c1c] grid place-items-center text-sm cursor-pointer transition-colors"
                          onClick={() => onDeleteSubCategory && onDeleteSubCategory(item)}
                          title="Delete Subcategory"
                        >
                          <FiTrash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View (< 768px) */}
      <div className="hidden max-md:block p-3">
        {loading ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="h-32 rounded-xl bg-slate-100 animate-pulse border border-[#ededf8]" />
            ))}
          </div>
        ) : paginatedItems.length === 0 ? (
          <div className="py-12 text-center text-sm font-semibold text-[#667085]">
            <FiPackage className="text-3xl text-[#94a3b8] mx-auto mb-2" />
            <span>No subcategories found matching the filter criteria.</span>
          </div>
        ) : (
          <MobileTableCards>
            {paginatedItems.map((item) => {
              const isChecked = selected.some((s) => String(s.id) === String(item.id));
              const previewSlug = `/${slugify(item.catalogSection || "watches")}/${slugify(
                item.catalogSubPath || item.name
              )}`;

              return (
                <MobileTableCard
                  key={item.id}
                  avatar={
                    <div className="w-9 h-9 rounded-lg bg-[#fef3c7] text-[#92400e] border border-[#fde68a] grid place-items-center shrink-0">
                      <FiFolder size={16} />
                    </div>
                  }
                  title={item.name}
                  subtitle={`Parent: ${item.parentCat || "Mens Watches"}`}
                  badge={item.status}
                  badgeStatus={item.status === "Active" ? "active" : "inactive"}
                  meta={[
                    ["Level", "Level 2 (Child)"],
                    ["Section", item.catalogSection || "Watches"],
                    ["Route", previewSlug],
                    ["Products", `${item.productCount || 0} items`],
                  ]}
                  actions={
                    <div className="flex items-center justify-between w-full pt-1">
                      <div className="flex items-center gap-2">
                        <AnimatedCheckbox
                          checked={isChecked}
                          onChange={() => onSelectRow && onSelectRow(item)}
                        />
                        <span className="text-xs font-bold text-[#424753]">Select</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          className="h-[32px] px-3 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#191b23] hover:bg-[#f3f3fe] hover:text-[#0056c3] cursor-pointer inline-flex items-center gap-1"
                          onClick={() => onViewSubCategory && onViewSubCategory(item)}
                        >
                          <FiEye size={12} /> View
                        </button>
                        <button
                          type="button"
                          className="h-[32px] px-3 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#191b23] hover:bg-[#f3f3fe] hover:text-[#0056c3] cursor-pointer inline-flex items-center gap-1"
                          onClick={() => onEditSubCategory && onEditSubCategory(item)}
                        >
                          <FiEdit2 size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          className="h-[32px] px-3 rounded-lg border border-[#fecaca] bg-[#fef2f2] text-xs font-bold text-[#b91c1c] hover:bg-[#fee2e2] cursor-pointer inline-flex items-center gap-1"
                          onClick={() => onDeleteSubCategory && onDeleteSubCategory(item)}
                        >
                          <FiTrash2 size={12} /> Delete
                        </button>
                      </div>
                    </div>
                  }
                />
              );
            })}
          </MobileTableCards>
        )}
      </div>

      {/* Pagination Footer */}
      <div className="h-12 px-4 flex items-center justify-between border-t border-[#ededf8] text-xs font-semibold text-[#191b23] max-md:flex-col max-md:gap-2.5 max-md:h-auto max-md:py-3.5 max-md:text-center bg-white">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[#667085]">
            Showing {totalItems === 0 ? "0-0" : `${startIndex + 1}–${endIndex}`} of {totalItems} subcategories
          </span>
          <div className="flex items-center gap-2 text-xs text-[#737785]">
            <span>Per page:</span>
            <MasterDropdown
              options={[6, 8, 12, 20]}
              value={pageSize}
              onChange={(val) => {
                setPageSize(Number(val));
                setCurrentPage(1);
              }}
              dropUp
              compact
            />
          </div>
        </div>

        {totalItems > 0 && (
          <AdminPagination
            currentPage={safeCurrentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}
      </div>
    </div>
  );
}
