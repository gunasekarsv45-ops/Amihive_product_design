import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { FiX, FiDownload, FiLayout } from "react-icons/fi";
import { PlacementIcon, computePlacementSummary } from "./BannersShared";

export default function PlacementSummaryModal({
  banners = [],
  placementSummary = null,
  onClose,
  toast = () => {},
}) {
  const dynamicPlacements = useMemo(() => {
    if (placementSummary && placementSummary.length > 0) return placementSummary;
    return computePlacementSummary(banners);
  }, [banners, placementSummary]);

  const totalActiveSlots = dynamicPlacements.filter(
    (p) => p.activeBanners > 0
  ).length;

  const totalBannersTracked = banners.length;

  return (
    <motion.div
      className="fixed inset-0 z-[110] bg-[#10172f]/45 backdrop-blur-[2px] grid place-items-center p-4 max-md:p-[12px_10px] box-border"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[min(680px,100%)] max-h-[90vh] max-md:w-[calc(100vw-20px)] max-md:max-h-[88vh] overflow-y-auto p-[20px_22px] max-md:p-[16px_14px] rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] box-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden m-auto"
        initial={{ y: 16, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 16, scale: 0.96 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#ededf8] mb-3.5">
          <div>
            <h2 className="text-[17px] max-md:text-[15px] font-extrabold text-[#10172f] m-0">Banner Placement Summary & Slot Audit</h2>
            <div className="text-[11px] text-[#667085] mt-0.5">
              Comprehensive performance, traffic volume, and CTR breakdown across all page slots
            </div>
          </div>
          <button className="w-7 h-7 rounded-lg border border-[#ededf8] bg-[#f8f8ff] text-[#424753] grid place-items-center cursor-pointer hover:bg-[#ededf8] transition-colors shrink-0" type="button" onClick={onClose} title="Close" aria-label="Close">
            <FiX size={16} />
          </button>
        </div>

        <div className="grid grid-cols-3 max-md:grid-cols-1 gap-2.5 mb-3.5">
          <div className="p-2.5 rounded-lg bg-[#f8faff] border border-[#ededf8]">
            <span className="text-[10.5px] text-[#667085] font-bold uppercase">
              Tracked Slots
            </span>
            <strong className="block text-[16px] text-[#10172f] mt-[3px] font-extrabold">
              {dynamicPlacements.length} Locations
            </strong>
          </div>
          <div className="p-2.5 rounded-lg bg-[#f3fbf6] border border-[#d4f3e1]">
            <span className="text-[10.5px] text-[#16a34a] font-bold uppercase">
              Active Slots
            </span>
            <strong className="block text-[16px] text-[#16a34a] mt-[3px] font-extrabold">
              {totalActiveSlots} Running
            </strong>
          </div>
          <div className="p-2.5 rounded-lg bg-[#f8f8ff] border border-[#ededf8]">
            <span className="text-[10.5px] text-[#0056c3] font-bold uppercase">
              Banners Assigned
            </span>
            <strong className="block text-[16px] text-[#0056c3] mt-[3px] font-extrabold">
              {totalBannersTracked} Banners
            </strong>
          </div>
        </div>

        {dynamicPlacements.length > 0 ? (
          <div className="flex flex-col gap-2 max-h-[420px] max-md:max-h-[360px] overflow-y-auto pr-1">
            {dynamicPlacements.map((item) => (
              <div
                key={item.id || item.label}
                className="p-[14px_16px] border border-[#ededf8] rounded-[10px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
              >
                <div className="flex items-start justify-between gap-2.5 flex-wrap">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-[34px] h-[34px] rounded-lg grid place-items-center text-[16px] shrink-0"
                      style={{ color: item.color }}
                    >
                      <PlacementIcon type={item.icon} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <strong className="text-[14px] font-extrabold text-[#10172f]">{item.label}</strong>
                        <span
                          className="text-[10.5px] font-extrabold px-[7px] py-0.5 rounded-full"
                          style={{
                            background: item.activeBanners > 0 ? "#e6f6ec" : "#ededf8",
                            color: item.activeBanners > 0 ? "#0b6b1d" : "#667085",
                          }}
                        >
                          {item.status}
                        </span>
                      </div>
                      <div className="text-[11.5px] text-[#667085] mt-0.5">
                        {item.dimension} · {item.page}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <div className="text-[10px] text-[#667085] font-bold uppercase">Active Banners</div>
                      <strong className="text-[13px] text-[#10172f] font-extrabold">{item.activeBanners}</strong>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#667085] font-bold uppercase">Fill Rate</div>
                      <strong className="text-[13px] text-[#16a34a] font-extrabold">{item.fillRate}</strong>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 px-4 text-center text-[#667085]">
            <div className="w-12 h-12 rounded-full bg-[#f8faff] text-[#667085] grid place-items-center mx-auto mb-3">
              <FiLayout size={22} />
            </div>
            <strong className="block text-sm text-[#10172f]">No Placements Configured</strong>
            <p className="text-xs text-[#667085] mt-1 max-w-[280px] mx-auto">
              Storefront placement slots and fill rates will appear here once banners are assigned.
            </p>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#ededf8] mt-3.5 flex-wrap">
          <span className="text-[11.5px] text-[#16a34a] font-semibold flex items-center gap-1.5">
            <span className="w-[7px] h-[7px] rounded-full bg-[#16a34a] inline-block" />
            Slot audits reflect configured storefront layout
          </span>
          <button
            className="h-9 px-3.5 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] text-[12px] font-extrabold cursor-pointer hover:bg-[#f3f3fe] transition-colors"
            type="button"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
