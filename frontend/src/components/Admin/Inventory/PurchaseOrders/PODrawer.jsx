import React from "react";
import { motion } from "framer-motion";
import {
  FiX,
  FiMail,
  FiTruck,
  FiSend,
} from "react-icons/fi";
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

const inr = (n) =>
  Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 });

export default function PODrawer({
  po,
  onClose,
  onSendMail,
  onReceive,
}) {
  if (!po) return null;

  const items = po.items || [];
  const totalOrdered = items.reduce((sum, i) => sum + (Number(i.orderedQty) || 0), 0);
  const totalReceived = items.reduce((sum, i) => sum + (Number(i.receivedQty) || 0), 0);
  const totalPending = items.reduce(
    (sum, i) =>
      sum +
      (i.pendingQty != null
        ? Number(i.pendingQty)
        : Number(i.orderedQty || 0) - Number(i.receivedQty || 0)),
    0
  );

  const percentComplete =
    totalOrdered > 0 ? Math.round((totalReceived / totalOrdered) * 100) : 0;

  const canReceive = po.status !== "CANCELLED" && totalPending > 0;
  const canSendMail = po.status !== "CANCELLED";

  return (
    <motion.aside
      className="fixed inset-y-0 right-0 z-50 w-[460px] max-w-[90vw] bg-white shadow-2xl border-l border-[#ededf8] flex flex-col font-['Manrope',system-ui,sans-serif]"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
    >
      {/* Header */}
      <header className="p-5 border-b border-[#ededf8] flex items-center justify-between bg-[#f8f9fc]">
        <div>
          <span className="inline-block text-[11px] font-mono font-extrabold uppercase tracking-wider text-[#0056c3] bg-[#e7efff] px-2 py-0.5 rounded-full mb-1">
            {po.poNumber || `PO-${po.id}`}
          </span>
          <h3 className="m-0 text-base font-extrabold text-[#11131b] leading-tight">
            Purchase Order Details
          </h3>
          <p className="m-0 text-xs text-[#64748b] mt-0.5 font-medium">
            Vendor: {po.vendorName || po.vendor?.name || `Vendor #${po.vendorId}`}
          </p>
        </div>
        <button
          type="button"
          className="w-8 h-8 rounded-lg border-0 bg-transparent text-[#64748b] hover:bg-[#edf0f5] hover:text-[#191b23] flex items-center justify-center cursor-pointer transition-colors"
          onClick={onClose}
        >
          <FiX size={18} />
        </button>
      </header>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Status & Fulfillment Summary */}
        <div className="p-4 rounded-xl border border-[#ededf8] bg-[#faf8ff] space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#64748b] font-medium">Order Status</span>
            <POStatusPill status={po.status} />
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-[#64748b] font-medium">Mail Notification</span>
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-bold ${
                po.mailSent
                  ? "bg-[#ddf7e4] text-[#159a43]"
                  : "bg-[#edf0f5] text-[#64748b]"
              }`}
            >
              <FiMail size={12} />
              {po.mailSent
                ? `Mailed on ${formatPODate(po.mailSentAt)}`
                : "Not Mailed"}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-[#64748b] font-medium">Billed So Far (before tax)</span>
            <span className="font-extrabold text-[#0056c3]">
              {Number(po.totalAmount || 0) > 0
                ? `₹${inr(po.totalAmount)}`
                : "Price set at receiving"}
            </span>
          </div>

          <div className="pt-2 border-t border-[#ededf8] space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[#424753]">Delivery Fulfillment</span>
              <span className="text-[#0056c3]">{percentComplete}% ({totalReceived}/{totalOrdered} units)</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#e2e8f0] overflow-hidden">
              <div
                className="h-full bg-[#159a43] transition-all duration-300"
                style={{ width: `${percentComplete}%` }}
              />
            </div>
          </div>
        </div>

        {/* PO Dates & Notes */}
        <div className="grid grid-cols-2 gap-3 text-xs bg-[#f8f9fc] p-3 rounded-xl border border-[#ededf8]">
          <div>
            <span className="text-[#64748b] block text-[11px] font-medium">Order Date</span>
            <span className="font-extrabold text-[#11131b] mt-0.5 block">
              {formatPODate(po.orderDate || po.createdAt)}
            </span>
          </div>
          <div>
            <span className="text-[#64748b] block text-[11px] font-medium">Expected Date</span>
            <span className="font-extrabold text-[#11131b] mt-0.5 block">
              {formatPODate(po.expectedDate)}
            </span>
          </div>
          {po.notes && (
            <div className="col-span-2 pt-2 border-t border-[#ededf8]">
              <span className="text-[#64748b] block text-[11px] font-medium">Notes</span>
              <p className="m-0 mt-0.5 text-[#11131b] text-xs font-medium">{po.notes}</p>
            </div>
          )}
        </div>

        {/* Line Items List */}
        <div>
          <h4 className="text-xs font-bold text-[#191b23] uppercase tracking-wider mb-2">
            Items ({items.length})
          </h4>
          <div className="space-y-2">
            {items.map((item, idx) => {
              const pending =
                item.pendingQty != null
                  ? item.pendingQty
                  : Number(item.orderedQty || 0) - Number(item.receivedQty || 0);

              const unitPrice = Number(item.unitPrice || 0);
              const hasPrice = unitPrice > 0;
              const accepted =
                item.acceptedQty != null
                  ? Number(item.acceptedQty)
                  : Number(item.receivedQty || 0) - Number(item.returnedQty || 0);

              return (
                <div
                  key={idx}
                  className="p-3 rounded-lg border border-[#ededf8] bg-white hover:border-[#c2c6d5] transition-colors text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-[#11131b]">
                      {item.productName || item.product?.name || `Product #${item.productId}`}
                    </span>
                    <span className="text-[#0056c3]">
                      {hasPrice && accepted > 0 ? `₹${inr(accepted * unitPrice)}` : "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#64748b]">
                    <span>
                      {hasPrice ? `Vendor rate: ₹${inr(unitPrice)}/unit` : "Price set at receiving"}
                    </span>
                    <span>
                      Ordered: <strong className="text-[#11131b]">{item.orderedQty}</strong> •
                      Received: <strong className="text-[#159a43]">{item.receivedQty || 0}</strong> •
                      Pending: <strong className="text-[#d66c00]">{pending}</strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <footer className="p-4 border-t border-[#ededf8] bg-[#f8f9fc] flex items-center justify-between gap-2">
        <button
          type="button"
          className="h-[36px] px-3 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#424753] hover:bg-[#ededf8] transition-colors cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50"
          onClick={() => onSendMail(po.id)}
          disabled={!canSendMail}
          title="Send PO Email to Vendor"
        >
          <FiSend size={13} /> {po.mailSent ? "Resend Mail" : "Send Mail"}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="h-[36px] px-3.5 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#191b23] hover:bg-[#ededf8] transition-colors cursor-pointer"
            onClick={onClose}
          >
            Close
          </button>
          {canReceive && (
            <button
              type="button"
              className="h-[36px] px-4 rounded-lg border border-[#159a43] bg-[#159a43] text-xs font-bold text-white hover:bg-[#128037] transition-colors cursor-pointer inline-flex items-center gap-1.5"
              onClick={() => {
                onClose();
                onReceive(po);
              }}
            >
              <FiTruck size={14} /> Receive Goods
            </button>
          )}
        </div>
      </footer>
    </motion.aside>
  );
}