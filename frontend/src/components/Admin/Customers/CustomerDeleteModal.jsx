import React from "react";
import { motion } from "framer-motion";
import { FiAlertCircle } from "react-icons/fi";

export default function CustomerDeleteModal({ customer, onClose, onConfirm }) {
  if (!customer) return null;

  return (
    <div
      className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[130] grid place-items-center p-4 max-[650px]:p-[12px_10px] font-['Manrope',system-ui,sans-serif]"
      onClick={onClose}
    >
      <motion.div
        className="bg-white rounded-xl w-full max-w-[440px] max-[650px]:w-[calc(100vw-20px)] p-6 text-center shadow-[0_20px_60px_rgba(0,0,0,0.2)]"
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-[52px] h-[52px] rounded-full bg-[#ffe8e9] text-[#e5484d] grid place-items-center text-[24px] mx-auto mb-4">
          <FiAlertCircle />
        </div>
        <h3 className="text-[18px] font-extrabold text-[#10172f] m-0 mb-2">
          Delete Caution
        </h3>
        <p className="text-[13px] text-[#47516b] m-0 mb-5 leading-relaxed">
          Are you sure you are gonna delete the <strong>{customer.name}</strong> customer details?
        </p>
        <div className="flex gap-2.5 justify-center">
          <button
            type="button"
            className="flex-1 h-[38px] border border-[#dfe4ef] bg-white text-[#10172f] text-[13px] font-bold rounded-lg px-4.5 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:bg-[#f8f9fc] hover:border-[#10172f] hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center justify-center"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="flex-1 h-[38px] border-0 bg-[#e5484d] hover:bg-[#d63b40] text-white text-[13px] font-extrabold rounded-lg px-4.5 cursor-pointer shadow-[0_4px_12px_rgba(229,72,77,0.22)] transition-all duration-150 inline-flex items-center justify-center"
            onClick={onConfirm}
          >
            Confirm
          </button>
        </div>
      </motion.div>
    </div>
  );
}
