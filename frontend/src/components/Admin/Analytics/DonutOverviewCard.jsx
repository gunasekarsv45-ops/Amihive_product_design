import React from "react";
import { FiPieChart } from "react-icons/fi";
import MasterPieChart from "../Universal/MasterPieChart";

export function LegendList({ items }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="flex-1 grid gap-2">
      {items.map((item) => (
        <div
          className="grid grid-cols-[8px_1fr_auto] gap-2 items-start"
          key={item.label}
        >
          <i
            className="w-2 h-2 rounded-full mt-0.75"
            style={{ background: item.color }}
          />
          <span className="text-[11px] text-[#10172f] font-semibold">
            {item.label}
          </span>
          <strong className="text-[11px] font-semibold text-[#10172f] text-right">
            {item.percent}
          </strong>
          <small className="col-span-2 -mt-0.75 text-[#10172f] text-[10px] font-semibold">
            {item.value}
          </small>
        </div>
      ))}
    </div>
  );
}

// Master Reusable Donut Overview Component for Category & Traffic Overviews
export default function DonutOverviewCard({
  title,
  donutClass,
  centerLabel,
  centerValue,
  items = [],
  onViewAll,
  loading = false,
  className = "",
  emptyMessage = "No distribution data available",
}) {
  const hasData = items && items.length > 0;

  return (
    <section
      className={`bg-white border border-[#dfe4ef] rounded-xl shadow-[0_4px_14px_rgba(25,35,70,0.055)] p-4 flex flex-col min-h-[340px] ${className}`}
    >
      <div className="flex items-center justify-between gap-2.5 mb-3.5 max-md:flex-wrap max-md:gap-2">
        <h3 className="m-0 text-[15px] font-extrabold text-[#10172f]">
          {title}
        </h3>
        <button
          type="button"
          className="border-0 bg-transparent text-[#0056c3] text-xs font-extrabold p-0 cursor-pointer transition-colors hover:text-[#003882] hover:underline"
          onClick={onViewAll}
        >
          View all
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center w-full">
        {loading ? (
          <div className="h-[220px] flex flex-col items-center justify-center gap-4">
            <div
              className="skeleton-shimmer"
              style={{ width: 120, height: 120, borderRadius: "50%" }}
            />
            <div className="flex gap-2.5">
              <div
                className="skeleton-shimmer"
                style={{ width: 50, height: 12, borderRadius: 4 }}
              />
              <div
                className="skeleton-shimmer"
                style={{ width: 50, height: 12, borderRadius: 4 }}
              />
            </div>
          </div>
        ) : !hasData ? (
          <div className="h-[220px] w-full flex flex-col items-center justify-center gap-2 text-center border border-dashed border-[#e2e8f0] rounded-lg bg-[#fafbfe] p-4">
            <div className="w-10 h-10 rounded-full bg-[#f1f5f9] grid place-items-center text-[#94a3b8]">
              <FiPieChart size={20} />
            </div>
            <p className="text-[13px] font-semibold text-[#64748b] m-0">
              {emptyMessage}
            </p>
            <span className="text-[11px] text-[#94a3b8]">
              Breakdown will display when records are logged.
            </span>
          </div>
        ) : (
          <MasterPieChart
            centerTitle={centerLabel}
            centerValue={centerValue}
            data={items}
            shape="circle"
          />
        )}
      </div>
    </section>
  );
}
