import React from "react";
import { motion } from "framer-motion";
import { FiX, FiAward, FiDownload } from "react-icons/fi";

export default function TopPerformingCouponsModal({
  onClose,
  toast,
  topList = [],
}) {
  const hasItems = Array.isArray(topList) && topList.length > 0;

  const totalRedemptions = topList.reduce(
    (sum, item) => sum + (Number(item.redeemed) || 0),
    0
  );

  const topCampaign = hasItems ? topList[0] : null;

  const activeCount = topList.filter(
    (c) => String(c.status).toLowerCase() === "active"
  ).length;

  return (
    <motion.div
      className="fixed inset-0 z-[110] bg-[#10172f]/45 backdrop-blur-[2px] grid place-items-center p-4 max-md:p-[12px_10px] box-border"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[min(640px,100%)] max-h-[90vh] max-md:w-[calc(100vw-20px)] max-md:max-h-[88vh] overflow-y-auto p-[20px_22px] max-md:p-[16px_14px] rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] border border-[#dfe4ef] box-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden m-auto"
        initial={{ y: 16, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 16, scale: 0.96 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#ededf8] mb-3.5">
          <div>
            <h2 className="text-[18px] max-md:text-[16px] font-extrabold text-[#10172f] m-0">
              Top Performing Coupons
            </h2>
            <p className="text-xs text-[#667085] mt-1 font-medium">
              Ranked redemption volume, conversion percentage, and capacity fill
            </p>
          </div>
          <button
            className="w-7 h-7 rounded-lg border border-[#ededf8] bg-[#f8f8ff] text-[#424753] grid place-items-center cursor-pointer hover:bg-[#ededf8] transition-colors shrink-0"
            type="button"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            <FiX size={18} />
          </button>
        </div>

        <div className="grid grid-cols-3 max-md:grid-cols-1 gap-2.5 mb-3.5">
          <div className="p-2.5 rounded-lg bg-[#f8faff] border border-[#ededf8]">
            <span className="block text-[10.5px] font-bold text-[#667085] uppercase">Total Redemptions</span>
            <strong className="block text-[16px] font-extrabold text-[#10172f] mt-[3px]">
              {totalRedemptions.toLocaleString("en-IN")} Uses
            </strong>
          </div>
          <div
            className="p-2.5 rounded-lg border"
            style={{ background: "#f3fbf6", borderColor: "#d4f3e1" }}
          >
            <span className="block text-[10.5px] font-bold uppercase text-[#16a34a]">Top Campaign</span>
            <strong className="block text-[16px] font-extrabold mt-[3px] text-[#16a34a] truncate">
              {topCampaign ? `${topCampaign.code} (${topCampaign.redeemed})` : "None"}
            </strong>
          </div>
          <div className="p-2.5 rounded-lg bg-[#f8faff] border border-[#ededf8]">
            <span className="block text-[10.5px] font-bold uppercase text-[#0056c3]">Active Coupons</span>
            <strong className="block text-[16px] font-extrabold mt-[3px] text-[#0056c3]">
              {activeCount} Active
            </strong>
          </div>
        </div>

        {hasItems ? (
          <div className="flex flex-col gap-2 max-h-[380px] overflow-y-auto pr-1">
            {topList.map((item) => (
              <div
                key={item.code}
                className="flex items-center gap-3 p-[12px_14px] border border-[#ededf8] rounded-[10px] bg-white"
              >
                <div
                  className="w-8 h-8 rounded-lg bg-[#e7efff] border border-[#dfe4ef] text-[#0056c3] grid place-items-center text-[13px] font-extrabold shrink-0"
                >
                  {item.rank}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <strong className="text-[13px] font-extrabold text-[#10172f]">
                      {item.code}
                    </strong>
                    <span className="text-[11px] text-[#667085] truncate">
                      · {item.name}
                    </span>
                  </div>
                  <div className="text-[11.5px] text-[#0056c3] font-bold mt-0.5">
                    {item.discount}
                  </div>
                </div>
                <div className="text-right">
                  <strong className="block text-[12.5px] font-extrabold text-[#10172f]">
                    {item.redeemed.toLocaleString()} Uses
                  </strong>
                  <small className="block text-[10.5px] text-[#16a34a] font-bold mt-px">
                    Fill: {item.rate || "—"}
                  </small>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 px-4 text-center text-[#667085]">
            <div className="w-12 h-12 rounded-full bg-[#f8faff] text-[#0056c3] grid place-items-center mx-auto mb-3">
              <FiAward size={22} />
            </div>
            <strong className="block text-sm text-[#10172f]">No Performance Data</strong>
            <p className="text-xs text-[#667085] mt-1 max-w-[280px] mx-auto">
              Coupons will appear here ranked by total redemption count once customer orders use them.
            </p>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#ededf8] mt-3.5 flex-wrap">
          <span className="text-[11.5px] text-[#16a34a] font-semibold flex items-center gap-1.5">
            <span className="w-[7px] h-[7px] rounded-full bg-[#16a34a] inline-block" />
            Rankings derived from order redemptions
          </span>
          {hasItems && (
            <button
              className="h-9 px-3.5 rounded-lg border-0 bg-[#fd661d] text-white text-[12px] font-extrabold cursor-pointer hover:bg-[#e05512] shadow-[0_4px_10px_rgba(253,102,29,0.25)] flex items-center gap-1.5 transition-colors"
              type="button"
              onClick={() => {
                toast?.("Top performing coupons exported.");
                onClose();
              }}
            >
              <FiDownload size={14} /> Export Rankings (CSV)
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
