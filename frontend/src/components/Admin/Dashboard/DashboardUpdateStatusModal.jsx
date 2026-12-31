import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiX, FiCheck } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";

const STATUSES = [
  "Pending",
  "Processing",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export default function DashboardUpdateStatusModal({
  config,
  onClose,
  onConfirm,
}) {
  const [status, setStatus] = useState(config.currentStatus || "");
  const [note, setNote] = useState("");
  const [tracking, setTracking] = useState("");
  const [notify, setNotify] = useState(true);

  const needsTracking = status === "Shipped" || status === "Out for Delivery";

  return (
    <motion.div
      className="fixed inset-0 z-[120] bg-[#191b23]/55 backdrop-blur-[4px] grid place-items-center p-2.5 min-[651px]:p-5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.section
        className="w-[calc(100vw-20px)] max-h-[88vh] min-[651px]:w-[min(520px,100%)] min-[651px]:max-h-none bg-white border border-[#c2c6d5] rounded-[12px] min-[651px]:rounded-[14px] shadow-[0_20px_60px_rgba(25,27,35,0.18)] overflow-y-auto min-[651px]:overflow-visible font-['Manrope',sans-serif]"
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 p-[18px_18px_14px] border-b border-[#ededf8]">
          <div>
            <small className="block text-[11px] font-extrabold tracking-[0.12em] text-[#004094]">FULFILLMENT</small>
            <h2 className="m-0 mt-1 text-[20px] font-extrabold tracking-[-0.02em] text-[#191b23]">Update Order Status</h2>
          </div>
          <button className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white grid place-items-center text-[16px] text-[#191b23] cursor-pointer hover:bg-[#f3f3fe] transition-colors shrink-0" onClick={onClose}>
            <FiX />
          </button>
        </div>

        <div className="p-3 min-[651px]:p-[18px] grid gap-[15px]">
          <div className="flex items-center justify-between gap-3 p-3 border border-[#ededf8] bg-[#f3f3fe] rounded-full">
            <span className="text-[12px] text-[#424753] font-semibold">
              {config.ids.length === 1 ? "Order" : "Selected orders"}
            </span>
            <strong className="text-[13px] font-extrabold text-[#191b23]">
              {config.ids.length === 1
                ? config.ids[0]
                : `${config.ids.length} orders`}
            </strong>
          </div>

          {config.currentStatus && (
            <div className="flex items-center justify-between gap-3 p-3 border border-[#ededf8] bg-[#f3f3fe] rounded-full">
              <span className="text-[12px] text-[#424753] font-semibold">Current status</span>
              <span
                className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full capitalize bg-white border border-[#c2c6d5] text-[#191b23]"
              >
                {config.currentStatus}
              </span>
            </div>
          )}

          <div className="grid gap-1.5">
            <label className="text-[12px] font-extrabold text-[#191b23]">New status</label>
            <MasterDropdown
              options={STATUSES}
              value={status}
              onChange={setStatus}
              placeholder="Select a status"
              className="w-full relative block"
            />
          </div>

          {needsTracking && (
            <div className="grid gap-1.5">
              <label className="text-[12px] font-extrabold text-[#191b23]">Tracking number</label>
              <input
                value={tracking}
                onChange={(e) => setTracking(e.target.value)}
                placeholder="e.g. AWB123456789"
                className="w-full h-[42px] px-3 border border-[#c2c6d5] bg-white rounded-[9px] text-[#191b23] outline-none text-[13px] font-semibold focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 transition-all"
              />
            </div>
          )}

          <div className="grid gap-1.5">
            <label className="text-[12px] font-extrabold text-[#191b23]">
              Internal note{" "}
              <span style={{ fontWeight: 500, color: "#737785" }}>
                (optional)
              </span>
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note about this status change..."
              className="w-full min-h-[84px] p-2.5 px-3 border border-[#c2c6d5] bg-white rounded-[9px] text-[#191b23] outline-none text-[13px] font-semibold focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 resize-y transition-all"
            />
          </div>

          <label className="flex items-start gap-2.5 p-3 border border-[#ededf8] rounded-[9px] bg-white cursor-pointer select-none hover:bg-[#f3f3fe]/50 transition-colors">
            <AnimatedCheckbox
              checked={notify}
              onChange={(e) => setNotify(e.target.checked)}
            />
            <span>
              <strong className="block text-[12.5px] font-extrabold text-[#191b23]">Notify customer</strong>
              <small className="block text-[11px] text-[#424753] mt-0.5 leading-[1.45] font-medium">
                Send an order-status update by email/SMS when this change is
                saved.
              </small>
            </span>
          </label>
        </div>

        <div className="flex flex-col-reverse min-[651px]:flex-row min-[651px]:justify-end gap-2 p-[14px_18px_18px] border-t border-[#ededf8]">
          <button className="h-[42px] w-full min-[651px]:w-auto rounded-[10px] px-[18px] inline-flex items-center justify-center gap-2 text-[13px] font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]" onClick={onClose}>
            Cancel
          </button>
          <button
            className="h-[42px] w-full min-[651px]:w-auto rounded-[10px] px-[18px] inline-flex items-center justify-center gap-2 text-[13px] font-bold cursor-pointer transition-all duration-180 border-0 bg-[#fd661d] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510] disabled:opacity-45 disabled:cursor-not-allowed"
            disabled={!status || (needsTracking && !tracking.trim())}
            onClick={() => onConfirm({ status, note, tracking, notify })}
          >
            <FiCheck /> Update Status
          </button>
        </div>
      </motion.section>
    </motion.div>
  );
}
