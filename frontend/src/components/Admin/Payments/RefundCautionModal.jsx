import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiX, FiAlertTriangle, FiRotateCcw } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import { REFUND_REASONS } from "./PaymentsShared";

export default function RefundCautionModal({ payment, onClose, onConfirm }) {
  const [reason, setReason] = useState("Customer requested cancellation");

  if (!payment) return null;

  return (
    <motion.div
      className="fixed inset-0 grid place-items-center p-4 max-md:p-2.5 z-[110] bg-[#10172f]/45 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[min(520px,100%)] max-h-[92vh] p-5 max-md:p-3.5 max-md:w-[calc(100vw-20px)] rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] overflow-visible"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-1.5 pb-3 border-b border-[#ededf8]">
          <h2 className="text-[19px] font-extrabold text-[#10172f] m-0">
            Confirm Payment Refund
          </h2>
          <button
            className="w-[34px] h-[34px] border border-[#dfe4ef] rounded-lg bg-[#f8faff] grid place-items-center cursor-pointer text-[#667085] transition-all duration-200 hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105"
            type="button"
            onClick={onClose}
          >
            <FiX />
          </button>
        </div>

        <div className="bg-[#fff5e6] border border-[#fed7aa] rounded-lg p-2.5 px-3 flex gap-2.5 items-start mt-3">
          <FiAlertTriangle className="text-[#d97706] text-lg shrink-0 mt-0.5" />
          <div className="text-[11.5px] text-[#92400e] leading-[1.4]">
            <strong>Caution:</strong> Initiating this refund will immediately
            reverse <strong>₹{payment.amount.toLocaleString("en-IN")}</strong> to
            the customer via <strong>{payment.gateway}</strong> ({payment.method}
            ). Once submitted, this financial transaction cannot be cancelled or
            reversed.
          </div>
        </div>

        <div className="mt-3.5 bg-[#f8f9fc] border border-[#ededf8] rounded-[10px] p-3 px-3.5 grid grid-cols-2 gap-x-3 gap-y-2">
          <div>
            <span className="text-[11px] text-[#424753]">Payment ID</span>
            <strong className="block text-[13px] text-[#0056c3] font-bold">
              {payment.id}
            </strong>
          </div>
          <div>
            <span className="text-[11px] text-[#424753]">Order Reference</span>
            <strong className="block text-[13px] text-[#191b23] font-bold">
              {payment.orderId}
            </strong>
          </div>
          <div>
            <span className="text-[11px] text-[#424753]">Customer</span>
            <strong className="block text-[13px] text-[#191b23] font-bold">
              {payment.customer}
            </strong>
          </div>
          <div>
            <span className="text-[11px] text-[#424753]">Refund Amount</span>
            <strong className="block text-sm text-[#d32f2f] font-bold">
              ₹{payment.amount.toLocaleString("en-IN")}
            </strong>
          </div>
        </div>

        <div className="mt-3.5 relative z-[1000]">
          <label className="block text-[11.5px] font-bold mb-1.5 text-[#191b23]">
            Refund Reason
          </label>
          <MasterDropdown
            options={REFUND_REASONS}
            value={reason}
            onChange={setReason}
            fullWidth
            style={{ width: "100%" }}
          />
        </div>

        <div className="grid grid-cols-2 gap-2 mt-[18px] relative z-1">
          <button
            className="h-[42px] rounded-[10px] px-[18px] inline-flex items-center justify-center gap-[9px] text-[13px] font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="h-[42px] rounded-[10px] px-[18px] inline-flex items-center justify-center gap-[9px] text-[13px] font-bold cursor-pointer transition-all duration-180 border-0 bg-[#d32f2f] text-white shadow-[0_4px_10px_rgba(211,47,47,0.25)] hover:bg-[#b71c1c]"
            type="button"
            onClick={() => onConfirm(payment, reason)}
          >
            <FiRotateCcw /> Process Refund
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
