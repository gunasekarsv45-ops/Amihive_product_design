import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { FiX, FiPieChart, FiDownload } from "react-icons/fi";

export default function SegmentOverviewModal({
  onClose,
  overview = null,
  segments = [],
  toast = () => {},
}) {
  const segmentItems = useMemo(() => {
    if (overview?.segments && Array.isArray(overview.segments) && overview.segments.length > 0) {
      return overview.segments;
    }
    return segments;
  }, [overview, segments]);

  const totalBase = useMemo(() => {
    if (overview?.customerBase != null) return Number(overview.customerBase).toLocaleString("en-IN");
    const sum = segmentItems.reduce((acc, s) => acc + (Number(s.customers || s.customerCount) || 0), 0);
    return sum.toLocaleString("en-IN");
  }, [overview, segmentItems]);

  const totalSegmentsCount = useMemo(() => {
    if (overview?.totalSegments != null) return Number(overview.totalSegments);
    return segmentItems.length;
  }, [overview, segmentItems]);

  const avgShareText = useMemo(() => {
    if (overview?.averageShare != null) return `${Number(overview.averageShare).toFixed(1)}%`;
    if (totalSegmentsCount === 0) return "0.0%";
    return `${(100 / totalSegmentsCount).toFixed(1)}%`;
  }, [overview, totalSegmentsCount]);

  const exportOverviewCSV = () => {
    if (segmentItems.length === 0) {
      toast("No segment distribution to export.");
      return;
    }

    const rows = [
      ["Segment Name", "Customer Count", "Share", "Revenue"],
      ...segmentItems.map((s) => [
        s.name || s.segmentName || "",
        s.customers || s.customerCount || 0,
        s.share || `${s.percentage || 0}%`,
        s.revenue || 0,
      ]),
    ];

    const csvContent = rows
      .map((row) => row.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "segment_distribution_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast("Segment distribution report exported to CSV.");
  };

  const colors = ["#7c4dff", "#ff6b00", "#2d7deb", "#16a34a", "#10172f", "#e53945"];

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
              Segment Overview & Distribution Report
            </h2>
            <p className="text-xs text-[#667085] mt-1 font-medium">
              Total Customer Base: {totalBase} across active segments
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
        <div className="grid grid-cols-3 max-[650px]:grid-cols-3 gap-2.5 max-[650px]:gap-1.5 my-3.5 max-[650px]:my-3">
          <div className="bg-[#f8faff] border border-[#ededf8] rounded-[9px] p-[10px_14px] max-[650px]:p-[8px_6px] max-[650px]:text-center">
            <span className="text-[10.5px] max-[650px]:text-[8.5px] text-[#667085] font-bold uppercase tracking-wider block">
              Total Segments
            </span>
            <strong className="block text-base max-[650px]:text-[13px] text-[#10172f] mt-[3px] font-extrabold">
              {totalSegmentsCount}
            </strong>
          </div>
          <div className="bg-[#f3fbf6] border border-[#d4f3e1] rounded-[9px] p-[10px_14px] max-[650px]:p-[8px_6px] max-[650px]:text-center">
            <span className="text-[10.5px] max-[650px]:text-[8.5px] text-[#16a34a] font-bold uppercase tracking-wider block">
              Customer Base
            </span>
            <strong className="block text-base max-[650px]:text-[13px] text-[#16a34a] mt-[3px] font-extrabold">
              {totalBase}
            </strong>
          </div>
          <div className="bg-[#f8f8ff] border border-[#ededf8] rounded-[9px] p-[10px_14px] max-[650px]:p-[8px_6px] max-[650px]:text-center">
            <span className="text-[10.5px] max-[650px]:text-[8.5px] text-[#0056c3] font-bold uppercase tracking-wider block">
              Avg Share
            </span>
            <strong className="block text-base max-[650px]:text-[13px] text-[#0056c3] mt-[3px] font-extrabold">
              {avgShareText}
            </strong>
          </div>
        </div>

        {/* Detailed Breakdown List */}
        <div className="flex-1 overflow-y-auto grid gap-2.5 pr-1 max-h-[380px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {segmentItems.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center text-[#667085]">
              <FiPieChart size={28} className="text-[#a0aec0] mb-2" />
              <p className="text-xs font-semibold m-0">No segment overview metrics recorded yet.</p>
            </div>
          ) : (
            segmentItems.map((item, idx) => {
              const name = item.name || item.segmentName || `Segment #${idx + 1}`;
              const count = item.customers != null ? Number(item.customers).toLocaleString("en-IN") : (item.customerCount != null ? Number(item.customerCount).toLocaleString("en-IN") : "0");
              const share = item.share || (item.percentage != null ? `${item.percentage}%` : "");
              const revenue = item.revenueFormatted || (typeof item.revenue === "number" ? `₹${item.revenue.toLocaleString("en-IN")}` : (item.revenue || ""));
              const desc = item.description || item.desc || "Configured audience criteria";
              const color = colors[idx % colors.length];

              return (
                <div key={item.id || item.name || idx} className="flex items-center gap-3 max-[650px]:gap-2 p-[12px_14px] max-[650px]:p-[10px_8px] border border-[#ededf8] rounded-xl bg-white transition-all duration-200">
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: color,
                      flexShrink: 0,
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <strong className="text-[13px] font-bold text-[#10172f]">{name}</strong>
                      {share && (
                        <span
                          className="text-[10px] font-extrabold px-1.5 py-px rounded-full bg-[#f3f3fe]"
                          style={{ color: color }}
                        >
                          {share}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#667085] mt-0.5 leading-snug truncate">
                      {desc}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <strong className="block text-[12.5px] max-[650px]:text-xs text-[#10172f] font-extrabold">{count}</strong>
                    {revenue && <span className="block text-[10.5px] max-[650px]:text-[9.5px] text-[#16a34a] font-bold mt-px">{revenue}</span>}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center mt-4 pt-3.5 border-t border-[#ededf8] gap-2.5 max-[650px]:flex-col max-[650px]:items-stretch max-[650px]:mt-3.5 max-[650px]:pt-3">
          <button
            type="button"
            onClick={exportOverviewCSV}
            className="h-[38px] px-3.5 rounded-lg text-xs font-extrabold inline-flex items-center justify-center gap-1.5 border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f8f9fe] hover:border-[#0056c3] hover:text-[#0056c3] cursor-pointer transition-colors"
          >
            <FiDownload /> Export Report (CSV)
          </button>
          <button
            type="button"
            className="h-[38px] px-4 rounded-lg text-xs font-extrabold flex items-center justify-center cursor-pointer transition-all duration-200 border-0 bg-[#0056c3] hover:bg-[#00449d] text-white"
            onClick={onClose}
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
}
