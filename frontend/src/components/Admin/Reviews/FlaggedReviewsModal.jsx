import React from "react";
import { motion } from "framer-motion";
import { FiX, FiFlag } from "react-icons/fi";
import RatingStars from "./RatingStars";
import { recentFlagged as defaultRecentFlagged } from "./ReviewsShared";

export default function FlaggedReviewsModal({
  onClose,
  toast,
  recentFlagged = defaultRecentFlagged,
}) {
  return (
    <motion.div
      className="fixed inset-0 z-[110] bg-[#10172f]/45 backdrop-blur-[2px] grid place-items-center p-4 max-md:p-[12px_10px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[min(700px,100%)] max-h-[92vh] max-md:w-[calc(100vw-20px)] max-md:max-h-[86vh] overflow-y-auto p-6 max-md:p-[16px_14px] rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden m-auto"
        initial={{ y: 16, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 16, scale: 0.96 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#ededf8]">
          <div>
            <h2 className="text-[19px] font-extrabold text-[#10172f] m-0">
              Recent Flagged Reviews Queue
            </h2>
            <p className="text-[12.5px] text-[#667085] mt-1 font-medium">
              Customer reviews requiring moderation, response, or escalations
            </p>
          </div>
          <button
            className="w-[34px] h-[34px] border border-[#c2c6d5] rounded-lg bg-white grid place-items-center cursor-pointer text-[#191b23] transition-all hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105 shrink-0"
            type="button"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            <FiX size={18} />
          </button>
        </div>

        <div className="grid grid-cols-3 max-md:grid-cols-1 gap-2.5 my-3.5">
          <div className="bg-[#f8faff] border border-[#ededf8] rounded-[9px] p-[10px_14px]">
            <span className="text-[10.5px] text-[#667085] font-bold uppercase block">
              Queue Size
            </span>
            <strong className="block text-base text-[#10172f] mt-0.75 font-extrabold">
              {recentFlagged.length} Flagged
            </strong>
          </div>
          <div className="bg-[#fff5f5] border border-[#fed7d7] rounded-[9px] p-[10px_14px]">
            <span className="text-[10.5px] text-[#e5484d] font-bold uppercase block">
              Action Priority
            </span>
            <strong className="block text-base text-[#e5484d] mt-0.75 font-extrabold">
              {recentFlagged.length > 0 ? "High (24h SLA)" : "Normal"}
            </strong>
          </div>
          <div className="bg-[#f8f8ff] border border-[#ededf8] rounded-[9px] p-[10px_14px]">
            <span className="text-[10.5px] text-[#0056c3] font-bold uppercase block">
              Status
            </span>
            <strong className="block text-base text-[#0056c3] mt-0.75 font-extrabold">
              {recentFlagged.length > 0 ? "Pending Action" : "Clear"}
            </strong>
          </div>
        </div>

        {recentFlagged.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center text-[#64748b]">
            <FiFlag size={32} className="text-[#a0aec0] mb-2" />
            <p className="text-xs font-semibold m-0">No flagged reviews in moderation queue.</p>
          </div>
        ) : (
          <div className="grid gap-2.5 max-h-[360px] overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {recentFlagged.map((item, idx) => (
              <div
                key={item.id || `${item.name}-${item.product}-${idx}`}
                className="flex items-center gap-3 p-[12px_14px] border border-[#ededf8] rounded-[10px] bg-white"
              >
                <div className="w-[34px] h-[34px] rounded-lg bg-[#e7efff] border border-[#dfe4ef] text-[#0056c3] grid place-items-center text-xs font-extrabold shrink-0">
                  {item.initials || "U"}
                </div>
                <div className="flex-1 min-w-0">
                  <strong className="text-[13px] font-extrabold text-[#10172f] block truncate">
                    {item.name}
                  </strong>
                  <span className="text-[11px] text-[#667085] block truncate mt-0.5">
                    Product: {item.product}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <RatingStars rating={item.rating} compact />
                  <small className="block text-[10.5px] text-[#667085] mt-0.5">
                    {item.date}
                  </small>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-between items-center mt-4.5 pt-3.5 border-t border-[#ededf8] max-md:flex-col max-md:gap-3">
          <span className="text-[11.5px] text-[#667085] font-semibold flex items-center gap-1.5">
            <span className="w-1.75 h-1.75 rounded-full bg-[#fd661d] inline-block" />
            Flagged items are prioritized for prompt customer escalation
          </span>
          <button
            className="h-10 px-[18px] border-0 rounded-lg bg-[#fd661d] text-white text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors hover:bg-[#e25510] max-md:w-full"
            type="button"
            onClick={() => {
              toast?.({
                title: "Exported",
                message: "Flagged review queue exported to CSV.",
              });
              onClose();
            }}
          >
            Export Queue (CSV)
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
