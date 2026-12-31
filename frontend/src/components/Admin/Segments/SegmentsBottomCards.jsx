import React, { useMemo } from "react";
import { FiUsers, FiTrendingUp, FiActivity } from "react-icons/fi";
import MasterPieChart from "../Universal/MasterPieChart";

export default function SegmentsBottomCards({
  onOpenOverviewModal = () => {},
  onOpenTopPerformingModal = () => {},
  onOpenActivityModal = () => {},
  segmentsDistribution = [],
  performingList = [],
  activityList = [],
  segments = [],
  totalCustomers = null,
  loading = false,
}) {
  // Dynamically compute pie chart data from segments if distribution prop is empty
  const computedDistribution = useMemo(() => {
    if (Array.isArray(segmentsDistribution) && segmentsDistribution.length > 0) {
      return segmentsDistribution;
    }

    const totalCust =
      totalCustomers != null
        ? totalCustomers
        : segments.reduce((acc, s) => acc + (Number(s.customers) || 0), 0);

    if (segments.length === 0 || totalCust === 0) {
      return [];
    }

    const colors = ["#7c4dff", "#fd661d", "#0056c3", "#10172f", "#16a34a", "#e53945"];
    return segments.slice(0, 5).map((s, idx) => {
      const count = Number(s.customers) || 0;
      const pct = Math.round((count / totalCust) * 100);
      return {
        label: s.name,
        percent: `${pct}% (${count.toLocaleString("en-IN")})`,
        color: colors[idx % colors.length],
      };
    });
  }, [segmentsDistribution, segments, totalCustomers]);

  const totalCenterValue = useMemo(() => {
    if (totalCustomers != null) return totalCustomers.toLocaleString("en-IN");
    const sum = segments.reduce((acc, s) => acc + (Number(s.customers) || 0), 0);
    return sum.toLocaleString("en-IN");
  }, [totalCustomers, segments]);

  return (
    <div className="grid grid-cols-3 max-[1250px]:grid-cols-2 max-[650px]:grid-cols-1 gap-3.5 mt-[18px] max-[650px]:gap-3">
      {/* Card 1: Top Customer Segments */}
      <section className="bg-white border border-[#dfe4ef] rounded-xl shadow-[0_5px_18px_rgba(20,32,70,0.055)] overflow-hidden p-4 max-[650px]:p-3.5 flex flex-col">
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-sm font-extrabold m-0 text-[#10172f]">Top Customer Segments</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold p-0 cursor-pointer inline-block transition-colors duration-200 hover:text-[#003882] hover:underline"
            onClick={onOpenOverviewModal}
          >
            View all
          </button>
        </div>
        {loading ? (
          <div className="flex-1 min-h-[180px] flex items-center justify-center gap-4 p-3">
            <div className="skeleton-shimmer w-[110px] h-[110px] rounded-full shrink-0" />
            <div className="flex flex-col gap-2 flex-1 max-w-[130px]">
              <div className="skeleton-shimmer h-3.5 w-full rounded" />
              <div className="skeleton-shimmer h-3.5 w-4/5 rounded" />
              <div className="skeleton-shimmer h-3.5 w-3/5 rounded" />
            </div>
          </div>
        ) : computedDistribution.length === 0 ? (
          <div className="py-10 flex flex-col items-center justify-center text-center text-[#667085] flex-1">
            <FiUsers size={28} className="text-[#a0aec0] mb-2" />
            <p className="text-xs font-semibold m-0">No segment distribution data available.</p>
          </div>
        ) : (
          <MasterPieChart
            centerTitle="SEGMENTS"
            centerValue={totalCenterValue}
            data={computedDistribution.map((d) => ({
              label: d.label,
              percent: d.percent,
              color: d.color,
            }))}
            shape="circle"
          />
        )}
      </section>

      {/* Card 2: Top Performing Segments */}
      <section className="bg-white border border-[#dfe4ef] rounded-xl shadow-[0_5px_18px_rgba(20,32,70,0.055)] overflow-hidden p-4 max-[650px]:p-3.5 flex flex-col">
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-sm font-extrabold m-0 text-[#10172f]">Top Performing Segments</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold p-0 cursor-pointer inline-block transition-colors duration-200 hover:text-[#003882] hover:underline"
            onClick={onOpenTopPerformingModal}
          >
            View all
          </button>
        </div>
        <div className="grid gap-2 mt-3 max-h-[185px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex-1">
          {loading ? (
            [1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center gap-2.5 p-[10px_12px] border border-[#ededf8] rounded-[9px] bg-white"
              >
                <div className="w-9 h-9 skeleton-shimmer rounded-lg shrink-0" />
                <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                  <div className="skeleton-shimmer h-3.5 w-28 rounded" />
                  <div className="skeleton-shimmer h-2.5 w-20 rounded" />
                </div>
                <div className="skeleton-shimmer h-4 w-16 rounded ml-auto" />
              </div>
            ))
          ) : performingList.length === 0 ? (
            <div className="py-10 flex flex-col items-center justify-center text-center text-[#667085] flex-1">
              <FiTrendingUp size={28} className="text-[#a0aec0] mb-2" />
              <p className="text-xs font-semibold m-0">No performance records found.</p>
            </div>
          ) : (
            performingList.map((item) => (
              <div
                className="flex items-center gap-2.5 p-[10px_12px] border border-[#ededf8] rounded-[9px] bg-white transition-all duration-200 cursor-pointer hover:bg-[#f8faff] hover:border-[#c2c6d5] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)]"
                key={item.name || item.segmentName}
              >
                <div className="w-9 h-9 border border-[#dfe4ef] bg-[#e7efff] text-[#0056c3] rounded-lg grid place-items-center text-xs font-extrabold shrink-0">
                  {item.badge || (item.name || item.segmentName || "S").slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <strong className="block text-xs font-bold text-[#10172f] truncate">
                    {item.name || item.segmentName}
                  </strong>
                  <small className="block text-[10.5px] text-[#667085] mt-[1px]">
                    Open Rate: {item.open || `${item.openRate || 0}%`}
                  </small>
                </div>
                <div className="ml-auto text-right shrink-0">
                  <strong className="block text-xs font-bold text-[#191b23]">
                    {item.revenueFormatted || (typeof item.revenue === "number" ? `₹${item.revenue.toLocaleString("en-IN")}` : (item.revenue || "₹0"))}
                  </strong>
                  <small className="block text-[10px] text-[#16a34a] font-bold mt-[1px]">
                    {item.growthPercentage != null ? `+${item.growthPercentage}%` : (item.growth || "")}
                  </small>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Card 3: Recent Segment Activity */}
      <section className="bg-white border border-[#dfe4ef] rounded-xl shadow-[0_5px_18px_rgba(20,32,70,0.055)] overflow-hidden p-4 max-[650px]:p-3.5 flex flex-col">
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-sm font-extrabold m-0 text-[#10172f]">Recent Segment Activity</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold p-0 cursor-pointer inline-block transition-colors duration-200 hover:text-[#003882] hover:underline"
            onClick={onOpenActivityModal}
          >
            View all
          </button>
        </div>
        <div className="grid gap-2 mt-3 max-h-[185px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex-1">
          {loading ? (
            [1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center gap-2.5 p-[10px_12px] border border-[#ededf8] rounded-[9px] bg-white"
              >
                <div className="w-9 h-9 skeleton-shimmer rounded-lg shrink-0" />
                <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                  <div className="skeleton-shimmer h-3.5 w-32 rounded" />
                  <div className="skeleton-shimmer h-2.5 w-44 rounded" />
                </div>
                <div className="skeleton-shimmer h-3 w-12 rounded ml-auto" />
              </div>
            ))
          ) : activityList.length === 0 ? (
            <div className="py-10 flex flex-col items-center justify-center text-center text-[#667085] flex-1">
              <FiActivity size={28} className="text-[#a0aec0] mb-2" />
              <p className="text-xs font-semibold m-0">No recent activity logged.</p>
            </div>
          ) : (
            activityList.map((item, idx) => {
              const title = item.title || item.segmentName || "Segment Action";
              const text = item.text || item.description || item.action || "";
              const time = item.time || (item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "");

              return (
                <div
                  className="flex items-center gap-2.5 p-[10px_12px] border border-[#ededf8] rounded-[9px] bg-white transition-all duration-200 cursor-pointer hover:bg-[#f8faff] hover:border-[#c2c6d5] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)]"
                  key={item.id || idx}
                >
                  <div className="w-9 h-9 border border-[#dfe4ef] bg-[#f8f9fa] text-[#191b23] rounded-lg grid place-items-center text-xs font-extrabold shrink-0">
                    <FiActivity size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <strong className="block text-xs font-bold text-[#10172f] truncate">{title}</strong>
                    <small className="block text-[10.5px] text-[#667085] mt-[1px] truncate">{text}</small>
                  </div>
                  {time && (
                    <div className="ml-auto text-right shrink-0">
                      <time className="text-[10px] text-[#667085] font-semibold">{time}</time>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
