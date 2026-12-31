import React, { useState, useEffect } from "react";
import {
  FiEdit2,
  FiTrash2,
  FiBox,
  FiCheckCircle,
  FiMinusCircle,
  FiPackage,
  FiTag,
} from "react-icons/fi";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";
import AdminPagination from "../Universal/AdminPagination";
import MobileTableCards, { MobileTableCard } from "../Universal/MobileTableCards";

export default function VariantsTable({
  items = [],
  selected = [],
  productCounts = {},
  loading = false,
  onToggleSelect,
  onEditItem,
  onDeleteItem,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  useEffect(() => {
    setCurrentPage(1);
  }, [items.length]);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const displayedItems = items.slice(startIndex, endIndex);

  return (
    <>
      {/* Desktop Table View */}
      <div className="w-full overflow-x-auto relative z-1 max-md:hidden">
        <table className="w-full border-collapse min-w-[950px]">
          <thead>
            <tr>
              <th className="w-10 h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap"></th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Variant / Attribute
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Code / Value
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Group / Category
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Catalog Usage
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
                <tr key={idx} className="h-[58px] border-b border-[#ededf8]">
                  <td className="px-3.5"><div className="w-4 h-4 skeleton-shimmer rounded" /></td>
                  <td className="px-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full skeleton-shimmer shrink-0" />
                      <div className="h-3.5 skeleton-shimmer rounded w-28" />
                    </div>
                  </td>
                  <td className="px-3.5"><div className="h-5 skeleton-shimmer rounded w-20" /></td>
                  <td className="px-3.5"><div className="h-5 skeleton-shimmer rounded-full w-24" /></td>
                  <td className="px-3.5"><div className="h-5 skeleton-shimmer rounded-full w-12" /></td>
                  <td className="px-3.5"><div className="h-5 skeleton-shimmer rounded-full w-16" /></td>
                  <td className="px-3.5 text-center"><div className="h-7 w-16 skeleton-shimmer rounded mx-auto" /></td>
                </tr>
              ))
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="h-44 text-center text-sm font-semibold text-[#667085] bg-white">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <FiPackage className="text-3xl text-[#94a3b8]" />
                    <span>No variants found matching the filter criteria.</span>
                  </div>
                </td>
              </tr>
            ) : (
              displayedItems.map((item) => {
                const isChecked = selected.includes(item.id);
                const isColor = item.kind === "color";
                const count = item.usageCount != null ? item.usageCount : (productCounts[item.name?.toLowerCase()] || 0);

                return (
                  <tr
                    key={`${item.kind}-${item.id}`}
                    className={`h-[58px] border-b border-[#ededf8] transition-colors duration-150 hover:bg-[#fafbfe] ${
                      isChecked ? "!bg-[#f0f5ff]" : ""
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                      <AnimatedCheckbox
                        checked={isChecked}
                        onChange={() => onToggleSelect && onToggleSelect(item.id)}
                      />
                    </td>

                    {/* Name & Visual Swatch / Icon */}
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                      <div className="flex items-center gap-2.5">
                        {isColor ? (
                          <div
                            className="w-7 h-7 rounded-full border border-black/15 shrink-0 shadow-inner"
                            style={{ backgroundColor: item.hex || item.hexCode || "#e2e8f0" }}
                            title={item.hex || item.hexCode}
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-lg bg-[#eff6ff] text-[#0056c3] border border-[#bfdbfe] grid place-items-center font-extrabold text-[11px] shrink-0 font-mono">
                            {item.skuSuffix || item.code || item.name.slice(0, 2)}
                          </div>
                        )}
                        <div className="flex flex-col min-w-0">
                          <strong className="block text-[13px] font-bold text-[#191b23]">
                            {item.name}
                          </strong>
                          {item.description && (
                            <span className="text-[11px] text-[#64748b] truncate max-w-[180px]">
                              {item.description}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Code / Value */}
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                      {isColor ? (
                        <span className="font-mono text-[11px] font-bold uppercase bg-[#f8fafc] text-[#334155] px-2 py-0.5 rounded border border-[#e2e8f0]">
                          {item.hex || item.hexCode}
                        </span>
                      ) : (
                        <span className="font-mono text-[11.5px] font-bold bg-[#f1f5f9] text-[#334155] px-2 py-0.5 rounded border border-[#cbd5e1] uppercase">
                          {item.skuSuffix || item.code || "—"}
                        </span>
                      )}
                    </td>

                    {/* Group */}
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                          isColor
                            ? "bg-[#eff6ff] text-[#0056c3] border-[#bfdbfe]"
                            : "bg-[#f8fafc] text-[#475569] border-[#cbd5e1]"
                        }`}
                      >
                        {item.categoryGroup || item.group}
                      </span>
                    </td>

                    {/* Usage */}
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                      <span className="inline-flex items-center gap-1 font-bold text-[#1e293b] bg-[#f1f5f9] px-2.5 py-0.5 rounded-full text-[11px]">
                        <FiBox size={11} className="text-[#64748b]" />
                        {count}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                      {item.status === "Active" ? (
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
                          onClick={() => onEditItem(item)}
                          title="Edit Variant"
                        >
                          <FiEdit2 size={13} />
                        </button>
                        <button
                          type="button"
                          className="p-1.5 rounded-md hover:bg-[#fef2f2] text-[#475569] hover:text-[#b91c1c] cursor-pointer transition-colors"
                          onClick={() => onDeleteItem(item)}
                          title="Delete Variant"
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
        ) : items.length === 0 ? (
          <div className="py-12 text-center text-sm font-semibold text-[#667085]">
            <FiPackage className="text-3xl text-[#94a3b8] mx-auto mb-2" />
            <span>No variants found matching the filter criteria.</span>
          </div>
        ) : (
          <MobileTableCards>
            {displayedItems.map((item) => {
              const isChecked = selected.includes(item.id);
              const isColor = item.kind === "color";
              const count = item.usageCount != null ? item.usageCount : (productCounts[item.name?.toLowerCase()] || 0);

              return (
                <MobileTableCard
                  key={`${item.kind}-${item.id}`}
                  avatar={
                    isColor ? (
                      <div
                        className="w-8 h-8 rounded-full border border-black/15 shadow-inner shrink-0"
                        style={{ backgroundColor: item.hex || item.hexCode || "#e2e8f0" }}
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-[#eff6ff] text-[#0056c3] border border-[#bfdbfe] grid place-items-center text-xs font-bold shrink-0 font-mono">
                        {item.skuSuffix || item.code || item.name.slice(0, 2)}
                      </div>
                    )
                  }
                  title={item.name}
                  subtitle={item.description || (isColor ? `Hex: ${item.hex || item.hexCode}` : `SKU Suffix: ${item.skuSuffix || item.code || "—"}`)}
                  badge={item.status}
                  badgeStatus={item.status === "Active" ? "active" : "inactive"}
                  meta={[
                    ["Type", isColor ? "Color Swatch" : "Size / Spec"],
                    ["Code / Value", isColor ? (item.hex || item.hexCode) : (item.skuSuffix || item.code || "—")],
                    ["Group", item.categoryGroup || item.group],
                    ["Catalog Usage", `${count} products`],
                  ]}
                  actions={
                    <div className="flex items-center justify-between w-full pt-1">
                      <div className="flex items-center gap-2">
                        <AnimatedCheckbox
                          checked={isChecked}
                          onChange={() => onToggleSelect && onToggleSelect(item.id)}
                        />
                        <span className="text-xs font-bold text-[#424753]">Select</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          className="h-[32px] px-3 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#191b23] hover:bg-[#f3f3fe] hover:text-[#0056c3] cursor-pointer inline-flex items-center gap-1"
                          onClick={() => onEditItem(item)}
                        >
                          <FiEdit2 size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          className="h-[32px] px-3 rounded-lg border border-[#fecaca] bg-[#fef2f2] text-xs font-bold text-[#b91c1c] hover:bg-[#fee2e2] cursor-pointer inline-flex items-center gap-1"
                          onClick={() => onDeleteItem(item)}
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
      <div className="h-12 px-4 flex items-center justify-between border-t border-[#ededf8] text-xs font-semibold text-[#191b23] max-md:flex-col max-md:gap-2.5 max-md:h-auto max-md:py-3.5 max-md:text-center bg-white relative z-10 [&:has([data-dropdown-open='true'])]:!z-[100]">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[#667085]">
            Showing {totalItems === 0 ? 0 : startIndex + 1}&ndash;{endIndex} of{" "}
            {totalItems} variants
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
