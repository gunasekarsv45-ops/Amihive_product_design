import React, { useState, useEffect } from "react";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";
import AdminPagination from "../Universal/AdminPagination";
import { FiEye, FiRefreshCw, FiPackage } from "react-icons/fi";
import MobileTableCards, { MobileTableCard } from "../Universal/MobileTableCards";

// Inventory table styling migrated to Tailwind CSS utility classes.
// Kept for backward compatibility with existing imports.
export const inventoryTableCss = "";

const StatusPill = ({ value }) => {
  if (!value) return null;
  const s = String(value).toLowerCase();
  const base = "inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[11px] font-extrabold whitespace-nowrap";
  let colorClass = "bg-[#edf0f5] text-[#667085]";
  if (s.includes("in stock")) colorClass = "bg-[#ddf7e4] text-[#159a43]";
  else if (s.includes("low stock")) colorClass = "bg-[#fff0d8] text-[#d66c00]";
  else if (s.includes("out of stock")) colorClass = "bg-[#ffe2df] text-[#b12626]";
  else if (s.includes("incoming")) colorClass = "bg-[#e4efff] text-[#1670e8]";
  else if (s.includes("archived")) colorClass = "bg-[#edf0f5] text-[#667085]";
  return (
    <span className={`${base} ${colorClass}`}>
      <i className="w-1.5 h-1.5 rounded-full bg-current" />
      {value}
    </span>
  );
};

export default function InventoryTable({
  inventory = [],
  loading = false,
  selected = [],
  allSelected = false,
  activeItemId = null,
  onToggle = () => {},
  onToggleSelectAll,
  onViewDetails = () => {},
  onAdjustStock,
  showCheckbox = true,
  showActions = true,
  totalCount,
}) {
  const [pageSize, setPageSize] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);

  const displayTotal = totalCount !== undefined ? totalCount : inventory.length;
  const totalPages = Math.max(1, Math.ceil(inventory.length / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, inventory.length);
  const paginatedInventory = inventory.slice(startIndex, endIndex);

  // Reset to page 1 if search/filter reduces the count
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [inventory.length, totalPages, currentPage]);

  return (
    <section className="bg-white border border-[#c2c6d5]/60 rounded-xl shadow-[0_4px_12px_rgba(25,27,35,0.05)] overflow-hidden">
      <div className="w-full overflow-x-auto max-[980px]:hidden">
        <table className="w-full border-collapse border-spacing-0 min-w-[1140px]">
          <thead className="bg-[#f3f3fe]">
            <tr className="h-11">
              {showCheckbox && (
                <th className="w-10 h-11 bg-[#f3f3fe] text-[#191b23] text-center border-b border-[#ededf8] rounded-tl-[10px] px-3.5 align-middle">
                  <AnimatedCheckbox
                    checked={
                      allSelected ||
                      (paginatedInventory.length > 0 &&
                        paginatedInventory.every((x) => selected.includes(x.id)))
                    }
                    onChange={(e) => {
                      if (onToggleSelectAll) {
                        onToggleSelectAll(e.target.checked);
                      }
                    }}
                  />
                </th>
              )}
              <th
                className={`w-14 h-11 bg-[#f3f3fe] text-[#191b23] text-center text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle ${
                  showCheckbox ? "" : "rounded-tl-[10px]"
                }`}
              >
                S.No
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Product
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                SKU
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Category
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Available
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Reserved
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Incoming
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Reorder Level
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Supplier
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Last Updated
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Status
              </th>
              {showActions && (
                <th className="w-[155px] h-11 bg-[#f3f3fe] text-[#191b23] text-center text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap rounded-tr-[10px] align-middle">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="h-[62px] border-b border-[#ededf8]">
                  {showCheckbox && (
                    <td className="px-3.5 text-center">
                      <div className="w-4 h-4 skeleton-shimmer mx-auto rounded" />
                    </td>
                  )}
                  <td className="px-3.5 text-center">
                    <div className="h-4 w-6 skeleton-shimmer mx-auto rounded" />
                  </td>
                  <td className="px-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-[38px] h-[38px] skeleton-shimmer rounded-lg shrink-0" />
                      <div className="flex flex-col gap-1.5 min-w-[120px]">
                        <div className="h-3.5 skeleton-shimmer rounded w-full" />
                        <div className="h-2.5 skeleton-shimmer rounded w-20" />
                      </div>
                    </div>
                  </td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-20" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-24" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-16" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-16" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-16" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-16" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-20" /></td>
                  <td className="px-3.5"><div className="h-3 skeleton-shimmer rounded w-18" /></td>
                  <td className="px-3.5"><div className="h-5 skeleton-shimmer rounded-full w-20" /></td>
                  {showActions && (
                    <td className="px-3.5 text-center">
                      <div className="w-8 h-8 skeleton-shimmer rounded-lg mx-auto" />
                    </td>
                  )}
                </tr>
              ))
            ) : inventory.length === 0 ? (
              <tr>
                <td
                  colSpan={showCheckbox ? (showActions ? 13 : 12) : showActions ? 12 : 11}
                  className="py-12 text-center text-xs font-semibold text-[#667085]"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <FiPackage size={28} className="text-[#a0aec0]" />
                    <span>No inventory records available.</span>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedInventory.map((x, i) => {
                const stockClass =
                  x.available <= 0
                    ? "text-[#b12626] font-extrabold text-[12.5px]"
                    : x.available <= x.reorder
                    ? "text-[#d66c00] font-extrabold text-[12.5px]"
                    : "text-[#138a42] font-extrabold text-[12.5px]";
                return (
                  <tr
                    key={x.id}
                    className={`h-[62px] border-b border-[#ededf8] transition-colors duration-180 hover:bg-[#fafbfe] ${
                      activeItemId === x.id ? "!bg-[#f0f5ff]" : ""
                    }`}
                  >
                    {showCheckbox && (
                      <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] text-center align-middle bg-inherit">
                        <AnimatedCheckbox
                          checked={selected.includes(x.id)}
                          onChange={() => onToggle(x.id)}
                        />
                      </td>
                    )}
                    <td className="w-14 px-3.5 text-center text-[12.5px] font-semibold text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      {String(startIndex + i + 1).padStart(2, "0")}
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <div className="flex items-center gap-2.5">
                        {x.imageUrl ? (
                          <img
                            src={x.imageUrl}
                            alt={x.product}
                            className="w-[38px] h-[38px] rounded-lg object-cover border border-[#c2c6d5] shrink-0"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                              if (e.currentTarget.nextElementSibling) {
                                e.currentTarget.nextElementSibling.style.display = "grid";
                              }
                            }}
                          />
                        ) : null}
                        <div
                          className={`w-[38px] h-[38px] rounded-lg bg-[#f3f3fe] text-[#0056c3] place-items-center shrink-0 border border-[#c2c6d5] ${
                            x.imageUrl ? "hidden" : "grid"
                          }`}
                        >
                          <FiPackage size={18} />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <strong className="block text-[13px] font-semibold text-[#191b23] leading-tight">
                            {x.product}
                          </strong>
                          {x.variant && (
                            <small className="block text-[11px] font-medium text-[#667085] mt-0.5 leading-tight">
                              {x.variant}
                            </small>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <strong className="text-[13px] font-semibold text-[#191b23]">{x.sku}</strong>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <span className="text-xs font-medium text-[#424753]">{x.category}</span>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <span className={stockClass}>{x.available} in stock</span>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <strong className="text-[13px] font-semibold text-[#191b23]">
                        {x.reserved ?? 0}
                      </strong>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <strong className="text-[13px] font-semibold text-[#191b23]">
                        {x.incoming ?? 0}
                      </strong>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <strong className="text-[13px] font-semibold text-[#191b23]">
                        {x.reorder ?? 10}
                      </strong>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <strong className="text-[13px] font-semibold text-[#191b23]">
                        {x.supplier || "—"}
                      </strong>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      {x.updated || "—"}
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <StatusPill value={x.status} />
                    </td>
                    {showActions && (
                      <td className="w-[155px] px-3.5 text-center border-b border-[#ededf8] align-middle bg-inherit">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            title="View details"
                            className={`w-[34px] h-[34px] rounded-lg border grid place-items-center text-base cursor-pointer transition-all duration-180 ${
                              activeItemId === x.id
                                ? "border-[#0056c3] bg-[#f3f3fe] text-[#0056c3]"
                                : "border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                            }`}
                            onClick={() => onViewDetails(x)}
                          >
                            <FiEye />
                          </button>
                          {onAdjustStock && (
                            <button
                              type="button"
                              title="Adjust stock"
                              className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-base cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                              onClick={() => onAdjustStock(x)}
                            >
                              <FiRefreshCw />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {loading ? (
        <div className="min-[981px]:hidden flex flex-col gap-2.5 p-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="p-4 bg-white rounded-xl border border-[#ededf8] flex flex-col gap-2.5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg skeleton-shimmer shrink-0" />
                <div className="flex-1">
                  <div className="h-4 skeleton-shimmer rounded w-3/4 mb-1.5" />
                  <div className="h-3 skeleton-shimmer rounded w-1/3" />
                </div>
              </div>
              <div className="h-3 skeleton-shimmer rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <MobileTableCards
          items={paginatedInventory}
          renderItem={(x, i) => (
            <MobileTableCard
              key={x.id}
              avatar={
                showCheckbox ? (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="grid place-items-center cursor-pointer"
                  >
                    <AnimatedCheckbox
                      checked={selected.includes(x.id)}
                      onChange={() => onToggle(x.id)}
                    />
                  </div>
                ) : null
              }
              title={x.sku || `#INV-${x.id}`}
              badge={x.status}
              badgeStatus={x.status}
              meta={[
                { label: "S.No", value: `#${String(startIndex + i + 1).padStart(2, "0")}` },
                { label: "Product", value: x.variant ? `${x.product} (${x.variant})` : x.product },
                { label: "Category", value: x.category },
                { label: "Available", value: `${x.available} in stock` },
                { label: "Reserved", value: `${x.reserved ?? 0} units` },
                { label: "Incoming", value: `${x.incoming ?? 0} units` },
                { label: "Reorder Level", value: `${x.reorder ?? 10}` },
                { label: "Supplier", value: x.supplier || "—" },
                { label: "Updated", value: x.updated || "—" },
              ]}
              actionLabel="View Product Details"
              onAction={() => onViewDetails(x)}
            />
          )}
        />
      )}

      {/* Pagination Footer with "Per page: [ 6 v ]" */}
      <div className="flex items-center justify-between p-3.5 border-t border-[#ededf8] text-[12.5px] font-semibold text-[#191b23] flex-wrap gap-2.5 max-md:p-3 max-sm:flex-col max-sm:gap-3 max-sm:text-center">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[#667085]">
            Showing {inventory.length === 0 ? 0 : startIndex + 1}–{endIndex} of {displayTotal} products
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

        {totalPages > 0 && (
          <AdminPagination
            currentPage={activePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}
      </div>
    </section>
  );
}
