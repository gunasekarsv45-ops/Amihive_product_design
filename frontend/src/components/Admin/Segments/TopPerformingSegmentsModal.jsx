import React from "react";
import { motion } from "framer-motion";
import { FiX, FiTrendingUp } from "react-icons/fi";

export default function TopPerformingSegmentsModal({
  onClose,
  topSegments = [],
  toast = () => {},
}) {
  return (
    <div
      className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[1100] flex items-center justify-center p-4 max-[650px]:p-[12px_10px] box-border font-['Manrope',system-ui,sans-serif]"
      onClick={onClose}
    >
      <motion.div
        className="w-[95%] max-w-[660px] max-[650px]:w-[calc(100vw-20px)] max-[650px]:max-w-full p-[22px_24px] max-[650px]:p-[16px_12px] max-h-[88vh] max-[650px]:max-h-[86vh] flex flex-col rounded-[14px] max-[650px]:rounded-xl bg-white shadow-[0_20px_50px_rgba(0,0,0,0.2)] m-auto box-border"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center pb-3 border-b border-[#edf0f6]">
          <div>
            <h2 className="text-lg font-extrabold text-[#10172f] m-0">
              Top Performing Segments
            </h2>
            <p className="text-xs text-[#667085] mt-1 font-medium">
              Ranked by campaign open rates, customer engagement & generated revenue
            </p>
          </div>
          <button
            type="button"
            className="w-[34px] h-[34px] border border-[#dfe4ef] rounded-lg bg-[#f8faff] text-[#667085] grid place-items-center cursor-pointer p-0 transition-all duration-200 hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105 active:scale-105"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Quick summary metrics */}
        <div className="grid grid-cols-2 max-[650px]:grid-cols-2 gap-2.5 max-[650px]:gap-1.5 my-3.5 max-[650px]:my-3">
          <div className="bg-[#f8faff] border border-[#ededf8] rounded-[9px] p-[10px_14px] max-[650px]:p-[8px_6px] max-[650px]:text-center">
            <span className="text-[10.5px] max-[650px]:text-[8.5px] text-[#667085] font-bold uppercase tracking-wider block">
              Ranked
            </span>
            <strong className="block text-base max-[650px]:text-[13px] text-[#10172f] mt-[3px] font-extrabold">
              {topSegments.length} Segment{topSegments.length === 1 ? "" : "s"}
            </strong>
          </div>
          <div className="bg-[#f3fbf6] border border-[#d4f3e1] rounded-[9px] p-[10px_14px] max-[650px]:p-[8px_6px] max-[650px]:text-center">
            <span className="text-[10.5px] max-[650px]:text-[8.5px] text-[#16a34a] font-bold uppercase tracking-wider block">
              Metric Basis
            </span>
            <strong className="block text-base max-[650px]:text-[13px] text-[#16a34a] mt-[3px] font-extrabold">
              Engagement
            </strong>
          </div>
        </div>

        {/* Detailed Ranked List */}
        <div className="flex-1 overflow-y-auto grid gap-2.5 pr-1 max-h-[380px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {topSegments.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center text-[#667085]">
              <FiTrendingUp size={28} className="text-[#a0aec0] mb-2" />
              <p className="text-xs font-semibold m-0">No performance metrics recorded yet.</p>
            </div>
          ) : (
            topSegments.map((item, idx) => {
              const name = item.name || item.segmentName || `Segment #${idx + 1}`;
              const badge = item.badge || item.rank || `#${idx + 1}`;
              const openRate = item.open || (item.openRate != null ? `${item.openRate}%` : "—");
              const revenue = item.revenueFormatted || (typeof item.revenue === "number" ? `₹${item.revenue.toLocaleString("en-IN")}` : (item.revenue || "₹0"));
              const members = item.members || (item.customerCount != null ? Number(item.customerCount).toLocaleString("en-IN") : "0");
              const growth = item.growth || (item.growthPercentage != null ? `+${item.growthPercentage}%` : "");

              return (
                <div
                  key={item.id || item.segmentId || idx}
                  className="flex items-center gap-3 max-[650px]:gap-2 p-[12px_14px] max-[650px]:p-[10px_8px] border border-[#ededf8] rounded-xl bg-white hover:bg-[#f8faff] hover:border-[#c2c6d5] transition-all duration-200"
                >
                  <div className="w-10 h-10 border border-[#dfe4ef] bg-[#e7efff] text-[#0056c3] rounded-lg grid place-items-center text-xs font-extrabold shrink-0">
                    {badge}
                  </div>
                  <div className="flex-1 min-w-0">
                    <strong className="text-[13px] font-bold text-[#10172f] block truncate">{name}</strong>
                    <div className="flex gap-2.5 max-[650px]:gap-1.5 mt-0.5 flex-wrap text-[11px] text-[#667085]">
                      <span>Open: {openRate}</span>
                      <span>·</span>
                      <span>Audience: {members}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <strong className="block text-[13px] max-[650px]:text-xs text-[#191b23] font-extrabold">{revenue}</strong>
                    {growth && (
                      <span className="block text-[10.5px] max-[650px]:text-[9.5px] text-[#16a34a] font-bold mt-px">
                        {growth}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end items-center mt-4 pt-3.5 border-t border-[#edf0f6] gap-2.5">
          <button
            type="button"
            className="h-[38px] px-4 rounded-lg text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 border-0 bg-[#0056c3] hover:bg-[#00449d] text-white"
            onClick={onClose}
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
}
