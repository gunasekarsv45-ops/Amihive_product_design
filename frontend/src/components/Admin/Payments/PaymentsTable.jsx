import React, { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import {
  FiEye,
  FiRotateCcw,
  FiRefreshCw,
  FiMoreVertical,
} from "react-icons/fi";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";
import AdminPagination from "../Universal/AdminPagination";
import MobileTableCards, {
  MobileTableCard,
} from "../Universal/MobileTableCards";
import StatusPill from "./StatusPill";
import MethodCell from "./MethodCell";
import GatewayCell from "./GatewayCell";
import RowMenu from "./RowMenu";

export default function PaymentsTable({
  loading = false,
  filtered = [],
  totalCount,
  selectedId,
  selectedRowIds = [],
  setSelectedRowIds,
  onToggleSelectAll,
  onSelectPayment,
  onRefund,
  onRetry,
  rowMenuOpenId,
  setRowMenuOpenId,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const activePage = Math.min(Math.max(1, currentPage), totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [filtered.length, totalPages, currentPage]);

  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filtered.length);
  const displayedPayments = filtered.slice(startIndex, endIndex);
  const displayTotal = totalCount !== undefined ? totalCount : filtered.length;
  return (
    <>
      {/* Desktop Table */}
      <div className="w-full overflow-x-auto max-md:hidden">
        <table className="w-full min-w-[900px] border-collapse border-spacing-0">
          <thead>
            <tr className="h-11">
              <th className="w-12 h-11 bg-[#f3f3fe] text-[#191b23] text-center text-xs font-extrabold border-b border-[#ededf8] pl-[18px] pr-2 whitespace-nowrap align-middle rounded-tl-[10px]">
                <AnimatedCheckbox
                  checked={
                    filtered.length > 0 &&
                    selectedRowIds.length === filtered.length
                  }
                  onChange={onToggleSelectAll}
                />
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">Payment ID</th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">Order ID</th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">Customer</th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">Method</th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">Gateway</th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">Amount</th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">Status</th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-[18px] whitespace-nowrap align-middle">Date & Time</th>
              <th className="w-[130px] h-11 bg-[#f3f3fe] text-[#191b23] text-center text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle rounded-tr-[10px]">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: pageSize || 6 }).map((_, i) => (
                <tr key={i} className="h-[60px] border-b border-[#ededf8]">
                  <td className="w-12 pl-[18px] pr-2 text-center align-middle">
                    <div
                      className="skeleton-shimmer"
                      style={{ width: 16, height: 16, borderRadius: 4 }}
                    />
                  </td>
                  <td className="px-[18px] align-middle">
                    <div
                      className="skeleton-shimmer"
                      style={{ width: 80, height: 16, borderRadius: 4 }}
                    />
                  </td>
                  <td className="px-[18px] align-middle">
                    <div
                      className="skeleton-shimmer"
                      style={{ width: 70, height: 16, borderRadius: 4 }}
                    />
                  </td>
                  <td className="px-[18px] align-middle">
                    <div className="flex items-center gap-2">
                      <div
                        className="skeleton-shimmer"
                        style={{ width: 28, height: 28, borderRadius: "50%" }}
                      />
                      <div
                        className="skeleton-shimmer"
                        style={{ width: 90, height: 14, borderRadius: 4 }}
                      />
                    </div>
                  </td>
                  <td className="px-[18px] align-middle">
                    <div
                      className="skeleton-shimmer"
                      style={{ width: 50, height: 14, borderRadius: 4 }}
                    />
                  </td>
                  <td className="px-[18px] align-middle">
                    <div
                      className="skeleton-shimmer"
                      style={{ width: 70, height: 14, borderRadius: 4 }}
                    />
                  </td>
                  <td className="px-[18px] align-middle">
                    <div
                      className="skeleton-shimmer"
                      style={{ width: 65, height: 16, borderRadius: 4 }}
                    />
                  </td>
                  <td className="px-[18px] align-middle">
                    <div
                      className="skeleton-shimmer"
                      style={{ width: 60, height: 20, borderRadius: 999 }}
                    />
                  </td>
                  <td className="px-[18px] align-middle">
                    <div
                      className="skeleton-shimmer"
                      style={{
                        width: 80,
                        height: 13,
                        borderRadius: 4,
                        marginBottom: 4,
                      }}
                    />
                    <div
                      className="skeleton-shimmer"
                      style={{ width: 50, height: 11, borderRadius: 4 }}
                    />
                  </td>
                  <td className="px-[18px] align-middle text-center">
                    <div
                      className="skeleton-shimmer mx-auto"
                      style={{ width: 45, height: 24, borderRadius: 6 }}
                    />
                  </td>
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={10}
                  className="py-16 text-center text-[#667085] bg-white border-b border-[#ededf8]"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <span className="w-10 h-10 rounded-full bg-[#f3f3fe] text-[#0056c3] grid place-items-center text-lg font-bold">
                      💳
                    </span>
                    <strong className="text-sm font-bold text-[#191b23]">
                      No payments found
                    </strong>
                    <p className="text-xs text-[#667085] m-0 max-w-sm">
                      No payment transactions match the selected filters or search keyword.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              displayedPayments.map((p) => (
                <tr
                  key={p.id}
                  className={`h-[60px] border-b border-[#ededf8] transition-colors duration-180 hover:bg-[#fafbfe] ${selectedId === p.id ? "!bg-[#f0f5ff]" : ""}`}
                >
                  <td
                    className="w-12 pl-[18px] pr-2 text-center align-middle"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <AnimatedCheckbox
                      checked={selectedRowIds.includes(p.id)}
                      onChange={(e) =>
                        setSelectedRowIds((curr) =>
                          e.target.checked
                            ? [...curr, p.id]
                            : curr.filter((id) => id !== p.id)
                        )
                      }
                    />
                  </td>
                  <td className="px-[18px] align-middle text-[13px] font-medium text-[#191b23]">
                    {p.id}
                  </td>
                  <td className="px-[18px] align-middle text-[12.5px] font-medium text-[#191b23]">
                    {p.orderId}
                  </td>
                  <td className="px-[18px] align-middle">
                    <div className="flex items-center gap-2.5">
                      <span className="w-[34px] h-[34px] text-[11px] font-extrabold rounded-full bg-[#004094] text-white grid place-items-center shrink-0">
                        {p.customer
                          .split(" ")
                          .map((x) => x[0])
                          .join("")
                          .slice(0, 2)}
                      </span>
                      <div>
                        <strong className="block text-[13px] text-[#191b23] font-medium">{p.customer}</strong>
                        <small className="block text-[11px] text-[#424753] font-medium mt-[1px]">
                          {p.email ||
                            `${p.customer
                              .toLowerCase()
                              .split(" ")[0]}@email.com`}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td className="px-[18px] align-middle">
                    <MethodCell method={p.method} />
                  </td>
                  <td className="px-[18px] align-middle">
                    <GatewayCell gateway={p.gateway} />
                  </td>
                  <td className="px-[18px] align-middle text-[13px] font-medium text-[#191b23]">
                    ₹{p.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="px-[18px] align-middle">
                    <StatusPill status={p.status} />
                  </td>
                  <td className="px-[18px] align-middle">
                    <div>
                      <strong className="block text-[12.5px] text-[#191b23] font-medium">{p.date}</strong>
                      <small className="block text-[11px] text-[#424753] font-medium mt-[1px]">
                        {p.time}
                      </small>
                    </div>
                  </td>
                  <td className="px-[18px] align-middle">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        className={`w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-[15px] cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] ${
                          selectedId === p.id ? "!bg-[#0056c3] !text-white !border-[#0056c3]" : ""
                        }`}
                        title={
                          selectedId === p.id
                            ? "Hide Details"
                            : "View Details"
                        }
                        onClick={() => onSelectPayment(p)}
                      >
                        <FiEye />
                      </button>
                      {p.status === "Success" && (
                        <button
                          type="button"
                          title="Issue Refund"
                          className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#d32f2f] grid place-items-center text-[15px] cursor-pointer transition-all duration-180 hover:bg-[#ffe2df] hover:border-[#d32f2f] hover:text-[#b12626]"
                          onClick={() => onRefund(p)}
                        >
                          <FiRotateCcw />
                        </button>
                      )}
                      {p.status === "Failed" && (
                        <button
                          type="button"
                          title="Retry Payment"
                          className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#0056c3] grid place-items-center text-[15px] cursor-pointer transition-all duration-180 hover:bg-[#f0f5ff] hover:border-[#0056c3] hover:text-[#004094]"
                          onClick={() => onRetry(p)}
                        >
                          <FiRefreshCw />
                        </button>
                      )}
                      <div className="relative">
                        <button
                          type="button"
                          title="More Actions"
                          className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-[15px] cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                          onClick={() =>
                            setRowMenuOpenId((curr) =>
                              curr === p.id ? null : p.id
                            )
                          }
                        >
                          <FiMoreVertical />
                        </button>
                        <AnimatePresence>
                          {rowMenuOpenId === p.id && (
                            <RowMenu
                              payment={p}
                              onSelect={onSelectPayment}
                              onRefund={onRefund}
                              onRetry={onRetry}
                              onClose={() => setRowMenuOpenId(null)}
                            />
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Table Cards */}
      {loading ? (
        <div className="flex flex-col gap-3 py-3 md:hidden">
          {Array.from({ length: pageSize || 4 }).map((_, idx) => (
            <div
              key={idx}
              className="p-3.5 bg-white rounded-[10px] border border-[#dfe4ef]"
            >
              <div className="flex justify-between mb-2">
                <div
                  className="skeleton-shimmer"
                  style={{ width: 100, height: 16, borderRadius: 4 }}
                />
                <div
                  className="skeleton-shimmer"
                  style={{ width: 60, height: 18, borderRadius: 999 }}
                />
              </div>
              <div
                className="skeleton-shimmer"
                style={{
                  width: "60%",
                  height: 12,
                  borderRadius: 4,
                  marginBottom: 6,
                }}
              />
              <div
                className="skeleton-shimmer"
                style={{ width: "40%", height: 12, borderRadius: 4 }}
              />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-12 text-center text-[#667085] bg-white rounded-xl border border-[#dfe4ef] my-3 md:hidden">
          <div className="flex flex-col items-center justify-center gap-1.5 p-4">
            <span className="w-9 h-9 rounded-full bg-[#f3f3fe] text-[#0056c3] grid place-items-center text-base font-bold">
              💳
            </span>
            <strong className="text-sm font-bold text-[#191b23]">No payments found</strong>
            <p className="text-xs text-[#667085] m-0">No payment transactions recorded.</p>
          </div>
        </div>
      ) : (
        <MobileTableCards
          items={displayedPayments}
          renderItem={(p) => (
            <MobileTableCard
              key={p.id}
              title={p.id}
              subtitle={p.orderId}
              badge={<StatusPill status={p.status} />}
              meta={[
                { label: "Customer", value: p.customer },
                {
                  label: "Amount",
                  value: `₹${p.amount.toLocaleString("en-IN")}`,
                },
                {
                  label: "Method / Gateway",
                  value: `${p.method} (${p.gateway})`,
                },
                { label: "Date & Time", value: `${p.date} · ${p.time}` },
              ]}
              actions={
                <div className="grid grid-cols-2 gap-2 w-full">
                  <button
                    type="button"
                    className="h-9 border border-[#c2c6d5] bg-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#f3f3fe] transition-colors"
                    onClick={() => onSelectPayment(p)}
                  >
                    <FiEye />{" "}
                    {selectedId === p.id ? "Hide Details" : "View Details"}
                  </button>
                  <button
                    type="button"
                    className={`h-9 border border-[#c2c6d5] bg-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#f3f3fe] transition-colors ${
                      p.status === "Success" ? "text-[#d32f2f]" : ""
                    }`}
                    onClick={() =>
                      p.status === "Failed" ? onRetry(p) : onRefund(p)
                    }
                  >
                    {p.status === "Failed" ? (
                      <FiRefreshCw />
                    ) : (
                      <FiRotateCcw />
                    )}{" "}
                    {p.status === "Failed" ? "Retry" : "Refund"}
                  </button>
                </div>
              }
            />
          )}
        />
      )}

      {/* Pagination Footer with "Per page: [ 6 v ]" */}
      <div className="flex items-center justify-between p-3.5 px-4 border-t border-[#ededf8] text-xs font-semibold text-[#191b23] flex-wrap gap-2.5 max-md:p-3 max-sm:flex-col max-sm:gap-3 max-sm:text-center">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[#667085]">
            Showing {filtered.length === 0 ? 0 : startIndex + 1}–{endIndex} of {displayTotal} payments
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
    </>
  );
}
