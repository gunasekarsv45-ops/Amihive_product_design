import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiX, FiPrinter, FiMail, FiCheckCircle, FiClock } from "react-icons/fi";
import {
  formatBillDate,
  adminBillService,
} from "../../../../services/Admin/adminBillService";

export default function BillInvoiceDrawer({ bill, onClose, onMailed, onChangeStatus }) {
  const [sending, setSending] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [mailMsg, setMailMsg] = useState("");
  const [mailError, setMailError] = useState("");

  if (!bill) return null;

  const items = bill.items || [];
  const isPaid = String(bill.paymentStatus || "").toUpperCase() === "PAID";
  const returnAmount = Number(bill.returnAmount || 0);
  const hasReturns = returnAmount > 0 || items.some((i) => Number(i.defectiveQty || 0) > 0);

  const handlePrint = () => {
    window.print();
  };

  const handleSendMail = async () => {
    setMailMsg("");
    setMailError("");
    setSending(true);
    try {
      await adminBillService.sendMail(bill.id);
      setMailMsg(`Bill mailed to ${bill.vendorName || "vendor"}.`);
      if (onMailed) onMailed(bill);
    } catch (err) {
      setMailError(err?.message || "Could not send the bill mail.");
    } finally {
      setSending(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!onChangeStatus) return;
    setUpdatingStatus(true);
    try {
      await onChangeStatus(bill, isPaid ? "UNPAID" : "PAID");
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <motion.aside
      className="fixed inset-y-0 right-0 z-50 w-[500px] max-w-[92vw] bg-white shadow-2xl border-l border-[#ededf8] flex flex-col font-['Manrope',system-ui,sans-serif]"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
    >
      {/* Header */}
      <header className="p-5 border-b border-[#ededf8] flex items-center justify-between bg-[#f8f9fc]">
        <div>
          <span className="inline-block text-[11px] font-mono font-extrabold uppercase tracking-wider text-[#0056c3] bg-[#e7efff] px-2 py-0.5 rounded-full mb-1">
            {bill.billNumber || `BILL-${bill.id}`}
          </span>
          <h3 className="m-0 text-base font-extrabold text-[#11131b] leading-tight">
            Procurement Invoice
          </h3>
          <p className="m-0 text-xs text-[#64748b] mt-0.5 font-medium">
            Generated on receipt of PO:{" "}
            <strong className="text-[#0056c3] font-mono">
              {bill.poNumber || (bill.purchaseOrderId ? `PO-${bill.purchaseOrderId}` : "PO-DIRECT")}
            </strong>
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

      {/* Invoice Body */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Bill Meta & Payment Status */}
        <div className="p-4 rounded-xl border border-[#ededf8] bg-[#faf8ff] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] block">
              Payment Status
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold mt-1 ${
                isPaid ? "bg-[#ddf7e4] text-[#159a43]" : "bg-[#fff0d8] text-[#d66c00]"
              }`}
            >
              <i className="w-1.5 h-1.5 rounded-full bg-current" />
              {isPaid ? "COMPLETED" : "PENDING"}
            </span>
          </div>

          <div className="text-right">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] block">
              Total Payable
            </span>
            <span className="text-lg font-extrabold text-[#0056c3] mt-0.5 block">
              ₹{Number(bill.totalAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        {/* Vendor and Date details */}
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-xl border border-[#ededf8] bg-[#f8f9fc] space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] block mb-1">
              Billed From (Vendor)
            </span>
            <p className="m-0 font-extrabold text-[#11131b] text-sm">
              {bill.vendorName || bill.vendor?.name || `Vendor #${bill.vendorId}`}
            </p>
            {bill.vendorGst && (
              <p className="m-0 text-[11px] font-mono text-[#64748b]">
                GSTIN: {bill.vendorGst}
              </p>
            )}
            {bill.vendorEmail && (
              <p className="m-0 text-[11px] text-[#64748b]">{bill.vendorEmail}</p>
            )}
          </div>

          <div className="p-3.5 rounded-xl border border-[#ededf8] bg-[#f8f9fc] space-y-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] block">
                Bill Date
              </span>
              <span className="font-extrabold text-[#11131b] mt-0.5 block">
                {formatBillDate(bill.billDate || bill.createdAt)}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] block">
                Due Date
              </span>
              <span className="font-extrabold text-[#d66c00] mt-0.5 block">
                {formatBillDate(bill.dueDate)}
              </span>
            </div>
          </div>
        </div>

        {/* Received Items Table */}
        <div>
          <h4 className="text-xs font-bold text-[#191b23] uppercase tracking-wider mb-2">
            Received Goods Breakdown
          </h4>
          <div className="border border-[#ededf8] rounded-xl overflow-hidden">
            <table className="w-full border-collapse border-spacing-0">
              <thead className="bg-[#f8f9fc] border-b border-[#ededf8] text-[11px] font-extrabold uppercase text-[#64748b]">
                <tr>
                  <th className="py-2.5 px-3 text-left">Product</th>
                  <th className="py-2.5 px-3 text-center w-20">Delivered</th>
                  <th className="py-2.5 px-3 text-center w-20">Defective</th>
                  <th className="py-2.5 px-3 text-center w-16">Billed</th>
                  <th className="py-2.5 px-3 text-right w-24">Rate (₹)</th>
                  <th className="py-2.5 px-3 text-right w-28">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ededf8] text-xs">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-[#64748b]">
                      No line items recorded for this bill.
                    </td>
                  </tr>
                ) : (
                  items.map((item, idx) => {
                    const defective = Number(item.defectiveQty || 0);
                    const billed =
                      item.billedQty != null
                        ? Number(item.billedQty)
                        : Number(item.receivedQty || 0) - defective;
                    return (
                      <tr key={idx} className="hover:bg-[#faf8ff]">
                        <td className="p-2.5 font-bold text-[#11131b]">
                          {item.productName || item.product?.name || `Product #${item.productId}`}
                        </td>
                        <td className="p-2.5 text-center font-bold text-[#424753]">
                          {item.receivedQty}
                        </td>
                        <td
                          className={`p-2.5 text-center font-bold ${
                            defective > 0 ? "text-[#b12626]" : "text-[#64748b]"
                          }`}
                        >
                          {defective}
                        </td>
                        <td className="p-2.5 text-center font-bold text-[#159a43]">
                          {billed}
                        </td>
                        <td className="p-2.5 text-right font-medium text-[#424753]">
                          ₹{Number(item.unitPrice || 0).toFixed(2)}
                        </td>
                        <td className="p-2.5 text-right font-extrabold text-[#11131b]">
                          ₹{Number(item.lineTotal != null ? item.lineTotal : billed * (item.unitPrice || 0)).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            {/* Calculations Breakdown */}
            <div className="bg-[#f8f9fc] p-3 border-t border-[#ededf8] space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-[#64748b]">
                <span>Subtotal</span>
                <span className="font-bold text-[#11131b]">
                  ₹{Number(bill.subtotal || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#64748b]">
                <span>Taxes & Duties</span>
                <span className="font-bold text-[#11131b]">
                  ₹{Number(bill.taxAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
              </div>
              {hasReturns && (
                <div className="flex items-center justify-between text-[#b12626]">
                  <span>Returned to Vendor (not billed)</span>
                  <span className="font-bold">
                    ₹{returnAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              )}
              <div className="pt-1.5 border-t border-[#ededf8] flex items-center justify-between font-extrabold text-sm text-[#0056c3]">
                <span>Total Amount Due</span>
                <span>
                  ₹{Number(bill.totalAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {mailMsg && (
          <div className="p-3 bg-[#ddf7e4] rounded-xl border border-[#b7e8c4] text-[#159a43] text-xs font-bold">
            {mailMsg}
          </div>
        )}
        {mailError && (
          <div className="p-3 bg-[#ffe2df] rounded-xl border border-[#f3b3ad] text-[#b12626] text-xs font-bold">
            {mailError}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="p-4 border-t border-[#ededf8] bg-[#f8f9fc] flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            className="h-[36px] px-3.5 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#191b23] hover:bg-[#ededf8] transition-colors cursor-pointer inline-flex items-center gap-1.5"
            onClick={handlePrint}
          >
            <FiPrinter size={14} /> Print
          </button>

          <button
            type="button"
            className="h-[36px] px-3.5 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#191b23] hover:bg-[#ededf8] transition-colors cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed"
            onClick={handleSendMail}
            disabled={sending}
          >
            <FiMail size={14} />
            {sending ? "Sending..." : bill.mailSent ? "Resend Mail" : "Send Mail"}
          </button>

          {onChangeStatus && (
            <button
              type="button"
              className={`h-[36px] px-3.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed ${
                isPaid
                  ? "border-[#d66c00] bg-[#fff0d8] text-[#d66c00] hover:bg-[#ffe6bd]"
                  : "border-[#159a43] bg-[#ddf7e4] text-[#159a43] hover:bg-[#c9f1d3]"
              }`}
              onClick={handleToggleStatus}
              disabled={updatingStatus}
            >
              {isPaid ? <FiClock size={14} /> : <FiCheckCircle size={14} />}
              {updatingStatus
                ? "Updating..."
                : isPaid
                ? "Mark as Pending"
                : "Mark as Completed"}
            </button>
          )}
        </div>

        <button
          type="button"
          className="h-[36px] px-4 rounded-lg border border-[#0056c3] bg-[#0056c3] text-xs font-bold text-white hover:bg-[#0047a5] transition-colors cursor-pointer"
          onClick={onClose}
        >
          Done
        </button>
      </footer>
    </motion.aside>
  );
}