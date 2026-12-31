import React, { useState, useEffect } from "react";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MobileTableCards, { MobileTableCard } from "../Universal/MobileTableCards";
import MasterDropdown from "../Universal/MasterDropdown";
import AdminPagination from "../Universal/AdminPagination";
import { FiEye, FiChevronRight, FiCheckCircle, FiEdit3 } from "react-icons/fi";

export const returnsTableCss = "";

const statusMap = {
  "requested": "bg-[#e7efff] text-[#2b65c8]",
  "pending-approval": "bg-[#fff0d8] text-[#d66c00]",
  "pending": "bg-[#fff0d8] text-[#d66c00]",
  "approved": "bg-[#def6e5] text-[#138a42]",
  "pickup-scheduled": "bg-[#dfebff] text-[#1764cf]",
  "received": "bg-[#ede8ff] text-[#674ccd]",
  "refunded": "bg-[#def6e5] text-[#138a42]",
  "rejected": "bg-[#ffe2df] text-[#b12626]",
};

const StatusPill = ({ value }) => {
  if (!value || value === "-") return <span style={{ color: "#191B23" }}>-</span>;
  const key = String(value).toLowerCase().replaceAll(" ", "-");
  const colors = statusMap[key] || "bg-[#ededf8] text-[#191b23]";
  return <span className={`inline-flex items-center justify-center h-6 px-3 rounded-full text-[11px] font-extrabold whitespace-nowrap ${colors}`}>{value}</span>;
};

export default function ReturnsTable({
  returns = [],
  selected = [],
  activeReturnId = null,
  onToggle = () => {},
  onViewDetails = () => {},
  onUpdateStatus = () => {},
  showCheckbox = true,
  showActions = true,
  totalCount,
  loading = false,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const totalPages = Math.max(1, Math.ceil(returns.length / pageSize));
  const activePage = Math.min(Math.max(1, currentPage), totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [returns.length, totalPages, currentPage]);

  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, returns.length);
  const displayedReturns = returns.slice(startIndex, endIndex);

  const displayTotal = totalCount !== undefined ? totalCount : returns.length;

  return (
    <section className="bg-white border border-[rgba(194,198,213,0.62)] rounded-xl shadow-[0_4px_12px_rgba(25,27,35,0.05)] overflow-hidden">
      <div className="w-full overflow-x-auto max-[900px]:hidden">
        <table className="w-full border-collapse min-w-[1080px]">
          <thead className="bg-[#f3f3fe]">
            <tr>
              {showCheckbox && <th className="h-[44px] px-3.5 border-b border-[#ededf8] text-left text-[12.5px] font-extrabold text-[#191b23] uppercase tracking-[0.04em] whitespace-nowrap" style={{ width: 42 }}></th>}
              <th className="h-[44px] px-3.5 border-b border-[#ededf8] text-left text-[12.5px] font-extrabold text-[#191b23] uppercase tracking-[0.04em] whitespace-nowrap">Return ID</th>
              <th className="h-[44px] px-3.5 border-b border-[#ededf8] text-left text-[12.5px] font-extrabold text-[#191b23] uppercase tracking-[0.04em] whitespace-nowrap">Order ID</th>
              <th className="h-[44px] px-3.5 border-b border-[#ededf8] text-left text-[12.5px] font-extrabold text-[#191b23] uppercase tracking-[0.04em] whitespace-nowrap">Customer</th>
              <th className="h-[44px] px-3.5 border-b border-[#ededf8] text-left text-[12.5px] font-extrabold text-[#191b23] uppercase tracking-[0.04em] whitespace-nowrap">Product</th>
              <th className="h-[44px] px-3.5 border-b border-[#ededf8] text-left text-[12.5px] font-extrabold text-[#191b23] uppercase tracking-[0.04em] whitespace-nowrap">Reason</th>
              <th className="h-[44px] px-3.5 border-b border-[#ededf8] text-left text-[12.5px] font-extrabold text-[#191b23] uppercase tracking-[0.04em] whitespace-nowrap">Requested On</th>
              <th className="h-[44px] px-3.5 border-b border-[#ededf8] text-left text-[12.5px] font-extrabold text-[#191b23] uppercase tracking-[0.04em] whitespace-nowrap">Return Status</th>
              <th className="h-[44px] px-3.5 border-b border-[#ededf8] text-left text-[12.5px] font-extrabold text-[#191b23] uppercase tracking-[0.04em] whitespace-nowrap">Refund Amount</th>
              <th className="h-[44px] px-3.5 border-b border-[#ededf8] text-left text-[12.5px] font-extrabold text-[#191b23] uppercase tracking-[0.04em] whitespace-nowrap">Refund Status</th>
              {showActions && <th className="h-[44px] px-3.5 border-b border-[#ededf8] text-center text-[12.5px] font-extrabold text-[#191b23] uppercase tracking-[0.04em] whitespace-nowrap w-[130px]">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {displayedReturns.map((r, i) => (
              <tr key={r.id} className={activeReturnId === r.id ? "bg-[#f0f5ff] transition-[background] duration-[0.18s] ease" : "transition-[background] duration-[0.18s] ease"}>
                {showCheckbox && (
                  <td className="h-[62px] px-3.5 border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] align-middle overflow-hidden text-ellipsis whitespace-nowrap">
                    <AnimatedCheckbox
                      checked={selected.includes(r.id)}
                      onChange={() => onToggle(r.id)}
                    />
                  </td>
                )}
                <td className="h-[62px] px-3.5 border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] align-middle overflow-hidden text-ellipsis whitespace-nowrap">
                  <span className="text-[#0056c3] font-extrabold">{r.id}</span>
                </td>
                <td className="h-[62px] px-3.5 border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] align-middle overflow-hidden text-ellipsis whitespace-nowrap">
                  <strong className="block text-[13px] text-[#191b23] font-medium">{r.order}</strong>
                </td>
                <td className="h-[62px] px-3.5 border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] align-middle overflow-hidden text-ellipsis whitespace-nowrap">
                  <div className="flex items-center gap-2.5">
                    <span className="w-[34px] h-[34px] text-[11px] font-extrabold bg-[#004094] text-white rounded-full grid place-items-center shrink-0">
                      {String(r.customer || "Customer")
                        .split(" ")
                        .map((x) => x[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </span>
                    <div>
                      <strong className="block text-[13px] text-[#191b23] font-medium">{r.customer || "Customer"}</strong>
                      <small className="block text-[11px] text-[#191b23] font-medium mt-px">{r.email || "—"}</small>
                    </div>
                  </div>
                </td>
                <td className="h-[62px] px-3.5 border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] align-middle overflow-hidden text-ellipsis whitespace-nowrap">
                  <div className="flex items-center gap-2.5">
                    <div className="w-[36px] h-[36px] rounded-lg bg-[#f3f3fe] text-[#0056c3] font-extrabold text-xs grid place-items-center shrink-0">{String(i + 1).padStart(2, "0")}</div>
                    <div>
                      <strong className="block text-[13px] text-[#191b23] font-medium">{r.product}</strong>
                      <small className="block text-[11px] text-[#737785] mt-px">{r.category} · {r.variant}</small>
                    </div>
                  </div>
                </td>
                <td className="h-[62px] px-3.5 border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] align-middle overflow-hidden text-ellipsis whitespace-nowrap">
                  <strong className="block text-[13px] text-[#191b23] font-medium">{r.reason}</strong>
                </td>
                <td className="h-[62px] px-3.5 border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] align-middle overflow-hidden text-ellipsis whitespace-nowrap">{r.requested}</td>
                <td className="h-[62px] px-3.5 border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] align-middle overflow-hidden text-ellipsis whitespace-nowrap">
                  <StatusPill value={r.status} />
                </td>
                <td className="h-[62px] px-3.5 border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] align-middle overflow-hidden text-ellipsis whitespace-nowrap">
                  <strong className="block text-[13px] text-[#191b23] font-medium">₹{(r.refund || 0).toLocaleString("en-IN")}</strong>
                </td>
                <td className="h-[62px] px-3.5 border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] align-middle overflow-hidden text-ellipsis whitespace-nowrap">
                  <StatusPill value={r.refundStatus} />
                </td>
                {showActions && (
                  <td className="h-[62px] px-3.5 border-b border-[#ededf8] text-[12.5px] font-medium text-[#191b23] align-middle overflow-hidden text-ellipsis whitespace-nowrap text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        title="View details"
                        className={`w-8 h-8 rounded-lg border cursor-pointer grid place-items-center text-sm transition-all duration-[0.18s] ${activeReturnId === r.id ? "bg-[#004094] border-[#004094] text-white" : "border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"}`}
                        onClick={() => onViewDetails(r)}
                      >
                        <FiEye />
                      </button>
                      <button
                        title="Review / Update Status"
                        className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] cursor-pointer grid place-items-center text-sm transition-all duration-[0.18s]"
                        onClick={() => onUpdateStatus(r)}
                      >
                        <FiEdit3 />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
            {loading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="h-[62px] border-b border-[#ededf8]">
                  {showCheckbox && (
                    <td className="px-3.5 text-center">
                      <div className="w-4 h-4 skeleton-shimmer mx-auto rounded" />
                    </td>
                  )}
                  <td className="px-3.5">
                    <div className="h-4 w-20 skeleton-shimmer rounded" />
                  </td>
                  <td className="px-3.5">
                    <div className="h-3.5 w-20 skeleton-shimmer rounded" />
                  </td>
                  <td className="px-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-[34px] h-[34px] skeleton-shimmer rounded-full shrink-0" />
                      <div className="flex flex-col gap-1">
                        <div className="h-3.5 w-28 skeleton-shimmer rounded" />
                        <div className="h-2.5 w-36 skeleton-shimmer rounded" />
                      </div>
                    </div>
                  </td>
                  <td className="px-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-[36px] h-[36px] skeleton-shimmer rounded-lg shrink-0" />
                      <div className="flex flex-col gap-1">
                        <div className="h-3.5 w-32 skeleton-shimmer rounded" />
                        <div className="h-2.5 w-24 skeleton-shimmer rounded" />
                      </div>
                    </div>
                  </td>
                  <td className="px-3.5">
                    <div className="h-3.5 w-24 skeleton-shimmer rounded" />
                  </td>
                  <td className="px-3.5">
                    <div className="h-3.5 w-20 skeleton-shimmer rounded" />
                  </td>
                  <td className="px-3.5">
                    <div className="h-6 w-24 skeleton-shimmer rounded-full" />
                  </td>
                  <td className="px-3.5">
                    <div className="h-4 w-20 skeleton-shimmer rounded" />
                  </td>
                  <td className="px-3.5">
                    <div className="h-6 w-20 skeleton-shimmer rounded-full" />
                  </td>
                  {showActions && (
                    <td className="px-3.5 text-center">
                      <div className="flex items-center justify-center">
                        <div className="w-8 h-8 skeleton-shimmer rounded-lg" />
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : displayedReturns.length === 0 ? (
              <tr>
                <td
                  colSpan={showActions ? 11 : 10}
                  style={{
                    textAlign: "center",
                    padding: "36px 14px",
                    color: "#737785",
                    fontSize: "13px",
                    fontWeight: 600,
                  }}
                >
                  No returns found matching the filter criteria.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {/* Mobile Card-Based Fallback View */}
      <MobileTableCards>
        {displayedReturns.map((r) => (
          <MobileTableCard
            key={r.id}
            title={r.id}
            badge={r.status}
            badgeStatus={r.status}
            meta={[
              { label: "Customer", value: r.customer },
              { label: "Order ID", value: r.order },
              { label: "Product", value: r.product },
              { label: "Reason", value: r.reason },
              { label: "Refund", value: `₹${(r.refund || 0).toLocaleString("en-IN")}` },
            ]}
            actions={
              <div className="flex w-full gap-2">
                <button
                  type="button"
                  className="flex-1 h-[34px] flex items-center justify-center gap-1 rounded-[7px] border border-[#c2c6d5] bg-white text-[11.5px] font-bold text-[#191b23] hover:border-[#0056c3] hover:text-[#0056c3]"
                  onClick={() => onViewDetails(r)}
                >
                  <FiEye /> Details
                </button>
                <button
                  type="button"
                  className="flex-1 h-[34px] flex items-center justify-center gap-1 rounded-[7px] border border-[#0056c3] bg-[#0056c3] text-[11.5px] font-bold text-white hover:bg-[#004094]"
                  onClick={() => onUpdateStatus(r)}
                >
                  <FiEdit3 /> Update Status
                </button>
              </div>
            }
          />
        ))}
        {loading ? (
          Array.from({ length: 4 }).map((_, idx) => (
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
          ))
        ) : displayedReturns.length === 0 ? (
          <div className="py-8 px-4 text-center text-[#424753] text-[13px] font-semibold">
            No returns found matching the filter criteria.
          </div>
        ) : null}
      </MobileTableCards>

      <div className="flex items-center justify-between p-[14px_16px] border-t border-[#ededf8] bg-white flex-wrap gap-2.5">
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <span className="text-xs font-semibold text-[#737785]">
            Showing {returns.length === 0 ? 0 : startIndex + 1}–{endIndex} of {displayTotal} returns
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", color: "#737785" }}>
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
    </section>
  );
}
