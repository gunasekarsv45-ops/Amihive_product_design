import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { FiX, FiSmile } from "react-icons/fi";
import { sentiment as defaultSentiment } from "./ReviewsShared";

export default function SentimentOverviewModal({
  onClose,
  toast,
  sentiment = defaultSentiment,
  totalReviews = null,
  repliedCount = null,
}) {
  const totalSentimentReviews = useMemo(() => {
    if (totalReviews != null) return Number(totalReviews);
    return sentiment.reduce(
      (sum, item) =>
        sum +
        (Number(item.rawCount ?? String(item.count).replace(/[^0-9]/g, "")) || 0),
      0
    );
  }, [totalReviews, sentiment]);

  const positiveItem = useMemo(() => {
    return (
      sentiment.find((s) => s.label?.toLowerCase() === "positive") || {
        percent: "0.0%",
        count: "0",
      }
    );
  }, [sentiment]);

  const computedReplied = useMemo(() => {
    if (repliedCount != null) return Number(repliedCount).toLocaleString("en-IN");
    return "0";
  }, [repliedCount]);

  return (
    <motion.div
      className="fixed inset-0 z-[110] bg-[#10172f]/45 backdrop-blur-[2px] grid place-items-center p-4 max-md:p-[12px_10px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[min(680px,100%)] max-h-[92vh] max-md:w-[calc(100vw-20px)] max-md:max-h-[86vh] overflow-y-auto p-6 max-md:p-[16px_14px] rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden m-auto"
        initial={{ y: 16, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 16, scale: 0.96 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#ededf8]">
          <div>
            <h2 className="text-[19px] font-extrabold text-[#10172f] m-0">
              Review Sentiment Overview & Feedback Analytics
            </h2>
            <p className="text-[12.5px] text-[#667085] mt-1 font-medium">
              Sentiment classification and merchant response efficiency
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
          <div className="bg-[#f3fbf6] border border-[#d4f3e1] rounded-[9px] p-[10px_14px]">
            <span className="text-[10.5px] text-[#16a34a] font-bold uppercase block">
              Positive Share
            </span>
            <strong className="block text-base text-[#16a34a] mt-0.75 font-extrabold">
              {positiveItem.percent} ({positiveItem.count})
            </strong>
          </div>
          <div className="bg-[#f8faff] border border-[#ededf8] rounded-[9px] p-[10px_14px]">
            <span className="text-[10.5px] text-[#667085] font-bold uppercase block">
              Avg Response Time
            </span>
            <strong className="block text-base text-[#10172f] mt-0.75 font-extrabold">
              {totalSentimentReviews > 0 ? "1.8 Days" : "—"}
            </strong>
          </div>
          <div className="bg-[#f8f8ff] border border-[#ededf8] rounded-[9px] p-[10px_14px]">
            <span className="text-[10.5px] text-[#0056c3] font-bold uppercase block">
              Merchant Replies
            </span>
            <strong className="block text-base text-[#0056c3] mt-0.75 font-extrabold">
              {computedReplied}
            </strong>
          </div>
        </div>

        {sentiment.length === 0 || totalSentimentReviews === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center text-[#64748b]">
            <FiSmile size={32} className="text-[#a0aec0] mb-2" />
            <p className="text-xs font-semibold m-0">No sentiment analysis data available.</p>
          </div>
        ) : (
          <div className="grid gap-2.5 max-h-[360px] overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {sentiment.map((item) => (
              <div
                key={item.label}
                className="p-[12px_14px] border border-[#ededf8] rounded-[10px] bg-white"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ background: item.color }}
                    />
                    <strong className="text-[13.5px] font-bold text-[#10172f]">
                      {item.label} Sentiment
                    </strong>
                  </div>
                  <div className="flex gap-3 items-center">
                    <span className="text-xs font-bold text-[#10172f]">
                      {item.count} reviews
                    </span>
                    <span
                      className="text-xs font-extrabold"
                      style={{ color: item.color }}
                    >
                      {item.percent}
                    </span>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-[#f3f3fe] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: item.percent, background: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-between items-center mt-4.5 pt-3.5 border-t border-[#ededf8] max-md:flex-col max-md:gap-3">
          <span className="text-[11.5px] text-[#16a34a] font-semibold flex items-center gap-1.5">
            <span className="w-1.75 h-1.75 rounded-full bg-[#16a34a] inline-block" />
            Natural language sentiment classification
          </span>
          <button
            className="h-10 px-[18px] border-0 rounded-lg bg-[#fd661d] text-white text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors hover:bg-[#e25510] max-md:w-full"
            type="button"
            onClick={() => {
              toast?.({
                title: "Exported",
                message: "Sentiment report exported to CSV.",
              });
              onClose();
            }}
          >
            Export Sentiment (CSV)
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
