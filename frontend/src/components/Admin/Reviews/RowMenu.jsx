import React from "react";
import { motion } from "framer-motion";

export default function RowMenu({
  review,
  onView,
  onApprove,
  onFlag,
  onReject,
  onReply,
  onDelete,
  onClose,
  dropUp = false,
}) {
  return (
    <motion.div
      className={`absolute right-0 ${
        dropUp ? "bottom-[38px]" : "top-9"
      } w-40 z-[9999] p-1.5 border border-[#c2c6d5] rounded-lg bg-white shadow-[0_12px_28px_rgba(25,27,35,0.18)] flex flex-col gap-0.5`}
      initial={{ opacity: 0, y: dropUp ? 5 : -5 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: dropUp ? 5 : -5 }}
    >
      <button
        type="button"
        className="w-full h-8 px-2.5 border-0 rounded-[6px] bg-transparent text-left text-xs font-semibold text-[#191b23] cursor-pointer transition-colors hover:bg-[#f5f7fb] hover:text-[#0056c3]"
        onClick={() => {
          onView(review);
          onClose();
        }}
      >
        View details
      </button>
      {review.status !== "Published" && (
        <button
          type="button"
          className="w-full h-8 px-2.5 border-0 rounded-[6px] bg-transparent text-left text-xs font-semibold text-[#191b23] cursor-pointer transition-colors hover:bg-[#f5f7fb] hover:text-[#0056c3]"
          onClick={() => {
            onApprove(review.id);
            onClose();
          }}
        >
          Publish review
        </button>
      )}
      {review.status !== "Flagged" && (
        <button
          type="button"
          className="w-full h-8 px-2.5 border-0 rounded-[6px] bg-transparent text-left text-xs font-semibold text-[#191b23] cursor-pointer transition-colors hover:bg-[#f5f7fb] hover:text-[#0056c3]"
          onClick={() => {
            onFlag(review.id);
            onClose();
          }}
        >
          Flag review
        </button>
      )}
      {review.status !== "Rejected" && onReject && (
        <button
          type="button"
          className="w-full h-8 px-2.5 border-0 rounded-[6px] bg-transparent text-left text-xs font-semibold text-[#b91c1c] cursor-pointer transition-colors hover:bg-[#fee2e2]"
          onClick={() => {
            onReject(review.id);
            onClose();
          }}
        >
          Reject review
        </button>
      )}
      <button
        type="button"
        className="w-full h-8 px-2.5 border-0 rounded-[6px] bg-transparent text-left text-xs font-semibold text-[#191b23] cursor-pointer transition-colors hover:bg-[#f5f7fb] hover:text-[#0056c3]"
        onClick={() => {
          onReply(review);
          onClose();
        }}
      >
        Reply
      </button>
      <button
        type="button"
        className="w-full h-8 px-2.5 border-0 rounded-[6px] bg-transparent text-left text-xs font-semibold text-[#d32f2f] cursor-pointer transition-colors hover:bg-[#ffe8eb]"
        onClick={() => {
          onDelete(review);
          onClose();
        }}
      >
        Delete review
      </button>
    </motion.div>
  );
}
