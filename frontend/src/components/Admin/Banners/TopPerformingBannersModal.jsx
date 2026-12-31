import React from "react";
import { motion } from "framer-motion";
import { FiX, FiDownload, FiImage } from "react-icons/fi";
import { ctrTone, StatusPill } from "./BannersShared";

export default function TopPerformingBannersModal({ banners = [], onClose, toast = () => {} }) {
  const totalClicks = banners.reduce((sum, b) => sum + (Number(b.clicks) || 0), 0);
  const avgCtr = banners.length > 0 
    ? (banners.reduce((sum, b) => sum + (Number(b.ctr) || 0), 0) / banners.length).toFixed(1)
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
        <div className="flex items-center justify-between pb-3 border-b border-[#ededf8] gap-3">
          <div>
            <h2 className="m-0 text-lg font-extrabold text-[#191b23]">Top Performing Banners</h2>
            <div style={{ fontSize: 11, color: "#667085", marginTop: 2 }}>
              Ranked by Click-Through Rate (CTR), impressions, and user engagement
            </div>
          </div>
          <button
            className="w-8 h-8 border border-[#c2c6d5] rounded-lg bg-white grid place-items-center cursor-pointer text-[#191b23] p-0 shrink-0 transition-all duration-200 hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105 active:scale-105"
            type="button"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            <FiX size={16} />
          </button>
        </div>

        <div className="grid grid-cols-3 max-md:grid-cols-1 gap-2.5 max-md:gap-2 my-3.5 max-md:my-3">
          <div className="rounded-[9px] p-[10px_14px] bg-[#f8faff] border border-[#ededf8]">
            <span style={{ fontSize: 10.5, color: "#667085", fontWeight: 700, textTransform: "uppercase" }}>
              Ranked
            </span>
            <strong style={{ display: "block", fontSize: 16, color: "#10172f", marginTop: 3, fontWeight: 800 }}>
              {banners.length} Banners
            </strong>
          </div>
          <div className="rounded-[9px] p-[10px_14px] bg-[#f3fbf6] border border-[#d4f3e1]">
            <span style={{ fontSize: 10.5, color: "#16a34a", fontWeight: 700, textTransform: "uppercase" }}>
              Average CTR
            </span>
            <strong style={{ display: "block", fontSize: 16, color: "#16a34a", marginTop: 3, fontWeight: 800 }}>
              {avgCtr}%
            </strong>
          </div>
          <div className="rounded-[9px] p-[10px_14px] bg-[#f8f8ff] border border-[#ededf8]">
            <span style={{ fontSize: 10.5, color: "#0056c3", fontWeight: 700, textTransform: "uppercase" }}>
              Total Clicks
            </span>
            <strong style={{ display: "block", fontSize: 16, color: "#0056c3", marginTop: 3, fontWeight: 800 }}>
              {totalClicks.toLocaleString()}
            </strong>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto grid gap-2.5 pr-1 max-h-[360px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {banners.length === 0 ? (
            <div className="py-12 text-center text-[#667085] text-xs font-semibold border border-dashed border-[#ededf8] rounded-xl">
              No top performing banners recorded yet.
            </div>
          ) : (
            banners.map((b, index) => {
              const bannerImg = (b.imageUrl ? b.imageUrl.split(";")[0] : null) || b.customPreview || b.image;
              return (
                <div key={b.id || index} className="flex items-center max-md:flex-wrap gap-3.5 max-md:gap-2.5 p-[12px_14px] border border-[#ededf8] rounded-xl bg-white transition-colors duration-150 hover:bg-[#f8faff]">
                  <div
                    style={{
                      width: 56,
                      height: 34,
                      borderRadius: 6,
                      overflow: "hidden",
                      border: "1px solid #dfe4ef",
                      flexShrink: 0,
                      background: "#f7f8fa",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {bannerImg ? (
                      <img
                        src={bannerImg}
                        alt={b.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      <FiImage size={16} className="text-[#98a2b3]" />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 800,
                          color: "#0056c3",
                          background: "#f3f3fe",
                          padding: "1px 6px",
                          borderRadius: 4,
                        }}
                      >
                        #{index + 1}
                      </span>
                      <strong style={{ fontSize: 13.5, fontWeight: 700, color: "#10172f" }}>{b.name}</strong>
                      <StatusPill status={b.status} />
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: 10,
                        marginTop: 4,
                        fontSize: 11.5,
                        color: "#667085",
                        flexWrap: "wrap",
                      }}
                    >
                      <span>
                        Slot: <strong style={{ color: "#10172f" }}>{b.placement}</strong>
                      </span>
                      <span>· Device: {b.device}</span>
                      <span>· {b.schedule}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <strong style={{ display: "block", fontSize: 13, color: "#10172f", fontWeight: 800 }}>
                      {(b.impressions || 0).toLocaleString()} Impr
                    </strong>
                    <span className={ctrTone(b.ctr)} style={{ display: "inline-block", marginTop: 2 }}>
                      {Number(b.ctr || 0).toFixed(1)}% CTR
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex justify-between items-center max-md:flex-col-reverse max-md:items-stretch mt-[18px] pt-3.5 border-t border-[#ededf8] gap-3 max-md:gap-2.5">
          <span className="text-[11.5px] text-[#16a34a] font-semibold flex items-center gap-1.5 max-md:text-center max-md:justify-center">
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#16a34a", display: "inline-block" }} />
            Ranked performance: Last 30 days
          </span>
          <div className="flex gap-2 items-center max-md:flex-col-reverse max-md:w-full">
            <button
              className="h-10 px-[18px] border border-[#c2c6d5] rounded-lg bg-white text-[#191b23] text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors duration-180 hover:bg-[#f3f3fe] box-border max-md:w-full"
              type="button"
              onClick={onClose}
            >
              Close
            </button>
            <button
              className="h-10 px-[18px] border-0 rounded-lg bg-[#fd661d] text-white text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors duration-180 hover:bg-[#e25510] box-border max-md:w-full"
              type="button"
              onClick={() => {
                toast("Top performing banners report exported.");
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
