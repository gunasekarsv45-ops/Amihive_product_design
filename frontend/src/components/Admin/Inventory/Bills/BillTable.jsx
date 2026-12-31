import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  FiEye,
  FiDollarSign,
  FiMoreVertical,
  FiCheckCircle,
  FiClock,
} from "react-icons/fi";
import AnimatedCheckbox from "../../Universal/AnimatedCheckbox";
import MasterDropdown from "../../Universal/MasterDropdown";
import AdminPagination from "../../Universal/AdminPagination";
import MobileTableCards, { MobileTableCard } from "../../Universal/MobileTableCards";
import { formatBillDate } from "../../../../services/Admin/adminBillService";

const isPaidStatus = (status) => String(status || "").toUpperCase() === "PAID";

// UNPAID is shown as "Pending", PAID is shown as "Completed"
const PaymentStatusPill = ({ status, dueDate }) => {
  const isPaid = isPaidStatus(status);
  const isOverdue =
    !isPaid && dueDate && new Date(dueDate).getTime() < new Date().getTime();

  if (isPaid) {
    return (
      <span className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[11px] font-extrabold whitespace-nowrap bg-[#ddf7e4] text-[#159a43]">
        <i className="w-1.5 h-1.5 rounded-full bg-current" />
        COMPLETED
      </span>
    );
  }

  if (isOverdue) {
    return (
      <span className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[11px] font-extrabold whitespace-nowrap bg-[#ffe2df] text-[#b12626]">
        <i className="w-1.5 h-1.5 rounded-full bg-current" />
        OVERDUE
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[11px] font-extrabold whitespace-nowrap bg-[#fff0d8] text-[#d66c00]">
      <i className="w-1.5 h-1.5 rounded-full bg-current" />
      PENDING
    </span>
  );
};

// 3-dots row menu (rendered in a portal so the scrolling table never clips it)
function BillRowMenu({ bill, onViewInvoice, onChangeStatus }) {
  const [pos, setPos] = useState(null);
  const btnRef = useRef(null);
  const isPaid = isPaidStatus(bill.paymentStatus);
  const MENU_WIDTH = 210;
  const MENU_HEIGHT = 112;

  const close = () => setPos(null);

  useEffect(() => {
    if (!pos) return undefined;
    const onScroll = () => setPos(null);
    const onKey = (e) => e.key === "Escape" && setPos(null);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, [pos]);

  const toggle = () => {
    if (pos) {
      close();
      return;
    }
    const rect = btnRef.current.getBoundingClientRect();
    const openUp = rect.bottom + MENU_HEIGHT + 8 > window.innerHeight;
    setPos({
      top: openUp ? rect.top - MENU_HEIGHT - 4 : rect.bottom + 4,
      left: Math.max(8, rect.right - MENU_WIDTH),
    });
  };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-sm cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
        onClick={toggle}
        title="More actions"
      >
        <FiMoreVertical />
      </button>

      {pos &&
        createPortal(
          <>
            <div className="fixed inset-0 z-[199]" onClick={close} />
            <div
              className="fixed z-[200] bg-white rounded-xl border border-[#c2c6d5] shadow-[0_12px_28px_rgba(25,27,35,0.18)] p-1.5"
              style={{ top: pos.top, left: pos.left, width: MENU_WIDTH }}
            >
              <button
                type="button"
                className="w-full h-[34px] px-2.5 rounded-lg border-0 bg-transparent text-left text-xs font-bold text-[#191b23] hover:bg-[#f3f3fe] cursor-pointer flex items-center gap-2"
                onClick={() => {
                  close();
                  onViewInvoice(bill);
                }}
              >
                <FiEye size={14} /> View Invoice
              </button>

              <div className="h-px bg-[#ededf8] my-1" />

              {isPaid ? (
                <button
                  type="button"
                  className="w-full h-[34px] px-2.5 rounded-lg border-0 bg-transparent text-left text-xs font-bold text-[#d66c00] hover:bg-[#fff0d8] cursor-pointer flex items-center gap-2"
                  onClick={() => {
                    close();
                    onChangeStatus(bill, "UNPAID");
                  }}
                >
                  <FiClock size={14} /> Mark as Pending
                </button>
              ) : (
                <button
                  type="button"
                  className="w-full h-[34px] px-2.5 rounded-lg border-0 bg-transparent text-left text-xs font-bold text-[#159a43] hover:bg-[#ddf7e4] cursor-pointer flex items-center gap-2"
                  onClick={() => {
                    close();
                    onChangeStatus(bill, "PAID");
                  }}
                >
                  <FiCheckCircle size={14} /> Mark as Completed
                </button>
              )}
            </div>
          </>,
          document.body
        )}
    </>
  );
}

export default function BillTable({
  bills = [],
  loading = false,
  selected = [],
  allSelected = false,
  onToggleSelectAll,
  onToggle = () => {},
  onViewInvoice,
  onChangeStatus = () => {},
  totalCount,
}) {
  const [pageSize, setPageSize] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);

  const displayTotal = totalCount !== undefined ? totalCount : bills.length;
  const totalPages = Math.max(1, Math.ceil(bills.length / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, bills.length);
  const paginatedBills = bills.slice(startIndex, endIndex);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [bills.length, totalPages, currentPage]);

  return (
    <div>
      <div className="w-full overflow-x-auto max-[980px]:hidden">
        <table className="w-full border-collapse border-spacing-0 min-w-[1040px]">
          <thead className="bg-[#f3f3fe]">
            <tr className="h-11">
              <th className="w-10 h-11 bg-[#f3f3fe] text-[#191b23] text-center border-b border-[#ededf8] rounded-tl-[10px] px-3.5 align-middle">
                <AnimatedCheckbox
                  checked={
                    allSelected ||
                    (paginatedBills.length > 0 &&
                      paginatedBills.every((x) => selected.includes(x.id)))
                  }
                  onChange={(e) => {
                    if (onToggleSelectAll) {
                      onToggleSelectAll(e.target.checked);
                    }
                  }}
                />
              </th>
              <th className="w-14 h-11 bg-[#f3f3fe] text-[#191b23] text-center text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                S.No
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Bill Number
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                PO Reference
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Vendor
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Bill Date
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Due Date
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Total Amount
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Payment Status
              </th>
              <th className="w-[130px] h-11 bg-[#f3f3fe] text-[#191b23] text-center text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap rounded-tr-[10px] align-middle">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 4 }).map((_, idx) => (
                <tr key={idx} className="h-[62px] border-b border-[#ededf8]">
                  <td className="px-3.5 text-center">
                    <div className="w-4 h-4 skeleton-shimmer mx-auto rounded" />
                  </td>
                  <td className="px-3.5 text-center">
                    <div className="h-4 w-6 skeleton-shimmer mx-auto rounded" />
                  </td>
                  <td className="px-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-[38px] h-[38px] skeleton-shimmer rounded-lg shrink-0" />
                      <div className="h-3.5 skeleton-shimmer rounded w-24" />
                    </div>
                  </td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-20" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-28" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-20" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-20" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-20" /></td>
                  <td className="px-3.5"><div className="h-5 skeleton-shimmer rounded-full w-20" /></td>
                  <td className="px-3.5 text-center">
                    <div className="w-20 h-8 skeleton-shimmer rounded-lg mx-auto" />
                  </td>
                </tr>
              ))
            ) : paginatedBills.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-xs font-semibold text-[#667085]">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <FiDollarSign size={28} className="text-[#a0aec0]" />
                    <span>No bills found. Bills are automatically generated when goods are received on Purchase Orders.</span>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedBills.map((bill, index) => {
                const sNo = String(startIndex + index + 1).padStart(2, "0");
                const billNumber = bill.billNumber || `BILL-${String(bill.id).padStart(4, "0")}`;
                const poRef =
                  bill.poNumber || (bill.purchaseOrderId ? `PO-${bill.purchaseOrderId}` : "PO-DIRECT");
                const vendorName =
                  bill.vendorName || bill.vendor?.name || `Vendor #${bill.vendorId}`;

                return (
                  <tr
                    key={bill.id}
                    className="h-[62px] border-b border-[#ededf8] transition-colors duration-180 hover:bg-[#fafbfe]"
                  >
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] text-center align-middle bg-inherit">
                      <AnimatedCheckbox
                        checked={selected.includes(bill.id)}
                        onChange={() => onToggle(bill.id)}
                      />
                    </td>
                    <td className="w-14 px-3.5 text-center text-[12.5px] font-semibold text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      {sNo}
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <div className="flex items-center gap-2.5">
                        <div className="w-[38px] h-[38px] rounded-lg bg-[#f3f3fe] text-[#0056c3] grid place-items-center shrink-0 border border-[#c2c6d5]">
                          <FiDollarSign size={18} />
                        </div>
                        <span className="font-mono font-extrabold text-[#0056c3] text-xs">
                          {billNumber}
                        </span>
                      </div>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <span className="font-mono font-bold text-[#424753] text-xs">{poRef}</span>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <strong className="text-[13px] font-semibold text-[#191b23]">{vendorName}</strong>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <span className="text-xs font-medium text-[#424753]">
                        {formatBillDate(bill.billDate || bill.createdAt)}
                      </span>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <span className="text-xs font-semibold text-[#11131b]">
                        {formatBillDate(bill.dueDate)}
                      </span>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <strong className="text-[13px] font-extrabold text-[#0056c3]">
                        ₹{Number(bill.totalAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </strong>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <PaymentStatusPill
                        status={bill.paymentStatus}
                        dueDate={bill.dueDate}
                      />
                    </td>
                    <td className="w-[130px] px-3.5 text-center border-b border-[#ededf8] align-middle bg-inherit">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-sm cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                          onClick={() => onViewInvoice(bill)}
                          title="View Invoice"
                        >
                          <FiEye />
                        </button>
                        <BillRowMenu
                          bill={bill}
                          onViewInvoice={onViewInvoice}
                          onChangeStatus={onChangeStatus}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card Layout */}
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
          items={paginatedBills}
          renderItem={(bill, i) => (
            <MobileTableCard
              key={bill.id}
              avatar={
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="grid place-items-center cursor-pointer"
                >
                  <AnimatedCheckbox
                    checked={selected.includes(bill.id)}
                    onChange={() => onToggle(bill.id)}
                  />
                </div>
              }
              title={bill.billNumber || `BILL-${bill.id}`}
              badge={isPaidStatus(bill.paymentStatus) ? "COMPLETED" : "PENDING"}
              badgeStatus={isPaidStatus(bill.paymentStatus) ? "PAID" : "UNPAID"}
              meta={[
                { label: "S.No", value: `#${String(startIndex + i + 1).padStart(2, "0")}` },
                { label: "PO Ref", value: bill.poNumber || (bill.purchaseOrderId ? `PO-${bill.purchaseOrderId}` : "DIRECT") },
                { label: "Vendor", value: bill.vendorName || bill.vendor?.name || `Vendor #${bill.vendorId}` },
                { label: "Date", value: formatBillDate(bill.billDate || bill.createdAt) },
                { label: "Due Date", value: formatBillDate(bill.dueDate) },
                { label: "Amount", value: `₹${Number(bill.totalAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}` },
              ]}
              actionLabel="View Bill Invoice"
              onAction={() => onViewInvoice(bill)}
            />
          )}
        />
      )}

      {/* Pagination Footer */}
      <div className="flex items-center justify-between p-3.5 border-t border-[#ededf8] text-[12.5px] font-semibold text-[#191b23] flex-wrap gap-2.5 max-md:p-3 max-sm:flex-col max-sm:gap-3 max-sm:text-center">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[#667085]">
            Showing {bills.length === 0 ? 0 : startIndex + 1}–{endIndex} of {displayTotal} bills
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
    </div>
  );
}