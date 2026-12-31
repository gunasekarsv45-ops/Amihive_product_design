import React, { useState, useEffect } from "react";
import {
  FiPackage,
  FiEdit2,
  FiEye,
  FiChevronLeft,
  FiChevronRight,
  FiArchive,
  FiRotateCcw,
  FiTrash2,
} from "react-icons/fi";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";
import MobileTableCards, { MobileTableCard } from "../Universal/MobileTableCards";
import AdminPagination from "../Universal/AdminPagination";

export default function ProductsTable({
  products = [],
  selected = [],
  drawerId = null,
  loading = false,
  onToggleSelect,
  onEditProduct,
  onToggleDrawer,
  onToggleArchive,
  onDeleteProduct,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  useEffect(() => {
    setCurrentPage(1);
  }, [products.length]);

  const totalItems = products.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const displayedProducts = products.slice(startIndex, endIndex);
  return (
    <>
      <div className="w-full overflow-x-auto relative z-1 max-md:hidden">
        <table className="w-full border-collapse min-w-[1140px]">
          <thead>
            <tr>
              <th className="w-10 h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap"></th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Product
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                SKU
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Category
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Price
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Inventory
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Status
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Updated
              </th>
              <th className="w-[195px] h-11 bg-[#f3f3fe] text-[#191b23] text-center text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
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
                      <div className="w-[38px] h-[38px] rounded-lg skeleton-shimmer shrink-0" />
                      <div className="flex flex-col gap-1.5 w-36">
                        <div className="h-3.5 skeleton-shimmer rounded w-full" />
                        <div className="h-2.5 skeleton-shimmer rounded w-20" />
                      </div>
                    </div>
                  </td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-20" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-24" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-16" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-16" /></td>
                  <td className="px-3.5"><div className="h-5 skeleton-shimmer rounded-full w-20" /></td>
                  <td className="px-3.5"><div className="h-3 skeleton-shimmer rounded w-20" /></td>
                  <td className="px-3.5 text-center"><div className="h-7 w-32 skeleton-shimmer rounded mx-auto" /></td>
                </tr>
              ))
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={9} className="h-44 text-center text-sm font-semibold text-[#667085] bg-white">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <FiPackage className="text-3xl text-[#94a3b8]" />
                    <span>No products found matching the filter criteria.</span>
                  </div>
                </td>
              </tr>
            ) : (
              displayedProducts.map((p) => {
                const isSelected = drawerId === p.id;
                return (
                  <tr
                    key={p.id}
                    className={`h-[62px] border-b border-[#ededf8] transition-colors duration-180 hover:bg-[#fafbfe] ${
                      isSelected ? "!bg-[#f0f5ff]" : ""
                    }`}
                  >
                  <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                    <AnimatedCheckbox
                      checked={selected.includes(p.id)}
                      onChange={() => onToggleSelect(p.id)}
                    />
                  </td>
                  <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                    <div className="flex items-center gap-2.5">
                      <div className="w-[38px] h-[38px] rounded-lg bg-[#f3f3fe] text-[#0056c3] font-extrabold text-[11px] grid place-items-center shrink-0 overflow-hidden border border-[#c2c6d5]">
                        {p.images && p.images.length > 0 ? (
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="w-full h-full object-cover rounded-[7px]"
                          />
                        ) : (
                          <FiPackage size={18} />
                        )}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <strong className="block text-[13px] font-semibold text-[#191b23]">
                            {p.name}
                          </strong>
                          {p.brandVariant && (
                            <span className="inline-flex items-center gap-1 px-1.75 py-0.5 rounded-[5px] bg-[#fef3c7] text-[#92400e] border border-[#fde68a] text-[10.5px] font-bold">
                              {p.brandVariant}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {p.brand && (
                            <small className="text-[#0056c3] font-bold text-[11px]">
                              {p.brand}
                            </small>
                          )}
                          {p.brand && <small className="text-[#94a3b8] text-[11px]">•</small>}
                          <small className="text-[#667085] font-medium text-[11px]">
                            {p.variant}
                          </small>
                        </div>
                        {((p.colors && p.colors.length > 0) ||
                          (p.sizes && p.sizes.length > 0)) && (
                          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                            {p.colors && p.colors.length > 0 && (
                              <div
                                className="flex items-center gap-1"
                                title={p.colors
                                  .map((c) =>
                                    typeof c === "string" ? c : c.name
                                  )
                                  .join(", ")}
                              >
                                {p.colors.slice(0, 4).map((c, i) => (
                                  <span
                                    key={i}
                                    className="w-2.5 h-2.5 rounded-full border border-black/18 inline-block shrink-0"
                                    style={{
                                      backgroundColor:
                                        typeof c === "string" ? c : c.hex,
                                    }}
                                  />
                                ))}
                                {p.colors.length > 4 && (
                                  <span className="text-[10px] text-[#667085] font-bold">
                                    +{p.colors.length - 4}
                                  </span>
                                )}
                              </div>
                            )}
                            {p.sizes && p.sizes.length > 0 && (
                              <div className="flex gap-1 flex-wrap">
                                {p.sizes.slice(0, 4).map((sz, i) => (
                                  <span
                                    key={i}
                                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[5px] bg-[#f1f5f9] border border-[#e2e8f0] text-[9.5px] font-bold text-[#334155]"
                                  >
                                    {sz}
                                  </span>
                                ))}
                                {p.sizes.length > 4 && (
                                  <span className="text-[9.5px] text-[#667085] font-bold">
                                    +{p.sizes.length - 4}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                    <strong className="text-[13px] font-semibold text-[#191b23]">{p.sku}</strong>
                  </td>
                  <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                    <span className="text-xs font-medium text-[#424753]">{p.category}</span>
                  </td>
                  <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                    <strong className="text-[13px] font-semibold text-[#191b23]">₹{p.price.toLocaleString("en-IN")}</strong>
                  </td>
                  <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                    <span
                      className={
                        p.available === 0
                          ? "text-[#b12626] font-extrabold text-[12.5px]"
                          : p.available <= 10
                          ? "text-[#d66c00] font-extrabold text-[12.5px]"
                          : "text-[#138a42] font-extrabold text-[12.5px]"
                      }
                    >
                      {p.available} in stock
                    </span>
                  </td>
                  <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                    <span
                      className={`inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[11px] font-extrabold whitespace-nowrap ${
                        p.status.toLowerCase() === "archived"
                          ? "bg-[#edf0f5] text-[#667085]"
                          : "bg-[#ddf7e4] text-[#159a43]"
                      }`}
                    >
                      <i className="w-1.5 h-1.5 rounded-full bg-current" />
                      {p.status}
                    </span>
                  </td>
                  <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">{p.updated}</td>
                  <td className="w-[195px] text-center px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-base cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                        title="Edit product"
                        onClick={() => onEditProduct(p)}
                      >
                        <FiEdit2 />
                      </button>
                      <button
                        type="button"
                        className={`w-[34px] h-[34px] rounded-lg border grid place-items-center text-base cursor-pointer transition-all duration-180 ${
                          drawerId === p.id
                            ? "border-[#0056c3] bg-[#f3f3fe] text-[#0056c3]"
                            : "border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                        }`}
                        title="View details"
                        onClick={() => onToggleDrawer(p)}
                      >
                        <FiEye />
                      </button>
                      {(() => {
                        const isArchived =
                          p.status?.toLowerCase() === "archived" || Boolean(p.archived);
                        return (
                          <button
                            type="button"
                            className={`w-[34px] h-[34px] rounded-lg border grid place-items-center text-base cursor-pointer transition-all duration-180 ${
                              isArchived
                                ? "border-[#b9d5ff] bg-[#f0f6ff] text-[#0056c3] hover:bg-[#0056c3] hover:text-white hover:border-[#0056c3]"
                                : "border-[#c2c6d5] bg-white text-[#424753] hover:bg-[#fef2f2] hover:border-[#dc2626] hover:text-[#dc2626]"
                            }`}
                            title={isArchived ? "Unarchive product" : "Archive product"}
                            aria-label={isArchived ? "Unarchive" : "Archive"}
                            onClick={() => onToggleArchive && onToggleArchive(p)}
                          >
                            {isArchived ? <FiRotateCcw /> : <FiArchive />}
                          </button>
                        );
                      })()}
                      <button
                        type="button"
                        className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#424753] grid place-items-center text-base cursor-pointer transition-all duration-180 hover:bg-[#ffe8e9] hover:border-[#e5484d] hover:text-[#e5484d]"
                        title="Delete product"
                        aria-label="Delete product"
                        onClick={() => onDeleteProduct && onDeleteProduct(p)}
                      >
                        <FiTrash2 />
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

      {loading ? (
        <div className="md:hidden flex flex-col gap-2.5 p-3">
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
          items={displayedProducts}
          renderItem={(p) => {
            const isArchived =
              p.status?.toLowerCase() === "archived" || Boolean(p.archived);
            return (
              <MobileTableCard
                key={p.id}
                title={p.sku || `#PRD-${p.id}`}
                badge={p.status}
                badgeStatus={p.status}
                meta={[
                  { label: "Product", value: `${p.name} (${p.variant})` },
                  ...(p.brandVariant
                    ? [{ label: "Edition", value: `${p.brand || ""} - ${p.brandVariant}` }]
                    : []),
                  { label: "Category", value: p.category },
                  ...(p.sizes && p.sizes.length > 0
                    ? [{ label: "Variants", value: p.sizes.join(", ") }]
                    : []),
                  { label: "Price", value: `₹${p.price.toLocaleString("en-IN")}` },
                  { label: "Stock", value: `${p.available} in stock` },
                  { label: "Updated", value: p.updated },
                ]}
                actions={
                  <div className="flex items-center gap-2 w-full mt-2.5 flex-wrap">
                    <button
                      type="button"
                      className="mobile-table-card-action-btn flex-1"
                      onClick={() => onToggleDrawer(p)}
                    >
                      View Details <FiChevronRight />
                    </button>
                    <button
                      type="button"
                      className={`h-[34px] px-3 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                        isArchived
                          ? "border-[#b9d5ff] bg-[#f0f6ff] text-[#0056c3] hover:bg-[#0056c3] hover:text-white"
                          : "border-[#c2c6d5] bg-white text-[#424753] hover:bg-[#fef2f2] hover:border-[#dc2626] hover:text-[#dc2626]"
                      }`}
                      onClick={() => onToggleArchive && onToggleArchive(p)}
                      title={isArchived ? "Unarchive product" : "Archive product"}
                    >
                      {isArchived ? <FiRotateCcw /> : <FiArchive />}
                      <span>{isArchived ? "Unarchive" : "Archive"}</span>
                    </button>
                    <button
                      type="button"
                      className="h-[34px] px-3 rounded-lg border border-[#c2c6d5] bg-white text-[#dc2626] hover:bg-[#ffe8e9] hover:border-[#e5484d] hover:text-[#b91c1c] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                      onClick={() => onDeleteProduct && onDeleteProduct(p)}
                      title="Delete product"
                      aria-label="Delete product"
                    >
                      <FiTrash2 />
                      <span>Delete</span>
                    </button>
                  </div>
                }
              />
            );
          }}
        />
      )}

      {/* Pagination Footer with "Per page: [ 6 v ]" */}
      <div className="h-12 px-4 flex items-center justify-between border-t border-[#ededf8] text-xs font-semibold text-[#191b23] max-md:flex-col max-md:gap-2.5 max-md:h-auto max-md:py-3.5 max-md:text-center">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[#667085]">
            Showing {totalItems === 0 ? 0 : startIndex + 1}–{endIndex} of {totalItems} products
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
