import React, { useState, useEffect } from "react";
import {
  FiEye,
  FiEdit2,
  FiCopy,
  FiTrash2,
  FiPauseCircle,
  FiPlayCircle,
} from "react-icons/fi";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";
import AdminPagination from "../Universal/AdminPagination";
import MobileTableCards, {
  MobileTableCard,
} from "../Universal/MobileTableCards";

const codeToneClasses = {
  red: "border-[#e5484d] text-[#e5484d] bg-[#fff8f9]",
  blue: "border-[#0056c3] text-[#0056c3] bg-[#f8fbff]",
  green: "border-[#16a34a] text-[#16a34a] bg-[#f8fffa]",
  orange: "border-[#fd661d] text-[#fd661d] bg-[#fffaf6]",
  purple: "border-[#7c4dff] text-[#7c4dff] bg-[#fbf9ff]",
  cyan: "border-[#0793b2] text-[#0793b2] bg-[#f5fdff]",
  yellow: "border-[#d77a00] text-[#d77a00] bg-[#fffdf6]",
};

const typeBadgeClasses = {
  percentage: "bg-[#e7efff] text-[#0056c3]",
  fixed: "bg-[#fff0e3] text-[#fd661d]",
  shipping: "bg-[#e3f8e8] text-[#14a447]",
};

const statusClasses = {
  active: { bg: "bg-[#e3f8e8] text-[#14a447]", dot: "bg-[#14a447]" },
  scheduled: { bg: "bg-[#e7efff] text-[#0056c3]", dot: "bg-[#0056c3]" },
  expired: { bg: "bg-[#ffe8e8] text-[#e5484d]", dot: "bg-[#e5484d]" },
  paused: { bg: "bg-[#fff0e3] text-[#fd661d]", dot: "bg-[#fd661d]" },
};

export default function CouponsTable({
  loading = false,
  coupons = [],
  filteredCoupons = [],
  selected = [],
  onToggleSelect,
  onToggleSelectAll,
  drawer,
  onViewDrawer,
  onEdit,
  onCopy,
  onDelete,
  onTogglePause,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const totalPages = Math.max(1, Math.ceil(filteredCoupons.length / pageSize));
  const activePage = Math.min(Math.max(1, currentPage), totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [filteredCoupons.length, totalPages, currentPage]);

  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredCoupons.length);
  const displayedCoupons = filteredCoupons.slice(startIndex, endIndex);

  return (
    <>
      {/* Desktop Table View */}
      <div className="w-full overflow-x-auto max-md:hidden">
        <table className="w-full border-collapse border-spacing-0 min-w-[1000px]">
          <thead>
            <tr className="h-11">
              <th className="w-11 h-11 bg-[#f3f3fe] text-[#191b23] text-center text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                <AnimatedCheckbox
                  checked={
                    filteredCoupons.length > 0 &&
                    selected.length === filteredCoupons.length
                  }
                  onChange={onToggleSelectAll}
                />
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Coupon Code
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Coupon Name
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Type
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Discount
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Min. Order
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Usage / Limit
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Validity
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Status
              </th>
              <th className="w-[120px] h-11 bg-[#f3f3fe] text-[#191b23] text-right text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="h-[62px] border-b border-[#ededf8]">
                  <td className="px-4 text-center">
                    <div className="skeleton-shimmer w-4 h-4 mx-auto rounded" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer w-[90px] h-7 rounded-md" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-3.5 w-32 rounded-md" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-5 w-20 rounded-full" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-3.5 w-16 rounded-md" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-3.5 w-16 rounded-md" />
                  </td>
                  <td className="px-4">
                    <div className="flex flex-col gap-1 w-24">
                      <div className="skeleton-shimmer h-3 w-16 rounded-md" />
                      <div className="skeleton-shimmer h-1.5 w-full rounded-full" />
                    </div>
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-3.5 w-28 rounded-md" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-5 w-20 rounded-full" />
                  </td>
                  <td className="px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <div className="skeleton-shimmer w-8 h-8 rounded-lg" />
                      <div className="skeleton-shimmer w-8 h-8 rounded-lg" />
                    </div>
                  </td>
                </tr>
              ))
            ) : displayedCoupons.length === 0 ? (
              <tr>
                <td
                  colSpan={10}
                  className="text-center py-9 px-4 text-[#424753] text-[13px] font-semibold"
                >
                  No coupons found matching the filter criteria.
                </td>
              </tr>
            ) : (
              displayedCoupons.map((coupon) => {
                const percentage = coupon.limit
                  ? Math.min(100, (coupon.used / coupon.limit) * 100)
                  : 100;
                const statusKey = coupon.status.toLowerCase();
                const typeKey = coupon.type.toLowerCase();
                const statusConf = statusClasses[statusKey] || {
                  bg: "bg-[#ededf8] text-[#191b23]",
                  dot: "bg-[#191b23]",
                };

                return (
                  <tr
                    key={coupon.id}
                    className={`h-[62px] transition-colors duration-160 hover:bg-[#fafbfe] ${
                      drawer?.id === coupon.id ? "!bg-[#f0f4ff]" : ""
                    }`}
                  >
                    <td className="text-center px-4 text-[13px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                      <AnimatedCheckbox
                        checked={selected.includes(coupon.id)}
                        onChange={() => onToggleSelect(coupon.id)}
                      />
                    </td>
                    <td className="px-4 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                      <span
                        className={`min-w-[90px] h-7 px-2.5 border border-dashed rounded-md inline-flex items-center justify-center text-[11.5px] font-extrabold tracking-[0.03em] ${
                          codeToneClasses[coupon.codeTone] ||
                          "border-[#0056c3] text-[#0056c3] bg-[#f8fbff]"
                        }`}
                      >
                        {coupon.code}
                      </span>
                    </td>
                    <td className="px-4 text-[13px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                      <strong className="block text-[13px] font-medium text-[#191b23] leading-tight">
                        {coupon.name}
                      </strong>
                    </td>
                    <td className="px-4 border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                      <span
                        className={`inline-flex items-center h-[22px] px-2.5 rounded-full text-[10.5px] font-extrabold ${
                          typeBadgeClasses[typeKey] || "bg-[#ededf8] text-[#191b23]"
                        }`}
                      >
                        {coupon.type}
                      </span>
                    </td>
                    <td className="px-4 text-[13px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                      <strong className="text-[13px] font-medium text-[#191b23]">{coupon.discount}</strong>
                    </td>
                    <td className="px-4 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                      ₹{coupon.minOrder.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                      <div className="min-w-[110px]">
                        <div className="flex items-center justify-between text-[11.5px] font-medium text-[#191b23]">
                          <span>
                            {coupon.used.toLocaleString("en-IN")} /{" "}
                            {coupon.limit
                              ? coupon.limit.toLocaleString("en-IN")
                              : "∞"}
                          </span>
                        </div>
                        <div className="h-[5px] mt-1.25 rounded-full bg-[#edf0f5] overflow-hidden">
                          <span
                            className="block h-full rounded-full bg-[#fd661d]"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                      {coupon.start} – {coupon.end}
                    </td>
                    <td className="px-4 border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 h-[22px] px-2.5 rounded-full text-[11px] font-extrabold whitespace-nowrap leading-none ${statusConf.bg}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusConf.dot}`} />
                        {coupon.status}
                      </span>
                    </td>
                    <td className="px-4 text-[13px] font-medium border-b border-[#ededf8] bg-inherit whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          title="View Details"
                          className={`w-8 h-8 border rounded-lg grid place-items-center text-sm cursor-pointer transition-all duration-180 ${
                            drawer?.id === coupon.id
                              ? "border-[#0056c3] bg-[#f3f3fe] text-[#0056c3]"
                              : "border-[#c2c6d5] bg-white text-[#424753] hover:bg-[#f3f3fe] hover:text-[#0056c3] hover:border-[#0056c3]"
                          }`}
                          onClick={() => onViewDrawer(coupon)}
                        >
                          <FiEye />
                        </button>
                        {coupon.status !== "Expired" && onTogglePause && (
                          <button
                            type="button"
                            title={coupon.status === "Paused" ? "Resume Coupon" : "Pause Coupon"}
                            className="w-8 h-8 border border-[#c2c6d5] rounded-lg bg-white grid place-items-center text-sm text-[#424753] cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:text-[#fd661d] hover:border-[#fd661d]"
                            onClick={() => onTogglePause(coupon)}
                          >
                            {coupon.status === "Paused" ? (
                              <FiPlayCircle className="text-[#16a34a]" />
                            ) : (
                              <FiPauseCircle className="text-[#fd661d]" />
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          title="Edit Coupon"
                          className="w-8 h-8 border border-[#c2c6d5] rounded-lg bg-white grid place-items-center text-sm text-[#424753] cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:text-[#0056c3] hover:border-[#0056c3]"
                          onClick={() => onEdit(coupon)}
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          type="button"
                          title="Copy Code"
                          className="w-8 h-8 border border-[#c2c6d5] rounded-lg bg-white grid place-items-center text-sm text-[#424753] cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:text-[#0056c3] hover:border-[#0056c3]"
                          onClick={() => onCopy(coupon.code)}
                        >
                          <FiCopy />
                        </button>
                        <button
                          type="button"
                          title="Delete Coupon"
                          className="w-8 h-8 border border-[#c2c6d5] rounded-lg bg-white grid place-items-center text-sm text-[#424753] cursor-pointer transition-all duration-180 hover:bg-[#ffe8e9] hover:border-[#e5484d] hover:text-[#e5484d]"
                          onClick={() => onDelete(coupon)}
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

      {/* Mobile Table Cards */}
      {loading ? (
        <div className="flex flex-col gap-3 py-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="p-3.5 bg-white rounded-lg border border-[#dfe4ef]"
            >
              <div className="flex justify-between mb-2">
                <div className="skeleton-shimmer w-28 h-4 rounded" />
                <div className="skeleton-shimmer w-16 h-4 rounded-full" />
              </div>
              <div className="skeleton-shimmer w-3/5 h-3 rounded mb-1.5" />
              <div className="skeleton-shimmer w-2/5 h-3 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <MobileTableCards
          items={displayedCoupons}
          renderItem={(coupon) => {
            const statusKey = coupon.status.toLowerCase();
            const percentage = coupon.limit
              ? Math.min(100, (coupon.used / coupon.limit) * 100)
              : 100;
            const statusConf = statusClasses[statusKey] || {
              bg: "bg-[#ededf8] text-[#191b23]",
              dot: "bg-[#191b23]",
            };

            return (
              <MobileTableCard
                key={coupon.id}
                title={coupon.name}
                subtitle={`Code: ${coupon.code}`}
                badge={
                  <span
                    className={`inline-flex items-center gap-1.5 h-[22px] px-2.5 rounded-full text-[11px] font-extrabold whitespace-nowrap leading-none ${statusConf.bg}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusConf.dot}`} />
                    {coupon.status}
                  </span>
                }
                meta={[
                  { label: "Type", value: coupon.type },
                  { label: "Discount", value: coupon.discount },
                  {
                    label: "Min. Order",
                    value: `₹${coupon.minOrder.toLocaleString("en-IN")}`,
                  },
                  {
                    label: "Usage / Limit",
                    value: `${coupon.used.toLocaleString("en-IN")} / ${
                      coupon.limit ? coupon.limit.toLocaleString("en-IN") : "∞"
                    } (${percentage.toFixed(0)}%)`,
                  },
                  {
                    label: "Validity",
                    value: `${coupon.start} – ${coupon.end}`,
                  },
                ]}
                actions={
                  <div className="grid grid-cols-2 gap-2 w-full">
                    <button
                      type="button"
                      className="mobile-table-card-action-btn"
                      onClick={() => onViewDrawer(coupon)}
                    >
                      <FiEye /> View Details
                    </button>
                    <button
                      type="button"
                      className="mobile-table-card-action-btn"
                      onClick={() => onEdit(coupon)}
                    >
                      <FiEdit2 /> Edit Coupon
                    </button>
                    {coupon.status !== "Expired" && onTogglePause && (
                      <button
                        type="button"
                        className="mobile-table-card-action-btn"
                        onClick={() => onTogglePause(coupon)}
                      >
                        {coupon.status === "Paused" ? <FiPlayCircle /> : <FiPauseCircle />}
                        {coupon.status === "Paused" ? "Resume" : "Pause"}
                      </button>
                    )}
                    <button
                      type="button"
                      className="mobile-table-card-action-btn text-red-600 hover:text-red-700"
                      onClick={() => onDelete(coupon)}
                    >
                      <FiTrash2 /> Delete
                    </button>
                  </div>
                }
              />
            );
          }}
        />
      )}

      {/* Pagination Footer */}
      <div className="px-4 py-3 flex items-center justify-between border-t border-[#ededf8] bg-[#ffffff] text-xs text-[#737785] font-semibold flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <span>
            Showing {filteredCoupons.length === 0 ? 0 : startIndex + 1} to {endIndex} of {filteredCoupons.length} coupons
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

        <AdminPagination
          currentPage={activePage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
    </>
  );
}
