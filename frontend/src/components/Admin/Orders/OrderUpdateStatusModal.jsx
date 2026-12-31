import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiX, FiCheck, FiAlertTriangle, FiCreditCard } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import { ORDER_STATUSES, PAYMENT_STATUSES, getOrderStatusBadgeClass } from "./OrdersShared";

export default function OrderUpdateStatusModal({ config, onClose, onConfirm }) {
  const [status, setStatus] = useState(config.currentStatus || "");
  const [paymentStatus, setPaymentStatus] = useState(
    config.initialPayment || config.currentPayment || "Paid"
  );
  const [note, setNote] = useState("");
  const [tracking, setTracking] = useState("");
  const [notify, setNotify] = useState(true);

  const needsTracking = status === "Shipped" || status === "Out for Delivery";

  return (
    <motion.div
      className="fixed inset-0 z-[120] bg-[#191b23]/55 backdrop-blur-[4px] grid place-items-center p-5 max-sm:p-2 overflow-x-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.section
        className="w-[min(540px,100%)] bg-white border border-[#c2c6d5] rounded-[14px] shadow-[0_20px_60px_rgba(25,27,35,0.18)] overflow-visible max-sm:w-[calc(100vw-16px)] max-sm:max-w-[calc(100vw-16px)] max-sm:rounded-xl"
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 p-4.5 pb-3.5 border-b border-[#ededf8] max-sm:p-3">
          <div>
            <small className="block text-[11px] font-extrabold tracking-[0.12em] text-[#004094]">
              FULFILLMENT & PAYMENT
            </small>
            <h2 className="m-0 mt-1 text-xl font-extrabold tracking-[-0.02em] text-[#191b23] max-sm:text-lg">
              Update Order & Payment Status
            </h2>
          </div>
          <button
            type="button"
            className="w-[34px] h-[34px] border border-[#c2c6d5] rounded-lg bg-white grid place-items-center text-sm text-[#191b23] hover:bg-[#f3f3fe] cursor-pointer transition-colors shrink-0"
            onClick={onClose}
          >
            <FiX />
          </button>
        </div>

        <div className="p-4.5 grid gap-[15px] max-sm:p-2.5">
          <div className="flex items-center justify-between gap-3 p-3 border border-[#ededf8] bg-[#f3f3fe] rounded-full">
            <span className="text-xs text-[#424753] font-semibold">
              {config.ids.length === 1 ? "Order" : "Selected orders"}
            </span>
            <strong className="text-[13px] font-extrabold text-[#191b23]">
              {config.ids.length === 1
                ? config.ids[0]
                : `${config.ids.length} orders`}
            </strong>
          </div>

          <div className="grid grid-cols-2 gap-2.5 max-sm:grid-cols-1">
            {config.currentStatus && (
              <div className="flex items-center justify-between gap-2 p-2.5 px-3 border border-[#ededf8] bg-[#f8f9ff] rounded-xl">
                <span className="text-xs text-[#424753] font-semibold">Fulfillment</span>
                <span
                  className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[11px] font-extrabold leading-none whitespace-nowrap ${getOrderStatusBadgeClass(
                    config.currentStatus
                  )}`}
                >
                  {config.currentStatus}
                </span>
              </div>
            )}
            {config.currentPayment && (
              <div className="flex items-center justify-between gap-2 p-2.5 px-3 border border-[#ededf8] bg-[#f8f9ff] rounded-xl">
                <span className="text-xs text-[#424753] font-semibold">Payment</span>
                <span
                  className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[11px] font-extrabold leading-none whitespace-nowrap ${getOrderStatusBadgeClass(
                    config.currentPayment
                  )}`}
                >
                  {config.currentPayment}
                </span>
              </div>
            )}
          </div>

          {/* Payment Status Dropdown */}
          <div className="grid gap-1.75 p-3 rounded-xl border border-[#d1e9ff] bg-[#f4f9ff]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold text-[#004094] flex items-center gap-1.5">
                <FiCreditCard className="text-sm" /> Payment Status
              </label>
              {paymentStatus === "Paid" && (
                <span className="text-[11px] font-bold text-[#0b6b1d] bg-[#e6f6ec] px-2 py-0.5 rounded-full">
                  Payment Successful
                </span>
              )}
            </div>
            <MasterDropdown
              options={PAYMENT_STATUSES}
              value={paymentStatus}
              onChange={setPaymentStatus}
              placeholder="Select payment status"
              className="w-full relative [&_.master-dropdown-trigger]:w-full [&_.master-dropdown-trigger]:h-[42px] [&_.master-dropdown-trigger]:px-2.75 [&_.master-dropdown-trigger]:border [&_.master-dropdown-trigger]:border-[#c2c6d5] [&_.master-dropdown-trigger]:rounded-[9px] [&_.master-dropdown-trigger]:bg-white [&_.master-dropdown-trigger]:justify-between [&_.master-dropdown-trigger]:text-[13px] [&_.master-dropdown-trigger]:font-semibold [&_.master-dropdown-trigger]:text-[#191b23] [&_.master-dropdown-trigger:hover]:border-[#0056c3] [&_.master-dropdown-menu]:w-full [&_.master-dropdown-menu]:max-h-[200px] [&_.master-dropdown-menu]:overflow-y-auto [&_.master-dropdown-menu]:z-[99999] [&_.master-dropdown-menu]:shadow-[0_16px_40px_rgba(16,24,40,0.2)]"
            />
            {paymentStatus === "Paid" && (
              <p className="m-0 text-[11.5px] text-[#0b6b1d] font-semibold flex items-center gap-1.5">
                <FiCheck className="shrink-0" /> Mark this order payment as Captured & Successful.
              </p>
            )}
          </div>

          {/* Fulfillment Status Dropdown */}
          <div className="grid gap-1.75">
            <label className="text-xs font-extrabold text-[#191b23]">Fulfillment Status</label>
            <MasterDropdown
              options={ORDER_STATUSES}
              value={status}
              onChange={setStatus}
              placeholder="Select order fulfillment status"
              className="w-full relative [&_.master-dropdown-trigger]:w-full [&_.master-dropdown-trigger]:h-[42px] [&_.master-dropdown-trigger]:px-2.75 [&_.master-dropdown-trigger]:border [&_.master-dropdown-trigger]:border-[#c2c6d5] [&_.master-dropdown-trigger]:rounded-[9px] [&_.master-dropdown-trigger]:bg-white [&_.master-dropdown-trigger]:justify-between [&_.master-dropdown-trigger]:text-[13px] [&_.master-dropdown-trigger]:font-semibold [&_.master-dropdown-trigger]:text-[#191b23] [&_.master-dropdown-trigger:hover]:border-[#0056c3] [&_.master-dropdown-menu]:w-full [&_.master-dropdown-menu]:max-h-[200px] [&_.master-dropdown-menu]:overflow-y-auto [&_.master-dropdown-menu]:z-[99999] [&_.master-dropdown-menu]:shadow-[0_16px_40px_rgba(16,24,40,0.2)]"
            />
          </div>

          {status === "Cancelled" && (
            <div className="p-3.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] text-[#991b1b] flex items-start gap-3 text-xs leading-[1.5]">
              <div className="w-7 h-7 rounded-lg bg-[#fee2e2] text-[#dc2626] grid place-items-center shrink-0 text-sm mt-0.5">
                <FiAlertTriangle />
              </div>
              <div className="flex-1">
                <strong className="block font-bold text-[13px] mb-0.5 text-[#991b1b]">
                  Caution Notice: Order Cancellation
                </strong>
                <span>
                  Cancelling an order is a destructive and irreversible action. The customer will be immediately notified, order fulfillment will cease, and any allocated inventory will be released back to available stock.
                </span>
              </div>
            </div>
          )}

          {needsTracking && (
            <div className="grid gap-1.75">
              <label className="text-xs font-extrabold text-[#191b23]">Tracking number</label>
              <input
                value={tracking}
                onChange={(e) => setTracking(e.target.value)}
                placeholder="e.g. AWB123456789"
                className="w-full h-[42px] px-2.75 border border-[#c2c6d5] bg-white rounded-[9px] text-[#191b23] outline-none text-[13px] font-semibold focus:border-[#0056c3] focus:ring-3 focus:ring-[#0056c3]/10 transition-colors"
              />
            </div>
          )}

          <div className="grid gap-1.75">
            <label className="text-xs font-extrabold text-[#191b23]">
              Internal note{" "}
              <span className="font-medium text-[#737785]">
                (optional)
              </span>
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note about this status or payment change..."
              className="w-full min-h-[76px] p-2.5 px-2.75 border border-[#c2c6d5] bg-white rounded-[9px] text-[#191b23] outline-none text-[13px] font-semibold resize-y focus:border-[#0056c3] focus:ring-3 focus:ring-[#0056c3]/10 transition-colors"
            />
          </div>

          <label className="flex items-start gap-2.25 p-2.75 border border-[#ededf8] rounded-[9px] bg-white cursor-pointer select-none">
            <AnimatedCheckbox
              checked={notify}
              onChange={(e) => setNotify(e.target.checked)}
            />
            <span>
              <strong className="block text-[12.5px] font-extrabold text-[#191b23]">
                Notify customer
              </strong>
              <small className="block text-[11px] text-[#424753] mt-0.5 leading-[1.45] font-medium">
                Send an order-status update by email/SMS when this change is
                saved.
              </small>
            </span>
          </label>
        </div>

        <div className="flex justify-end gap-2 p-3.5 px-4.5 pb-4.5 border-t border-[#ededf8] max-sm:flex-col-reverse max-sm:p-3">
          <button
            type="button"
            className="h-[42px] rounded-[10px] px-[18px] flex items-center justify-center gap-[9px] text-[13px] font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] max-sm:w-full"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="h-[42px] rounded-[10px] px-[18px] flex items-center justify-center gap-[9px] text-[13px] font-bold cursor-pointer transition-all duration-180 border-0 bg-[#fd661d] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510] disabled:opacity-45 disabled:cursor-not-allowed max-sm:w-full"
            disabled={(!status && !paymentStatus) || (needsTracking && !tracking.trim())}
            onClick={() => onConfirm({ status, paymentStatus, note, tracking, notify })}
          >
            <FiCheck /> Update Order
          </button>
        </div>
      </motion.section>
    </motion.div>
  );
}
