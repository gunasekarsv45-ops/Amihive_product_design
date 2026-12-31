import React from "react";
import { motion } from "framer-motion";
import { FiX, FiShield } from "react-icons/fi";

export default function ModerationModal({
  reviews = [],
  onClose,
  onPublishFlagged,
}) {
  const flagged = reviews.filter(
    (r) => String(r.status).toUpperCase() === "FLAGGED"
  );
  const pending = reviews.filter(
    (r) => String(r.status).toUpperCase() === "PENDING"
  );
  const published = reviews.filter(
    (r) => String(r.status).toUpperCase() === "PUBLISHED"
  );
  const replied = reviews.filter(
    (r) =>
      r.response === "Replied" ||
      (r.merchantReply && String(r.merchantReply).trim().length > 0)
  );
  const responseRate =
    reviews.length > 0
      ? `${Math.round((replied.length / reviews.length) * 100)}%`
      : "0%";

  return (
    <motion.div
      className="fixed inset-0 z-[110] bg-[#10172f]/45 backdrop-blur-[2px] grid place-items-center p-4 max-md:p-[12px_10px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[min(600px,100%)] max-h-[92vh] max-md:w-[calc(100vw-20px)] max-md:max-h-[86vh] overflow-y-auto p-5 max-md:p-[16px_14px] rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden m-auto"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#ededf8]">
          <h2 className="text-lg font-extrabold text-[#191b23] m-0">Review Moderation Queue</h2>
          <button
            className="w-[34px] h-[34px] border border-[#c2c6d5] rounded-lg bg-white grid place-items-center cursor-pointer text-[#191b23] transition-all hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105 shrink-0"
            type="button"
            onClick={onClose}
            aria-label="Close"
          >
            <FiX size={18} />
          </button>
        </div>
        <div className="my-3 text-[12.5px] text-[#424753] leading-normal">
          This moderation preview contains {pending.length} pending review{pending.length === 1 ? "" : "s"} and{" "}
          {flagged.length} flagged review{flagged.length === 1 ? "" : "s"}. Use the table actions to approve, flag, reply to, or remove reviews.
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="p-2.5 border border-[#ededf8] rounded-lg bg-[#f8f9fc]">
            <span className="block text-[#424753] text-[10.5px]">Pending Approval</span>
            <strong className="block mt-0.75 text-[12.5px] font-bold text-[#191b23]">
              {pending.length.toLocaleString("en-IN")}
            </strong>
          </div>
          <div className="p-2.5 border border-[#ededf8] rounded-lg bg-[#f8f9fc]">
            <span className="block text-[#424753] text-[10.5px]">Flagged Reviews</span>
            <strong className="block mt-0.75 text-[12.5px] font-bold text-[#191b23]">
              {flagged.length.toLocaleString("en-IN")}
            </strong>
          </div>
          <div className="p-2.5 border border-[#ededf8] rounded-lg bg-[#f8f9fc]">
            <span className="block text-[#424753] text-[10.5px]">Published</span>
            <strong className="block mt-0.75 text-[12.5px] font-bold text-[#191b23]">
              {published.length.toLocaleString("en-IN")}
            </strong>
          </div>
          <div className="p-2.5 border border-[#ededf8] rounded-lg bg-[#f8f9fc]">
            <span className="block text-[#424753] text-[10.5px]">Response Rate</span>
            <strong className="block mt-0.75 text-[12.5px] font-bold text-[#191b23]">
              {responseRate}
            </strong>
          </div>
        </div>
        <div className="flex justify-end gap-2.5 mt-5">
          <button
            className="h-10 px-[18px] border border-[#c2c6d5] rounded-lg bg-white text-[#191b23] text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors hover:bg-[#f3f3fe]"
            type="button"
            onClick={onClose}
          >
            Close
          </button>
          <button
            className="h-10 px-[18px] border-0 rounded-lg bg-[#fd661d] text-white text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors hover:bg-[#e25510]"
            type="button"
            onClick={onPublishFlagged}
          >
            <FiShield /> Open Flagged Queue
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
