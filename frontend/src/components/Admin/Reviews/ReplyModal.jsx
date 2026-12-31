import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiX, FiMessageSquare } from "react-icons/fi";

export default function ReplyModal({
  review,
  onClose,
  onSave,
  isSubmitting = false,
}) {
  const [reply, setReply] = useState(review?.merchantReply || "");

  if (!review) return null;

  return (
    <motion.div
      className="fixed inset-0 z-[110] bg-[#10172f]/45 backdrop-blur-[2px] grid place-items-center p-4 max-md:p-[12px_10px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        className="w-[min(600px,100%)] max-h-[92vh] max-md:w-[calc(100vw-20px)] max-md:max-h-[86vh] overflow-y-auto p-5 max-md:p-[16px_14px] rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden m-auto"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          if (reply.trim() && !isSubmitting) onSave(review.id, reply.trim());
        }}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#ededf8]">
          <h2 className="text-lg font-extrabold text-[#191b23] m-0">
            Reply to {review.reviewer}
          </h2>
          <button
            className="w-[34px] h-[34px] border border-[#c2c6d5] rounded-lg bg-white grid place-items-center cursor-pointer text-[#191b23] transition-all hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105 shrink-0"
            type="button"
            onClick={onClose}
            aria-label="Close"
          >
            <FiX size={18} />
          </button>
        </div>
        <div className="my-3 text-xs text-[#424753]">
          <strong className="text-[#191b23]">{review.product}</strong> · {review.title}
        </div>
        <label className="flex flex-col gap-1.5 mt-3.5">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-[#191b23]">Merchant Reply</span>
            <span className="text-[11px] text-[#64748b]">
              {reply.length}/255
            </span>
          </div>
          <textarea
            className="w-full min-h-[110px] p-2.5 border border-[#c2c6d5] rounded-lg outline-0 text-[12.5px] resize-y font-inherit text-[#191b23] placeholder:text-[#424753]/60 focus:border-[#0056c3] disabled:opacity-60"
            value={reply}
            maxLength={255}
            disabled={isSubmitting}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Write a helpful, professional response (max 255 chars)..."
          />
        </label>
        <div className="flex justify-end gap-2.5 mt-5">
          <button
            className="h-10 px-[18px] border border-[#c2c6d5] rounded-lg bg-white text-[#191b23] text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors hover:bg-[#f3f3fe] disabled:opacity-50"
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="h-10 px-[18px] border-0 rounded-lg bg-[#fd661d] text-white text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors hover:bg-[#e25510] disabled:opacity-50 disabled:cursor-not-allowed"
            type="submit"
            disabled={isSubmitting || !reply.trim()}
          >
            <FiMessageSquare /> {isSubmitting ? "Saving..." : "Save Reply"}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
