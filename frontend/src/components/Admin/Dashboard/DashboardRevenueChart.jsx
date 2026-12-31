import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import MasterDropdown from "../Universal/MasterDropdown";
import { FiTrendingUp } from "react-icons/fi";

export default function DashboardRevenueChart({
  revenue = [],
  orders = [],
  totalRevenue = "—",
  trend = null,
  periodSubtitle = "vs previous period",
  labels = [],
  currentTimeRange = "Last 7 Days",
  onTimeRangeChange,
  onViewAll,
}) {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState(currentTimeRange);

  const handleRangeChange = (val) => {
    setTimeRange(val);
    if (onTimeRangeChange) {
      onTimeRangeChange(val);
    }
  };

  const w = 720;
  const h = 250;
  const p = 26;

  // Separate scales so orders line doesn't stay flat
  const maxRev = Math.max(...(revenue.length ? revenue : [1]), 100);
  const maxOrders = Math.max(...(orders.length ? orders : [1]), 10);

  const ptsRev = (arr) => {
    if (!arr || arr.length === 0) return "";
    return arr
      .map((v, i) => {
        const x = p + (i / Math.max(arr.length - 1, 1)) * (w - p * 2);
        const y = h - 28 - (v / maxRev) * (h - 58);
        return `${x},${y}`;
      })
      .join(" ");
  };

  const ptsOrders = (arr) => {
    if (!arr || arr.length === 0) return "";
    return arr
      .map((v, i) => {
        const x = p + (i / Math.max(arr.length - 1, 1)) * (w - p * 2);
        const y = h - 28 - (v / maxOrders) * (h - 58);
        return `${x},${y}`;
      })
      .join(" ");
  };

  const handleViewAll = () => {
    if (onViewAll) {
      onViewAll();
    } else {
      navigate("/analytics");
    }
  };

  const hasData = Array.isArray(revenue) && revenue.length > 0;

  return (
    <section className="min-w-0 bg-white border border-[#c2c6d5]/60 rounded-[10px] min-[651px]:rounded-[12px] p-3 min-[651px]:p-4 shadow-[0_4px_14px_rgba(0,0,0,0.06)] overflow-hidden min-[901px]:max-[1050px]:col-span-2 min-[1051px]:col-auto">
      <div className="flex flex-col items-stretch gap-1.5">
        <div className="flex justify-between items-center gap-3">
          <h3 className="m-0 text-[15px] min-[651px]:text-[17.5px] font-extrabold tracking-[-0.02em] text-[#191b23] flex items-center">
            Revenue Overview <span className="w-4 h-4 border border-[#737785] rounded-full inline-grid place-items-center text-[9px] text-[#737785] ml-1 font-normal not-italic">i</span>
          </h3>
          <div className="flex items-center gap-2.5">
            <MasterDropdown
              options={[
                { value: "Last 7 Days", label: "Last 7 Days" },
                { value: "This Week", label: "This Week" },
                { value: "Last Week", label: "Last Week" },
                { value: "This Month", label: "This Month" },
                { value: "Last 30 Days", label: "Last 30 Days" },
                { value: "This Year", label: "This Year" },
              ]}
              value={timeRange}
              onChange={handleRangeChange}
              rightAlign
            />
            <button
              className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold flex items-center gap-1.5 cursor-pointer transition-opacity duration-180 hover:opacity-80"
              onClick={handleViewAll}
            >
              View all
            </button>
          </div>
        </div>
        <div className="flex justify-between items-center gap-3 flex-wrap mt-0.5">
          <div className="flex items-baseline gap-1.5 text-[24px] font-medium text-[#424753] tracking-[-0.02em]">
            {totalRevenue}
            {trend && (
              <span className="flex items-center gap-1 text-[11px] text-[#11a34a] font-bold">
                <FiTrendingUp />
                {trend}
              </span>
            )}
            <small className="text-[10px] text-[#424753] font-medium">{periodSubtitle}</small>
          </div>
          <div className="flex justify-end gap-4 text-[11px] text-[#424753] font-semibold m-0">
            <span className="flex items-center gap-1.5">
              <i className="w-4 h-1 rounded-full bg-[#1366e8] not-italic" /> Revenue
            </span>
            <span className="flex items-center gap-1.5">
              <i className="w-4 h-1 rounded-full bg-[#fd661d] not-italic" /> Orders
            </span>
          </div>
        </div>
      </div>

      <div className="w-full mt-2">
        {hasData ? (
          <>
            <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[200px]">
              {[45, 90, 135, 180].map((y) => (
                <line
                  key={y}
                  x1="26"
                  x2="694"
                  y1={y}
                  y2={y}
                  className="stroke-[#eceef5] stroke-[1]"
                />
              ))}
              <polygon
                points={`${p},${h - 28} ${ptsRev(revenue)} ${w - p},${h - 28}`}
                className="fill-[#0959c6]/[0.09]"
              />
              <polyline points={ptsRev(revenue)} className="fill-none stroke-[#1366e8] stroke-[2.5] [stroke-linecap:round] [stroke-linejoin:round]" />
              <polyline points={ptsOrders(orders)} className="fill-none stroke-[#fd661d] stroke-[2.2] [stroke-dasharray:6_5] [stroke-linecap:round]" />
            </svg>
            {labels.length > 0 && (
              <div
                className="grid auto-cols-fr -mt-1"
                style={{ gridTemplateColumns: `repeat(${labels.length}, minmax(0, 1fr))` }}
              >
                {labels.map((x, idx) => (
                  <span key={idx} className="text-center text-[9.5px] font-semibold text-[#10172f] truncate px-0.5">
                    {x}
                  </span>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-[200px] flex flex-col items-center justify-center border border-dashed border-[#eceef5] rounded-lg text-[#737785] gap-1">
            <FiTrendingUp className="text-2xl text-[#c2c6d5]" />
            <span className="text-[12px] font-semibold">No revenue data available</span>
            <span className="text-[10.5px] text-[#9aa0b0]">Chart will display revenue once orders are recorded</span>
          </div>
        )}
      </div>
    </section>
  );
}
