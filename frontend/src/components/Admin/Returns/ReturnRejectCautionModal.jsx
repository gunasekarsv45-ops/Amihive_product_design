import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiAlertTriangle, FiX, FiSlash } from "react-icons/fi";

const PRESET_REASONS = [
  "Outside return window",
  "Item used / damaged by customer",
  "Missing original tags or packaging",
  "Ineligible return request",
];

export default function ReturnRejectCautionModal({
  selectedCount = 1,
  returnItem = null,
  onClose,
  onConfirm,
  updating = false,
}) {
  const isBulk = selectedCount > 1;
  const [reason, setReason] = useState("");

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm(reason.trim());
    }
  };

  return (
    <motion.div
      className="fixed inset-0 bg-[#11131b]/[0.48] backdrop-blur-[3px] flex items-center justify-center z-[999999] p-4 max-[640px]:p-3 font-['Manrope',system-ui,sans-serif]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => !updating && onClose && onClose()}
    >
      <motion.div
        className="bg-white rounded-xl border border-[#fee2e2] shadow-[0_20px_50px_rgba(185,28,28,0.18)] w-[min(500px,100%)] p-6 max-[640px]:p-4"
        initial={{ y: 20, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 20, scale: 0.96 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3 mb-3.5">
          <div className="w-10 h-10 rounded-full bg-[#fef2f2] border border-[#fecaca] text-[#b91c1c] grid place-items-center shrink-0">
            <FiAlertTriangle size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#b91c1c] bg-[#fee2e2] px-2 py-0.5 rounded border border-[#fca5a5]">
                {isBulk ? "Bulk Caution Notice" : "Caution Notice"}
              </span>
            </div>
            <h3 className="m-0 text-base font-extrabold text-[#191b23] leading-snug">
              {isBulk
                ? `Reject ${selectedCount} Return Requests?`
                : `Reject Return "${returnItem?.id || "Request"}"?`}
            </h3>
            <span className="text-xs text-[#64748b]">
              Danger Action Confirmation
            </span>
          </div>
          <button
            type="button"
            className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] grid place-items-center cursor-pointer transition-colors"
            onClick={onClose}
            disabled={updating}
          >
            <FiX size={16} />
          </button>
        </div>

        <div className="bg-[#fff7ed] border border-[#ffedd5] rounded-lg p-3 text-xs text-[#9a3412] mb-3.5 leading-relaxed">
          <strong>Warning:</strong> Rejecting {isBulk ? "these return requests" : "this return request"} will permanently update the customer order status, decline the return dispute, and prevent refund processing. This cannot be undone automatically.
        </div>

        {/* Rejection Reason Input */}
        <div className="mb-4">
          <label className="text-xs font-bold text-[#191b23] block mb-1.5">
            Rejection Reason / Note (Sent to customer):
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {PRESET_REASONS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setReason((prev) => (prev ? `${prev}. ${p}` : p))}
                className="px-2 py-0.5 bg-[#f8fafc] hover:bg-[#f1f5f9] text-[#334155] rounded text-[11px] font-medium border border-[#cbd5e1] cursor-pointer"
              >
                + {p}
              </button>
            ))}
          </div>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            placeholder="Specify reason for rejection..."
            className="w-full p-2.5 border border-[#c2c6d5] rounded-lg text-xs font-medium text-[#191b23] outline-none focus:border-[#b91c1c]"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2 border-t border-[#f1f5f9]">
          <button
            type="button"
            className="h-[38px] px-4 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#424753] hover:bg-[#f3f3fe] cursor-pointer transition-colors"
            onClick={onClose}
            disabled={updating}
          >
            Cancel
          </button>
          <button
            type="button"
            className="h-[38px] px-4 rounded-lg border-0 bg-[#b91c1c] text-white text-xs font-extrabold hover:bg-[#991b1b] cursor-pointer transition-colors inline-flex items-center gap-1.5 shadow-[0_2px_8px_rgba(185,28,28,0.25)] disabled:opacity-50"
            onClick={handleConfirm}
            disabled={updating}
          >
            <FiSlash size={14} />
            {updating ? "Rejecting..." : isBulk ? `Reject (${selectedCount})` : "Confirm Rejection"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
