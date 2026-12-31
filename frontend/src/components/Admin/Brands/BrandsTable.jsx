import React, { useState, useEffect } from "react";
import {
  FiEdit2,
  FiTrash2,
  FiTag,
  FiBox,
  FiCheckCircle,
  FiMinusCircle,
  FiPackage,
} from "react-icons/fi";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";
import AdminPagination from "../Universal/AdminPagination";
import MobileTableCards, { MobileTableCard } from "../Universal/MobileTableCards";

export default function BrandsTable({
  brands = [],
  selected = [],
  productCounts = {},
  loading = false,
  onToggleSelect,
  onEditBrand,
  onDeleteBrand,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  useEffect(() => {
    setCurrentPage(1);
  }, [brands.length]);

  const totalItems = brands.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const displayedBrands = brands.slice(startIndex, endIndex);

  return (
    <>
      {/* Desktop Table View */}
      <div className="w-full overflow-x-auto relative z-1 max-md:hidden">
        <table className="w-full border-collapse min-w-[1050px]">
          <thead>
            <tr>
              <th className="w-10 h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap"></th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Brand
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Code / SKU Prefix
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Category
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Origin
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Editions / Series
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Products
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Status
              </th>
              <th className="w-[120px] h-11 bg-[#f3f3fe] text-[#191b23] text-center text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="h-[62px] border-b border-[#ededf8]">
                  <td className="px-3.5"><div className="w-4 h-4 skeleton-shimmer rounded" /></td>
                  <td className="px-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg skeleton-shimmer shrink-0" />
                      <div className="flex flex-col gap-1 w-28">
                        <div className="h-3.5 skeleton-shimmer rounded w-full" />
                        <div className="h-2.5 skeleton-shimmer rounded w-16" />
                      </div>
                    </div>
                  </td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-16" /></td>
                  <td className="px-3.5"><div className="h-5 skeleton-shimmer rounded-full w-24" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-16" /></td>
                  <td className="px-3.5"><div className="h-5 skeleton-shimmer rounded w-32" /></td>
                  <td className="px-3.5"><div className="h-5 skeleton-shimmer rounded-full w-12" /></td>
                  <td className="px-3.5"><div className="h-5 skeleton-shimmer rounded-full w-16" /></td>
                  <td className="px-3.5 text-center"><div className="h-7 w-16 skeleton-shimmer rounded mx-auto" /></td>
                </tr>
              ))
            ) : brands.length === 0 ? (
              <tr>
                <td colSpan={9} className="h-44 text-center text-sm font-semibold text-[#667085] bg-white">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <FiPackage className="text-3xl text-[#94a3b8]" />
                    <span>No brands found matching the filter criteria.</span>
                  </div>
                </td>
              </tr>
            ) : (
              displayedBrands.map((b) => {
                const count = b.productCount != null ? b.productCount : (productCounts[b.name?.toLowerCase()] || 0);
                const editions = Array.isArray(b.editions) ? b.editions : [];
                const isChecked = selected.includes(b.id);
                const seriesNum = b.seriesCount != null ? b.seriesCount : editions.length;

                return (
                  <tr
                    key={b.id || b.name}
                    className={`h-[60px] border-b border-[#ededf8] transition-colors duration-150 hover:bg-[#fafbfe] ${
                      isChecked ? "!bg-[#f0f5ff]" : ""
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                      <AnimatedCheckbox
                        checked={isChecked}
                        onChange={() => onToggleSelect && onToggleSelect(b.id)}
                      />
                    </td>

                    {/* Brand Name & Badge */}
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-lg grid place-items-center text-white text-xs font-black shrink-0 shadow-sm uppercase font-mono"
                          style={{ backgroundColor: b.badgeColor || b.color || "#0056c3" }}
                        >
                          {b.logoText || b.code || (b.name ? b.name.slice(0, 2).toUpperCase() : "BR")}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <strong className="block text-[13px] font-semibold text-[#191b23]">
                            {b.name}
                          </strong>
                          {b.description && (
                            <span className="text-[11px] text-[#64748b] truncate max-w-[220px]">
                              {b.description}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Code / SKU Prefix */}
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                      <span className="font-mono text-[11.5px] font-bold bg-[#f1f5f9] text-[#334155] px-2 py-0.5 rounded border border-[#cbd5e1] uppercase">
                        {b.code || "N/A"}
                      </span>
                    </td>

                    {/* Category */}
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0056c3] bg-[#eff6ff] px-2 py-0.5 rounded-full border border-[#bfdbfe]">
                        {b.primaryCategory || b.category || "General"}
                      </span>
                    </td>

                    {/* Origin */}
                    <td className="px-3.5 text-[12.5px] font-medium text-[#334155] border-b border-[#ededf8] bg-inherit">
                      {b.countryOfOrigin || b.origin || "—"}
                    </td>

                    {/* Editions / Series */}
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                      <div className="flex gap-1 flex-wrap max-w-[260px] items-center">
                        {editions.slice(0, 2).map((ed, i) => (
                          <span
                            key={i}
                            className="text-[10px] font-bold bg-[#f8fafc] text-[#475569] border border-[#e2e8f0] px-1.5 py-0.5 rounded"
                          >
                            {ed}
                          </span>
                        ))}
                        {editions.length > 2 && (
                          <span className="text-[10px] font-bold text-[#64748b] self-center">
                            +{editions.length - 2} more
                          </span>
                        )}
                        {editions.length === 0 && (
                          <span className="text-[11px] text-[#94a3b8] italic">
                            {seriesNum > 0 ? `${seriesNum} series` : "No series"}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Products Count */}
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                      <span className="inline-flex items-center gap-1 font-bold text-[#1e293b] bg-[#f1f5f9] px-2.5 py-0.5 rounded-full text-[11px]">
                        <FiBox size={11} className="text-[#64748b]" />
                        {count}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                      {b.status === "Active" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#15803d] bg-[#f0fdf4] border border-[#bbf7d0] px-2 py-0.5 rounded-full">
                          <FiCheckCircle size={11} /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#64748b] bg-[#f8fafc] border border-[#cbd5e1] px-2 py-0.5 rounded-full">
                          <FiMinusCircle size={11} /> Inactive
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-3.5 text-center whitespace-nowrap border-b border-[#ededf8] bg-inherit">
                      <div className="inline-flex items-center gap-1 justify-center">
                        <button
                          type="button"
                          className="p-1.5 rounded-md hover:bg-[#f1f5f9] text-[#475569] hover:text-[#0056c3] cursor-pointer transition-colors"
                          onClick={() => onEditBrand(b)}
                          title="Edit Brand"
                        >
                          <FiEdit2 size={13} />
                        </button>
                        <button
                          type="button"
                          className="p-1.5 rounded-md hover:bg-[#fef2f2] text-[#475569] hover:text-[#b91c1c] cursor-pointer transition-colors"
                          onClick={() => onDeleteBrand(b)}
                          title="Delete Brand"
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
              <div key={idx} className="h-32 rounded-xl skeleton-shimmer border border-[#ededf8]" />
            ))}
          </div>
        ) : brands.length === 0 ? (
          <div className="py-12 text-center text-sm font-semibold text-[#667085]">
            <FiPackage className="text-3xl text-[#94a3b8] mx-auto mb-2" />
            <span>No brands found matching the filter criteria.</span>
          </div>
        ) : (
          <MobileTableCards>
            {displayedBrands.map((b) => {
              const count = b.productCount != null ? b.productCount : (productCounts[b.name?.toLowerCase()] || 0);
              const editions = Array.isArray(b.editions) ? b.editions : [];
              const isChecked = selected.includes(b.id);
              const seriesNum = b.seriesCount != null ? b.seriesCount : editions.length;

              return (
                <MobileTableCard
                  key={b.id || b.name}
                  avatar={
                    <div
                      className="w-9 h-9 rounded-lg grid place-items-center text-white text-xs font-black shadow-sm font-mono shrink-0"
                      style={{ backgroundColor: b.badgeColor || b.color || "#0056c3" }}
                    >
                      {b.logoText || b.code || (b.name ? b.name.slice(0, 2).toUpperCase() : "BR")}
                    </div>
                  }
                  title={b.name}
                  subtitle={b.description || `Code: ${b.code || "N/A"}`}
                  badge={b.status}
                  badgeStatus={b.status === "Active" ? "active" : "inactive"}
                  meta={[
                    ["Code", b.code || "N/A"],
                    ["Category", b.primaryCategory || b.category || "General"],
                    ["Origin", b.countryOfOrigin || b.origin || "—"],
                    ["Editions", editions.length > 0 ? editions.join(", ") : `${seriesNum} series`],
                    ["Linked Products", `${count} items`],
                  ]}
                  actions={
                    <div className="flex items-center justify-between w-full pt-1">
                      <div className="flex items-center gap-2">
                        <AnimatedCheckbox
                          checked={isChecked}
                          onChange={() => onToggleSelect && onToggleSelect(b.id)}
                        />
                        <span className="text-xs font-bold text-[#424753]">Select</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          className="h-[32px] px-3 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#191b23] hover:bg-[#f3f3fe] hover:text-[#0056c3] cursor-pointer inline-flex items-center gap-1"
                          onClick={() => onEditBrand(b)}
                        >
                          <FiEdit2 size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          className="h-[32px] px-3 rounded-lg border border-[#fecaca] bg-[#fef2f2] text-xs font-bold text-[#b91c1c] hover:bg-[#fee2e2] cursor-pointer inline-flex items-center gap-1"
                          onClick={() => onDeleteBrand(b)}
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
            Showing {totalItems === 0 ? 0 : startIndex + 1}&ndash;{endIndex} of {totalItems} brands
          </span>
          <div className="flex items-center gap-2 text-xs text-[#737785]">
            <span>Per page:</span>
            <MasterDropdown
              options={[5, 6, 10, 20]}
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
            currentPage={activePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}
      </div>
    </>
  );
}
