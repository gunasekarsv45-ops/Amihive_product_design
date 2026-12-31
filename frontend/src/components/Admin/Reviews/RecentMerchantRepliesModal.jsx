import React from "react";
import { motion } from "framer-motion";
import { FiX, FiMessageSquare } from "react-icons/fi";
import {
  productImages,
  recentReplies as defaultRecentReplies,
} from "./ReviewsShared";

export default function RecentMerchantRepliesModal({
  onClose,
  toast,
  recentReplies = defaultRecentReplies,
  responseRate = null,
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
              Recent Merchant Replies & Responses
            </h2>
            <p className="text-[12.5px] text-[#667085] mt-1 font-medium">
              Customer support responses and review resolutions by staff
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
              Logged Replies
            </span>
            <strong className="block text-base text-[#10172f] mt-0.75 font-extrabold">
              {recentReplies.length} Responses
            </strong>
          </div>
          <div className="bg-[#f3fbf6] border border-[#d4f3e1] rounded-[9px] p-[10px_14px]">
            <span className="text-[10.5px] text-[#16a34a] font-bold uppercase block">
              Response Rate
            </span>
            <strong className="block text-base text-[#16a34a] mt-0.75 font-extrabold">
              {responseRate || (recentReplies.length > 0 ? "Active" : "0%")}
            </strong>
          </div>
          <div className="bg-[#f8f8ff] border border-[#ededf8] rounded-[9px] p-[10px_14px]">
            <span className="text-[10.5px] text-[#0056c3] font-bold uppercase block">
              Channel
            </span>
            <strong className="block text-base text-[#0056c3] mt-0.75 font-extrabold">
              Admin Portal
            </strong>
          </div>
        </div>

        {recentReplies.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center text-[#64748b]">
            <FiMessageSquare size={32} className="text-[#a0aec0] mb-2" />
            <p className="text-xs font-semibold m-0">No merchant replies logged yet.</p>
          </div>
        ) : (
          <div className="grid gap-2.5 max-h-[360px] overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {recentReplies.map((item, idx) => (
              <div
                key={item.product || idx}
                className="flex items-start gap-3 p-[12px_14px] border border-[#ededf8] rounded-[10px] bg-white"
              >
                <div className="w-11 h-11 rounded-[6px] overflow-hidden border border-[#dfe4ef] bg-[#f6f7fa] shrink-0 grid place-items-center">
                  {item.image && productImages[item.image] ? (
                    <img
                      src={productImages[item.image]}
                      alt={item.product}
                      className="w-full h-full object-contain"
                    />
                  ) : item.image && item.image.startsWith("http") ? (
                    <img
                      src={item.image}
                      alt={item.product}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FiMessageSquare className="text-[#0056c3]" size={18} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <strong className="text-[13px] font-extrabold text-[#10172f] block truncate">
                    {item.product}
                  </strong>
                  <span className="text-[11px] text-[#667085] block mt-px">
                    {item.meta}
                  </span>
                  <p className="m-[4px_0_0] text-[11.5px] text-[#4b5563] leading-[1.4]">
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-between items-center mt-4.5 pt-3.5 border-t border-[#ededf8] max-md:flex-col max-md:gap-3">
          <span className="text-[11.5px] text-[#16a34a] font-semibold flex items-center gap-1.5">
            <span className="w-1.75 h-1.75 rounded-full bg-[#16a34a] inline-block" />
            Official merchant comments published on product reviews
          </span>
          <button
            className="h-10 px-[18px] border-0 rounded-lg bg-[#fd661d] text-white text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors hover:bg-[#e25510] max-md:w-full"
            type="button"
            onClick={() => {
              toast?.({
                title: "Exported",
                message: "Merchant replies exported to CSV.",
              });
              onClose();
            }}
          >
            Export Replies (CSV)
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
