import React from "react";
import { motion } from "framer-motion";
import { FiAlertCircle } from "react-icons/fi";

export default function SegmentDeleteModal({ segment, onClose, onConfirm }) {
  if (!segment) return null;

  return (
    <div
      className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[1100] flex items-center justify-center p-4 max-[650px]:p-[12px_10px] box-border"
      onClick={onClose}
    >
      <motion.div
        className="w-[min(540px,100%)] max-w-[440px] bg-white rounded-xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.2)] m-auto text-center box-border"
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-[52px] h-[52px] rounded-full bg-[#ffe8e9] text-[#e5484d] grid place-items-center text-2xl mx-auto mb-4">
          <FiAlertCircle />
        </div>
        <h3 className="text-lg font-extrabold text-[#10172f] m-0 mb-2">
          Delete Caution
        </h3>
        <p className="text-[13px] text-[#47516b] m-0 mb-5 leading-relaxed">
          Are you sure you are gonna delete <strong className="text-[#10172f] font-bold">{segment.name}</strong> segment?
        </p>
        <div className="flex gap-2.5 justify-center">
          <button
            type="button"
            className="flex-1 h-[38px] px-3.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-[7px] cursor-pointer transition-all duration-200 bg-white text-[#10172f] border border-[#dfe4ef] hover:bg-[#f8f9fc] hover:border-[#10172f] hover:text-[#10172f] hover:-translate-y-px"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="flex-1 h-[38px] px-3.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-[7px] cursor-pointer transition-all duration-200 border-0 bg-[#e5484d] text-white shadow-[0_4px_12px_rgba(229,72,77,0.25)] hover:bg-[#c53030] hover:-translate-y-px hover:shadow-[0_6px_16px_rgba(229,72,77,0.35)]"
            onClick={onConfirm}
          >
            Confirm
          </button>
        </div>
      </motion.div>
    </div>
  );
}
