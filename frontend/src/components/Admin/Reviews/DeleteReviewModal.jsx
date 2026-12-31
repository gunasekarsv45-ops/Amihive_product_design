import React from "react";
import { motion } from "framer-motion";
import { FiX, FiAlertTriangle, FiTrash2 } from "react-icons/fi";

export default function DeleteReviewModal({ review, onClose, onConfirm }) {
  if (!review) return null;

  return (
    <motion.div
      className="fixed inset-0 z-[110] bg-[#10172f]/45 backdrop-blur-[2px] grid place-items-center p-4 max-md:p-[12px_10px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[min(480px,100%)] max-h-[92vh] max-md:w-[calc(100vw-20px)] max-md:max-h-[86vh] overflow-y-auto p-5 max-md:p-[16px_14px] rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden m-auto"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#ededf8]">
          <h2 className="text-lg font-extrabold text-[#191b23] m-0">Delete Customer Review</h2>
          <button
            className="w-[34px] h-[34px] border border-[#c2c6d5] rounded-lg bg-white grid place-items-center cursor-pointer text-[#191b23] transition-all hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105 shrink-0"
            type="button"
            onClick={onClose}
            aria-label="Close"
          >
            <FiX size={18} />
          </button>
        </div>
        <div className="bg-[#fff5e6] border border-[#fed7aa] rounded-lg p-[10px_12px] flex gap-2.5 items-start mt-3">
          <FiAlertTriangle className="text-[#d97706] text-lg shrink-0 mt-0.5" />
          <div className="text-[11.5px] text-[#92400e] leading-normal">
            <strong>Caution:</strong> Deleting this review permanently removes
            customer feedback and recalculates the average star rating and review
            count for <strong>{review.product}</strong>.
          </div>
        </div>
        <p className="my-3.5 text-[12.5px] text-[#191b23]">
          Are you sure you want to delete the review by{" "}
          <strong>{review.reviewer}</strong> ({review.rating} ★ — "
          {review.title}")?
        </p>
        <div className="grid grid-cols-2 gap-2 mt-4.5">
          <button
            className="h-10 px-[18px] border border-[#c2c6d5] rounded-lg bg-white text-[#191b23] text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors hover:bg-[#f3f3fe]"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="h-10 px-[18px] border-0 rounded-lg bg-[#d32f2f] text-white text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors hover:bg-[#b71c1c]"
            type="button"
            onClick={() => onConfirm(review)}
          >
            <FiTrash2 /> Delete Review
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
