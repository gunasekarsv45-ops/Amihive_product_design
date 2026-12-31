import React from "react";
import { motion } from "framer-motion";
import { FiX, FiRefreshCw } from "react-icons/fi";

export default function ReconcileModal({
  onClose,
  onConfirm,
  totalRecords = 0,
  matchedRecords = 0,
  reviewRecords = 0,
}) {
  return (
    <motion.div
      className="fixed inset-0 grid place-items-center p-4 max-md:p-2.5 z-[110] bg-[#10172f]/45 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[min(600px,100%)] max-h-[92vh] overflow-y-auto p-5 max-md:p-3.5 max-md:w-[calc(100vw-20px)] rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)]"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-1.5 pb-3 border-b border-[#ededf8]">
          <h2 className="text-[19px] font-extrabold text-[#10172f] m-0">
            Reconcile Payments
          </h2>
          <button
            className="w-[34px] h-[34px] border border-[#dfe4ef] rounded-lg bg-[#f8faff] grid place-items-center cursor-pointer text-[#667085] transition-all duration-200 hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105"
            type="button"
            onClick={onClose}
          >
            <FiX />
          </button>
        </div>
        <div className="my-2.5 text-[12.5px] text-[#424753]">
          Compare gateway settlements with AMIHIVE payment records for the
          selected date range.
        </div>
        <div className="grid grid-cols-3 max-md:grid-cols-2 gap-2.5 max-md:gap-2 mt-3.5">
          <div className="p-3 border border-[#ededf8] rounded-lg bg-[#fafbfe]">
            <span className="block text-[#424753] text-[11px]">Records</span>
            <strong className="block mt-1 text-base font-extrabold text-[#191b23]">
              {totalRecords.toLocaleString("en-IN")}
            </strong>
          </div>
          <div className="p-3 border border-[#ededf8] rounded-lg bg-[#fafbfe]">
            <span className="block text-[#424753] text-[11px]">Matched</span>
            <strong className="block mt-1 text-base font-extrabold text-[#191b23]">
              {matchedRecords.toLocaleString("en-IN")}
            </strong>
          </div>
          <div className="p-3 border border-[#ededf8] rounded-lg bg-[#fafbfe] max-md:col-span-2">
            <span className="block text-[#424753] text-[11px]">Needs Review</span>
            <strong className="block mt-1 text-base font-extrabold text-[#191b23]">
              {reviewRecords.toLocaleString("en-IN")}
            </strong>
          </div>
        </div>
        <div className="flex justify-end gap-2.5 mt-5">
          <button
            className="h-[42px] rounded-[10px] px-[18px] inline-flex items-center justify-center gap-[9px] text-[13px] font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="h-[42px] rounded-[10px] px-[18px] inline-flex items-center justify-center gap-[9px] text-[13px] font-bold cursor-pointer transition-all duration-180 border-0 bg-[#fd661d] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510]"
            type="button"
            onClick={onConfirm}
          >
            <FiRefreshCw /> Start Reconciliation
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
