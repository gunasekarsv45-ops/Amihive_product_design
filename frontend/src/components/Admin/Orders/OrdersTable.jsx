import React, { useState, useEffect } from "react";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";
import AdminPagination from "../Universal/AdminPagination";
import { FiEye, FiRefreshCw, FiChevronRight, FiCreditCard } from "react-icons/fi";
import MobileTableCards, { MobileTableCard } from "../Universal/MobileTableCards";
import { getOrderStatusBadgeClass } from "./OrdersShared";

export const ordersTableCss = "";

export default function OrdersTable({
  orders = [],
  selected = [],
  activeOrderId = null,
  onToggle = () => {},
  onViewDetails = () => {},
  onUpdateStatus = () => {},
  onUpdatePayment = () => {},
  totalCount,
  loading = false,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const totalPages = Math.max(1, Math.ceil(orders.length / pageSize));
  const activePage = Math.min(Math.max(1, currentPage), totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [orders.length, totalPages, currentPage]);

  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, orders.length);
  const displayedOrders = orders.slice(startIndex, endIndex);

  const displayTotal = totalCount !== undefined ? totalCount : orders.length;

  return (
    <div className="bg-white border border-[#c2c6d5]/62 rounded-xl shadow-[0_4px_12px_rgba(25,27,35,0.05)] overflow-hidden">
      {/* Desktop & Tablet Table View */}
      <div className="w-full overflow-x-auto max-md:hidden">
        <table className="w-full border-collapse border-spacing-0 min-w-[840px]">
          <thead>
            <tr className="h-11">
              <th className="w-11 h-11 bg-[#f3f3fe] text-[#191b23] text-center text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                <span className="text-[11px]">#</span>
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Order
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Date
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Customer
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Items
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Total
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Payment
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Status
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Shipping
              </th>
              <th className="w-[90px] h-11 bg-[#f3f3fe] text-[#191b23] text-right text-xs font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-4 whitespace-nowrap">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {displayedOrders.map((o) => {
              const isSelected = selected.includes(o.id);
              const isActive = activeOrderId === o.id;

              return (
                <tr
                  key={o.id}
                  className={`h-[62px] transition-colors duration-160 hover:bg-[#fafbfe] ${
                    isSelected || isActive ? "!bg-[#f0f4ff]" : ""
                  }`}
                >
                  <td
                    className="text-center px-4 text-[13px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <AnimatedCheckbox
                      checked={isSelected}
                      onChange={() => onToggle(o.id)}
                    />
                  </td>
                  <td className="px-4 text-[13px] border-b border-[#ededf8] bg-inherit">
                    <span
                      className="font-extrabold text-[#0056c3] cursor-pointer hover:underline text-[13px]"
                      onClick={() => onViewDetails(o)}
                    >
                      {o.id}
                    </span>
                  </td>
                  <td className="px-4 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                    {o.date}
                  </td>
                  <td className="px-4 border-b border-[#ededf8] bg-inherit">
                    <div className="flex items-center gap-2.5">
                      <span className="w-[34px] h-[34px] text-[11px] font-extrabold rounded-full bg-[#004094] text-white grid place-items-center shrink-0">
                        {String(o.customer || "")
                          .split(" ")
                          .map((x) => x[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </span>
                      <div>
                        <strong className="block text-[13px] font-medium text-[#191b23] leading-tight">
                          {o.customer}
                        </strong>
                        <small className="block text-[11px] font-medium text-[#191b23] mt-0.5 leading-tight">
                          {o.email}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                    {o.items}
                  </td>
                  <td className="px-4 text-[13px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                    {o.total}
                  </td>
                  <td className="px-4 border-b border-[#ededf8] bg-inherit">
                    <button
                      type="button"
                      onClick={() => onUpdatePayment(o)}
                      className={`inline-flex items-center gap-1.5 px-3 h-6 rounded-full text-[11px] font-extrabold whitespace-nowrap leading-none border-0 cursor-pointer transition-all duration-150 hover:opacity-85 hover:shadow-sm ${getOrderStatusBadgeClass(
                        o.payment
                      )}`}
                      title={`Payment: ${o.payment}. Click to update payment status.`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
                      {o.payment}
                    </button>
                  </td>
                  <td className="px-4 border-b border-[#ededf8] bg-inherit">
                    <span
                      className={`inline-flex items-center justify-center px-3 h-6 rounded-full text-[11px] font-extrabold whitespace-nowrap leading-none ${getOrderStatusBadgeClass(
                        o.status
                      )}`}
                    >
                      {o.status}
                    </span>
                  </td>
                  <td className="px-4 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] bg-inherit">
                    {o.shipping}
                  </td>
                  <td className="px-4 text-[13px] font-medium border-b border-[#ededf8] bg-inherit">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        className="w-8 h-8 border border-[#c2c6d5] rounded-lg bg-white grid place-items-center text-sm text-[#424753] cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:text-[#0056c3] hover:border-[#0056c3]"
                        title="View Order Details"
                        onClick={() => onViewDetails(o)}
                      >
                        <FiEye />
                      </button>
                      <button
                        type="button"
                        className={`w-8 h-8 border rounded-lg grid place-items-center text-sm cursor-pointer transition-all duration-180 ${
                          o.payment === "Paid"
                            ? "border-[#a3e2b5] bg-[#e6f6ec] text-[#0b6b1d] hover:bg-[#d1f2dc]"
                            : "border-[#c2c6d5] bg-white text-[#424753] hover:bg-[#e6f6ec] hover:text-[#0b6b1d] hover:border-[#0b6b1d]"
                        }`}
                        title={o.payment === "Paid" ? "Payment status: Paid (Click to edit)" : "Update Payment Status / Mark Paid"}
                        onClick={() => onUpdatePayment(o)}
                      >
                        <FiCreditCard />
                      </button>
                      <button
                        type="button"
                        className="w-8 h-8 border border-[#c2c6d5] rounded-lg bg-white grid place-items-center text-sm text-[#424753] cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:text-[#0056c3] hover:border-[#0056c3]"
                        title="Update Status"
                        onClick={() => onUpdateStatus(o)}
                      >
                        <FiRefreshCw />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {loading ? (
              [1, 2, 3, 4, 5, 6].map((i) => (
                <tr key={i} className="h-[62px] border-b border-[#ededf8]">
                  <td className="px-4 text-center">
                    <div className="skeleton-shimmer w-4 h-4 mx-auto rounded-sm" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-4 w-20 rounded-md" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-3.5 w-24 rounded-md" />
                  </td>
                  <td className="px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="skeleton-shimmer w-[34px] h-[34px] shrink-0 rounded-full" />
                      <div className="flex flex-col gap-1">
                        <div className="skeleton-shimmer h-3.5 w-28 rounded-md" />
                        <div className="skeleton-shimmer h-2.5 w-36 rounded-md" />
                      </div>
                    </div>
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-3.5 w-16 rounded-md" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-4 w-20 rounded-md" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-6 w-18 rounded-full" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-6 w-20 rounded-full" />
                  </td>
                  <td className="px-4">
                    <div className="skeleton-shimmer h-3.5 w-18 rounded-md" />
                  </td>
                  <td className="px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="skeleton-shimmer w-8 h-8 rounded-lg" />
                      <div className="skeleton-shimmer w-8 h-8 rounded-lg" />
                    </div>
                  </td>
                </tr>
              ))
            ) : displayedOrders.length === 0 ? (
              <tr>
                <td
                  colSpan={10}
                  className="text-center py-9 px-4 text-[#424753] text-[13px] font-semibold"
                >
                  No orders found matching the filter criteria.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {/* Mobile Card-Based Fallback View */}
      <MobileTableCards>
        {displayedOrders.map((o) => {
          const isSelected = selected.includes(o.id);
          const isActive = activeOrderId === o.id;

          return (
            <MobileTableCard
              key={o.id}
              isSelected={isSelected}
              isActive={isActive}
              onToggle={() => onToggle(o.id)}
              onClick={() => onViewDetails(o)}
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <span className="text-[13.5px] font-extrabold text-[#004094]">
                    {o.id}
                  </span>
                  <span className="block text-sm font-normal text-[#191b23] mt-0.5">
                    {o.customer}
                  </span>
                  <small className="text-[11.5px] text-[#191b23] font-normal">
                    {o.email}
                  </small>
                </div>
                <div className="text-right">
                  <span className="text-sm font-normal text-[#191b23]">
                    {o.total}
                  </span>
                  <div className="flex gap-1.5 mt-1 justify-end flex-wrap">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdatePayment(o);
                      }}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-extrabold leading-none border-0 cursor-pointer ${getOrderStatusBadgeClass(
                        o.payment
                      )}`}
                      title={`Payment: ${o.payment}. Click to update.`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
                      {o.payment}
                    </button>
                    <span
                      className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10.5px] font-extrabold leading-none whitespace-nowrap ${getOrderStatusBadgeClass(
                        o.status
                      )}`}
                    >
                      {o.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-dashed border-[#ededf8] text-[11.5px] text-[#424753]">
                <span>
                  {o.items} · {o.shipping}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    className={`w-7 h-7 border rounded-lg grid place-items-center text-xs cursor-pointer transition-colors ${
                      o.payment === "Paid"
                        ? "border-[#a3e2b5] bg-[#e6f6ec] text-[#0b6b1d]"
                        : "border-[#c2c6d5] bg-white text-[#424753] hover:bg-[#e6f6ec] hover:text-[#0b6b1d] hover:border-[#0b6b1d]"
                    }`}
                    title={o.payment === "Paid" ? "Payment status: Paid (Click to edit)" : "Update Payment Status / Mark Paid"}
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdatePayment(o);
                    }}
                  >
                    <FiCreditCard />
                  </button>
                  <button
                    type="button"
                    className="w-7 h-7 border border-[#c2c6d5] rounded-lg bg-white grid place-items-center text-xs text-[#424753] cursor-pointer hover:bg-[#f3f3fe] hover:text-[#0056c3] hover:border-[#0056c3] transition-colors"
                    title="Update Status"
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateStatus(o);
                    }}
                  >
                    <FiRefreshCw />
                  </button>
                  <button
                    type="button"
                    className="w-7 h-7 border border-[#c2c6d5] rounded-lg bg-white grid place-items-center text-xs text-[#424753] cursor-pointer hover:bg-[#f3f3fe] hover:text-[#0056c3] hover:border-[#0056c3] transition-colors"
                    title="View Details"
                    onClick={(e) => {
                      e.stopPropagation();
                      onViewDetails(o);
                    }}
                  >
                    <FiChevronRight />
                  </button>
                </div>
              </div>
            </MobileTableCard>
          );
        })}
        {loading ? (
          [1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="p-4 bg-white rounded-xl border border-[#ededf8] mb-3 flex flex-col gap-2.5 shadow-[0_2px_8px_rgba(25,27,35,0.04)]"
            >
              <div className="flex justify-between items-center">
                <div className="skeleton-shimmer h-4 w-24 rounded-md" />
                <div className="skeleton-shimmer h-5 w-20 rounded-full" />
              </div>
              <div className="skeleton-shimmer h-3.5 w-36 rounded-md" />
              <div className="skeleton-shimmer h-3 w-28 rounded-md" />
              <div className="skeleton-shimmer h-8 w-full rounded-lg mt-1" />
            </div>
          ))
        ) : displayedOrders.length === 0 ? (
          <div className="py-8 px-4 text-center text-[#424753] text-[13px] font-semibold">
            No orders found matching the filter criteria.
          </div>
        ) : null}
      </MobileTableCards>

      {/* Pagination Footer */}
      <div className="px-4 py-3 flex items-center justify-between border-t border-[#ededf8] bg-[#ffffff] text-xs text-[#737785] font-semibold flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <span>
            Showing {orders.length === 0 ? 0 : startIndex + 1}–{endIndex} of {displayTotal} orders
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

        {/* Pagination Buttons matching image: < [1] [2] [3] > */}
        <AdminPagination
          currentPage={activePage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}
