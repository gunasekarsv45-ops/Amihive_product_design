import React, { useState, useEffect } from "react";
import { FiEye, FiMail, FiTruck, FiSend, FiFileText } from "react-icons/fi";
import AnimatedCheckbox from "../../Universal/AnimatedCheckbox";
import MasterDropdown from "../../Universal/MasterDropdown";
import AdminPagination from "../../Universal/AdminPagination";
import MobileTableCards, { MobileTableCard } from "../../Universal/MobileTableCards";
import { formatPODate } from "../../../../services/Admin/adminPurchaseOrderService";

const POStatusPill = ({ status }) => {
  const s = String(status || "DRAFT").toUpperCase();
  let color = "bg-[#edf0f5] text-[#667085]";
  if (s === "RECEIVED") color = "bg-[#ddf7e4] text-[#159a43]";
  else if (s === "PARTIALLY_RECEIVED") color = "bg-[#fff0d8] text-[#d66c00]";
  else if (s === "SENT") color = "bg-[#e4efff] text-[#1670e8]";
  else if (s === "CANCELLED") color = "bg-[#ffe2df] text-[#b12626]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[11px] font-extrabold whitespace-nowrap ${color}`}
    >
      <i className="w-1.5 h-1.5 rounded-full bg-current" />
      {s.replace("_", " ")}
    </span>
  );
};

export default function POTable({
  purchaseOrders = [],
  loading = false,
  selected = [],
  allSelected = false,
  onToggleSelectAll,
  onToggle = () => {},
  onViewDetails,
  onSendMail,
  onReceive,
  totalCount,
}) {
  const [pageSize, setPageSize] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);

  const displayTotal = totalCount !== undefined ? totalCount : purchaseOrders.length;
  const totalPages = Math.max(1, Math.ceil(purchaseOrders.length / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, purchaseOrders.length);
  const paginatedPOs = purchaseOrders.slice(startIndex, endIndex);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [purchaseOrders.length, totalPages, currentPage]);

  return (
    <div>
      <div className="w-full overflow-x-auto max-[980px]:hidden">
        <table className="w-full border-collapse border-spacing-0 min-w-[1100px]">
          <thead className="bg-[#f3f3fe]">
            <tr className="h-11">
              <th className="w-10 h-11 bg-[#f3f3fe] text-[#191b23] text-center border-b border-[#ededf8] rounded-tl-[10px] px-3.5 align-middle">
                <AnimatedCheckbox
                  checked={
                    allSelected ||
                    (paginatedPOs.length > 0 &&
                      paginatedPOs.every((x) => selected.includes(x.id)))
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
                PO Number
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Vendor
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Order Date
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Delivery Units
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Total Amount
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Mail Status
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap align-middle">
                Status
              </th>
              <th className="w-[170px] h-11 bg-[#f3f3fe] text-[#191b23] text-center text-[13px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap rounded-tr-[10px] align-middle">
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
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-28" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-20" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-24" /></td>
                  <td className="px-3.5"><div className="h-3.5 skeleton-shimmer rounded w-20" /></td>
                  <td className="px-3.5"><div className="h-5 skeleton-shimmer rounded w-16" /></td>
                  <td className="px-3.5"><div className="h-5 skeleton-shimmer rounded-full w-24" /></td>
                  <td className="px-3.5 text-center">
                    <div className="w-24 h-8 skeleton-shimmer rounded-lg mx-auto" />
                  </td>
                </tr>
              ))
            ) : paginatedPOs.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-xs font-semibold text-[#667085]">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <FiFileText size={28} className="text-[#a0aec0]" />
                    <span>No purchase orders found. Click "+ Create Purchase Order" to start procurement.</span>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedPOs.map((po, index) => {
                const sNo = String(startIndex + index + 1).padStart(2, "0");
                const poNumber = po.poNumber || `PO-${String(po.id).padStart(4, "0")}`;
                const vendorName = po.vendorName || po.vendor?.name || `Vendor #${po.vendorId}`;

                const items = po.items || [];
                const totalOrdered = items.reduce(
                  (sum, i) => sum + (Number(i.orderedQty) || 0),
                  0
                );
                const totalReceived = items.reduce(
                  (sum, i) => sum + (Number(i.receivedQty) || 0),
                  0
                );
                const totalPending = items.reduce(
                  (sum, i) =>
                    sum +
                    (i.pendingQty != null
                      ? Number(i.pendingQty)
                      : Number(i.orderedQty || 0) - Number(i.receivedQty || 0)),
                  0
                );

                const canReceive = po.status !== "CANCELLED" && (totalPending > 0 || totalOrdered === 0);

                return (
                  <tr
                    key={po.id}
                    className="h-[62px] border-b border-[#ededf8] transition-colors duration-180 hover:bg-[#fafbfe]"
                  >
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] text-center align-middle bg-inherit">
                      <AnimatedCheckbox
                        checked={selected.includes(po.id)}
                        onChange={() => onToggle(po.id)}
                      />
                    </td>
                    <td className="w-14 px-3.5 text-center text-[12.5px] font-semibold text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      {sNo}
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <div className="flex items-center gap-2.5">
                        <div className="w-[38px] h-[38px] rounded-lg bg-[#f3f3fe] text-[#0056c3] grid place-items-center shrink-0 border border-[#c2c6d5]">
                          <FiFileText size={18} />
                        </div>
                        <span className="font-mono font-extrabold text-[#0056c3] text-xs">
                          {poNumber}
                        </span>
                      </div>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <strong className="text-[13px] font-semibold text-[#191b23]">{vendorName}</strong>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <span className="text-xs font-medium text-[#424753]">
                        {formatPODate(po.orderDate || po.createdAt)}
                      </span>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <div className="flex flex-col">
                        <span className="font-bold text-[#11131b]">
                          {totalReceived} / {totalOrdered || "—"} units
                        </span>
                        {totalPending > 0 && (
                          <span className="text-[10.5px] font-semibold text-[#d66c00]">
                            {totalPending} pending
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <strong className="text-[13px] font-extrabold text-[#11131b]">
                        ₹{Number(po.totalAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </strong>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-bold ${
                          po.mailSent
                            ? "bg-[#ddf7e4] text-[#159a43]"
                            : "bg-[#edf0f5] text-[#64748b]"
                        }`}
                        title={po.mailSent ? `Mailed at ${po.mailSentAt || ""}` : "Not mailed yet"}
                      >
                        <FiMail size={11} /> {po.mailSent ? "Sent" : "Not Sent"}
                      </span>
                    </td>
                    <td className="px-3.5 text-[12.5px] font-medium text-[#191b23] border-b border-[#ededf8] align-middle bg-inherit">
                      <POStatusPill status={po.status} />
                    </td>
                    <td className="w-[170px] px-3.5 text-center border-b border-[#ededf8] align-middle bg-inherit">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-sm cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                          onClick={() => onSendMail(po.id)}
                          title="Send PO Email to Vendor"
                        >
                          <FiSend />
                        </button>

                        {canReceive && (
                          <button
                            type="button"
                            className="h-[34px] px-2.5 rounded-lg border border-[#159a43] bg-[#ddf7e4] text-[#159a43] hover:bg-[#c9f1d3] flex items-center gap-1 text-[11px] font-extrabold cursor-pointer transition-colors"
                            onClick={() => onReceive(po)}
                            title="Receive Inbound Goods"
                          >
                            <FiTruck size={13} /> Receive
                          </button>
                        )}

                        <button
                          type="button"
                          className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center text-sm cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                          onClick={() => onViewDetails(po)}
                          title="View Details"
                        >
                          <FiEye />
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
          items={paginatedPOs}
          renderItem={(po, i) => (
            <MobileTableCard
              key={po.id}
              avatar={
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="grid place-items-center cursor-pointer"
                >
                  <AnimatedCheckbox
                    checked={selected.includes(po.id)}
                    onChange={() => onToggle(po.id)}
                  />
                </div>
              }
              title={po.poNumber || `PO-${po.id}`}
              badge={po.status}
              badgeStatus={po.status}
              meta={[
                { label: "S.No", value: `#${String(startIndex + i + 1).padStart(2, "0")}` },
                { label: "Vendor", value: po.vendorName || po.vendor?.name || `Vendor #${po.vendorId}` },
                { label: "Date", value: formatPODate(po.orderDate || po.createdAt) },
                { label: "Amount", value: `₹${Number(po.totalAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}` },
                { label: "Mail Status", value: po.mailSent ? "Sent" : "Not Sent" },
              ]}
              actionLabel="View PO Details"
              onAction={() => onViewDetails(po)}
            />
          )}
        />
      )}

      {/* Pagination Footer */}
      <div className="flex items-center justify-between p-3.5 border-t border-[#ededf8] text-[12.5px] font-semibold text-[#191b23] flex-wrap gap-2.5 max-md:p-3 max-sm:flex-col max-sm:gap-3 max-sm:text-center">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[#667085]">
            Showing {purchaseOrders.length === 0 ? 0 : startIndex + 1}–{endIndex} of {displayTotal} purchase orders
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
