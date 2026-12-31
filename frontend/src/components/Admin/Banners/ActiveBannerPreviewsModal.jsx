import React from "react";
import { motion } from "framer-motion";
import { FiX, FiDownload, FiImage } from "react-icons/fi";
import { StatusPill } from "./BannersShared";
import { ActiveBannerVisualPreview } from "./ActiveBannersCard";

export default function ActiveBannerPreviewsModal({ banners = [], onClose, toast = () => {} }) {
  const activeBanners = banners.filter((b) => b.status === "Active" || b.status === "Scheduled");
  const liveAvgCtr = activeBanners.length > 0
    ? (activeBanners.reduce((sum, b) => sum + (Number(b.ctr) || 0), 0) / activeBanners.length).toFixed(1)
    : "0.0";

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
            <h2 className="text-[17px] max-md:text-[15px] font-extrabold text-[#10172f] m-0">Active Banner Previews Gallery</h2>
            <div className="text-[11px] text-[#667085] mt-0.5">
              Live aspect ratio previews of all currently running storefront promotional creatives
            </div>
          </div>
          <button className="w-7 h-7 rounded-lg border border-[#ededf8] bg-[#f8f8ff] text-[#424753] grid place-items-center cursor-pointer hover:bg-[#ededf8] transition-colors shrink-0" type="button" onClick={onClose} title="Close" aria-label="Close">
            <FiX size={16} />
          </button>
        </div>

        <div className="grid grid-cols-3 max-md:grid-cols-1 gap-2.5 mb-3.5">
          <div className="p-2.5 rounded-lg bg-[#f8faff] border border-[#ededf8]">
            <span className="text-[10.5px] text-[#667085] font-bold uppercase">
              Active Live
            </span>
            <strong className="block text-[16px] text-[#10172f] mt-[3px] font-extrabold">
              {activeBanners.length} Banners
            </strong>
          </div>
          <div className="p-2.5 rounded-lg bg-[#f3fbf6] border border-[#d4f3e1]">
            <span className="text-[10.5px] text-[#16a34a] font-bold uppercase">
              Coverage
            </span>
            <strong className="block text-[16px] text-[#16a34a] mt-[3px] font-extrabold">
              Desktop & Mobile
            </strong>
          </div>
          <div className="p-2.5 rounded-lg bg-[#f8f8ff] border border-[#ededf8]">
            <span className="text-[10.5px] text-[#0056c3] font-bold uppercase">
              Live Avg CTR
            </span>
            <strong className="block text-[16px] text-[#0056c3] mt-[3px] font-extrabold">
              {liveAvgCtr}%
            </strong>
          </div>
        </div>

        <div className="grid grid-cols-2 max-[600px]:grid-cols-1 gap-3 max-h-[420px] max-md:max-h-[360px] overflow-y-auto pr-1">
          {activeBanners.length === 0 ? (
            <div className="col-span-2 max-[600px]:col-span-1 py-12 text-center text-[#667085] text-xs font-semibold border border-dashed border-[#ededf8] rounded-xl">
              No active or scheduled banners to preview.
            </div>
          ) : (
            activeBanners.map((b) => {
              return (
                <div key={b.id} className="border border-[#ededf8] rounded-[10px] p-2.5 bg-white">
                  <div
                    className="w-full rounded-lg overflow-hidden border border-[#dfe4ef] bg-[#f8f9fc] flex items-center justify-center"
                    style={{ aspectRatio: "1.6/1" }}
                  >
                    <ActiveBannerVisualPreview banner={b} />
                  </div>
                  <div className="mt-2">
                    <div className="flex justify-between items-center gap-1.5">
                      <strong className="text-[12.5px] font-bold text-[#10172f]">{b.name}</strong>
                      <StatusPill status={b.status} />
                    </div>
                    <div className="text-[11px] text-[#667085] mt-[3px]">
                      {b.placement} · {b.device}
                    </div>
                    <div className="text-[10.5px] text-[#0056c3] font-bold mt-1">
                      {b.schedule}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#ededf8] mt-3.5 flex-wrap">
          <span className="flex items-center gap-1.5 text-[11px] text-[#64748b] font-medium">
            <span className="w-[7px] h-[7px] rounded-full bg-[#16a34a] inline-block" />
            Storefront preview rendering live
          </span>
          <div className="flex items-center gap-2 max-md:w-full max-md:justify-end">
            <button className="h-9 px-3.5 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] text-[12px] font-bold cursor-pointer hover:bg-[#f8f8ff] transition-colors" type="button" onClick={onClose}>
              Close
            </button>
            <button
              className="h-9 px-3.5 rounded-lg border-0 bg-[#fd661d] text-white text-[12px] font-extrabold cursor-pointer hover:bg-[#e25510] shadow-[0_4px_10px_rgba(253,102,29,0.25)] flex items-center gap-1.5 transition-colors"
              type="button"
              onClick={() => {
                toast("Active banners gallery exported.");
                onClose();
              }}
            >
              <FiDownload /> Export CSV
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
