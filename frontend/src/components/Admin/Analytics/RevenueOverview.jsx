import React, { useState, useMemo, useEffect } from "react";
import { FiRotateCcw, FiTrendingUp } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import MasterDatePicker from "../Universal/MasterDatePicker";
import { buildSmoothPath } from "./AnalyticsShared";
import adminAnalyticsService, { formatInr, convertDateFilterToRange } from "../../../services/Admin/adminAnalyticsService";

/**
 * Format a raw date string (e.g. 2026-10-22) to short display label (e.g. Oct 22)
 */
function formatShortDate(dateStr) {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return dateStr;
  }
}

export default function RevenueOverview({
  revenueData = [],
  loading = false,
}) {
  const [period, setPeriod] = useState("Daily");
  const [isCustom, setIsCustom] = useState(false);
  const [customRange, setCustomRange] = useState("Select Date Range");
  const [customRevenueData, setCustomRevenueData] = useState(null);
  const [customLoading, setCustomLoading] = useState(false);

  // Live fetch custom range if custom date is active
  useEffect(() => {
    if (!isCustom || !customRange || customRange === "Select Date Range") {
      setCustomRevenueData(null);
      return;
    }
    const { startDate, endDate } = convertDateFilterToRange(customRange);
    setCustomLoading(true);
    adminAnalyticsService
      .getRevenue({ startDate, endDate })
      .then((res) => {
        setCustomRevenueData(Array.isArray(res) ? res : []);
      })
      .catch((err) => {
        console.warn("[RevenueOverview] Failed to fetch custom range revenue:", err);
      })
      .finally(() => {
        setCustomLoading(false);
      });
  }, [isCustom, customRange]);

  const activeRevenueData = isCustom && customRevenueData !== null ? customRevenueData : revenueData;
  const isDataLoading = loading || customLoading;

  const dropdownOptions = [
    {
      label: "Daily",
      value: "Daily",
      action: () => {
        setPeriod("Daily");
        setIsCustom(false);
      },
    },
    {
      label: "Weekly",
      value: "Weekly",
      action: () => {
        setPeriod("Weekly");
        setIsCustom(false);
      },
    },
    {
      label: "Monthly",
      value: "Monthly",
      action: () => {
        setPeriod("Monthly");
        setIsCustom(false);
      },
    },
    {
      label: "Yearly",
      value: "Yearly",
      action: () => {
        setPeriod("Yearly");
        setIsCustom(false);
      },
    },
    {
      label: "Custom Date...",
      value: "Custom Date...",
      action: () => {
        setIsCustom(true);
      },
    },
  ];

  // Group rows in the browser based on period toggle (Open item 5)
  const groupedData = useMemo(() => {
    if (!activeRevenueData || activeRevenueData.length === 0) return [];

    if (period === "Daily" || isCustom) {
      return activeRevenueData.map((d) => ({
        label: formatShortDate(d.date),
        revenue: Number(d.revenue || 0),
        orders: Number(d.orders || 0),
      }));
    }

    if (period === "Weekly") {
      const weeks = [];
      for (let i = 0; i < activeRevenueData.length; i += 7) {
        const chunk = activeRevenueData.slice(i, i + 7);
        const startLabel = formatShortDate(chunk[0]?.date);
        const endLabel = formatShortDate(chunk[chunk.length - 1]?.date);
        const totalRev = chunk.reduce((sum, c) => sum + Number(c.revenue || 0), 0);
        const totalOrd = chunk.reduce((sum, c) => sum + Number(c.orders || 0), 0);
        weeks.push({
          label: `${startLabel} - ${endLabel}`,
          revenue: totalRev,
          orders: totalOrd,
        });
      }
      return weeks;
    }

    if (period === "Monthly") {
      const map = {};
      activeRevenueData.forEach((d) => {
        const monthKey = d.date ? d.date.slice(0, 7) : "Other";
        if (!map[monthKey]) {
          map[monthKey] = { revenue: 0, orders: 0, date: d.date };
        }
        map[monthKey].revenue += Number(d.revenue || 0);
        map[monthKey].orders += Number(d.orders || 0);
      });
      return Object.entries(map).map(([k, val]) => {
        const dateObj = new Date(`${k}-01`);
        const label = !isNaN(dateObj.getTime())
          ? dateObj.toLocaleDateString("en-US", { month: "short", year: "numeric" })
          : k;
        return { label, revenue: val.revenue, orders: val.orders };
      });
    }

    if (period === "Yearly") {
      const map = {};
      activeRevenueData.forEach((d) => {
        const yearKey = d.date ? d.date.slice(0, 4) : "Other";
        if (!map[yearKey]) {
          map[yearKey] = { revenue: 0, orders: 0 };
        }
        map[yearKey].revenue += Number(d.revenue || 0);
        map[yearKey].orders += Number(d.orders || 0);
      });
      return Object.entries(map).map(([k, val]) => ({
        label: k,
        revenue: val.revenue,
        orders: val.orders,
      }));
    }

    return activeRevenueData.map((d) => ({
      label: formatShortDate(d.date),
      revenue: Number(d.revenue || 0),
      orders: Number(d.orders || 0),
    }));
  }, [activeRevenueData, period, isCustom]);

  const width = 620;
  const height = 245;

  const revSeries = useMemo(() => groupedData.map((d) => d.revenue), [groupedData]);
  const ordSeries = useMemo(() => groupedData.map((d) => d.orders), [groupedData]);
  const dateLabels = useMemo(() => groupedData.map((d) => d.label), [groupedData]);

  const maxRevenue = Math.max(...revSeries, 0);
  const maxOrders = Math.max(...ordSeries, 0);
  const hasData = revSeries.length > 0 && (maxRevenue > 0 || maxOrders > 0);

  const revenuePath = hasData ? buildSmoothPath(revSeries, width, height) : "";
  const orderPath = hasData ? buildSmoothPath(ordSeries, width, height) : "";

  return (
    <section className="bg-white border border-[#dfe4ef] rounded-xl shadow-[0_4px_14px_rgba(25,35,70,0.055)] p-4 flex flex-col min-h-[340px]">
      <div className="flex items-center justify-between gap-2.5 mb-3.5 max-md:flex-wrap max-md:gap-2">
        <h3 className="m-0 text-[15px] font-extrabold text-[#10172f]">
          Revenue Overview
        </h3>
        <div className="flex items-center gap-3.5">
          <div className="flex items-center gap-4 text-[11.5px] text-[#526079] font-bold">
            <span className="flex items-center">
              <i className="inline-block w-3.5 h-[3px] mr-1.5 align-middle rounded-full bg-[#1266eb]" />
              Revenue
            </span>
            <span className="flex items-center">
              <i className="inline-block w-3.5 h-[3px] mr-1.5 align-middle rounded-full bg-[#fd661d]" />
              Orders
            </span>
          </div>

          <div>
            {!isCustom ? (
              <MasterDropdown
                options={dropdownOptions}
                value={period}
                rightAlign
              />
            ) : (
              <div className="flex items-center gap-1.5">
                <MasterDatePicker
                  value={customRange}
                  onChange={setCustomRange}
                />
                <button
                  type="button"
                  className="border-0 bg-transparent text-[#667085] cursor-pointer inline-flex items-center justify-center w-7 h-7 rounded-md transition-all hover:bg-[#f3f3fe] hover:text-[#0056c3]"
                  onClick={() => setIsCustom(false)}
                  title="Back to Presets"
                >
                  <FiRotateCcw size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="relative flex-1 flex items-center justify-center w-full">
        {isDataLoading ? (
          <div className="w-full h-[250px] max-md:h-[195px] flex items-center justify-center">
            <div className="skeleton-shimmer w-full h-[200px] rounded-lg" />
          </div>
        ) : !hasData ? (
          <div className="w-full h-[250px] max-md:h-[195px] flex flex-col items-center justify-center gap-2 text-center border border-dashed border-[#e2e8f0] rounded-lg bg-[#fafbfe]">
            <div className="w-10 h-10 rounded-full bg-[#f1f5f9] grid place-items-center text-[#94a3b8]">
              <FiTrendingUp size={20} />
            </div>
            <p className="text-[13px] font-semibold text-[#64748b] m-0">
              No revenue or order data available for this period
            </p>
            <span className="text-[11px] text-[#94a3b8]">
              Data will populate once transactions are recorded.
            </span>
          </div>
        ) : (
          <svg
            className="w-full h-[250px] max-md:h-[195px] block"
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1266eb" stopOpacity=".18" />
                <stop offset="100%" stopColor="#1266eb" stopOpacity="0" />
              </linearGradient>
            </defs>

            {[40, 80, 120, 160, 200].map((y) => (
              <line
                key={y}
                x1="38"
                x2="590"
                y1={y}
                y2={y}
                className="stroke-[#edf0f6] stroke-1"
              />
            ))}

            <text x="6" y="43" className="text-[10px] fill-[#10172f] font-semibold">
              {formatInr(maxRevenue)}
            </text>
            <text x="6" y="123" className="text-[10px] fill-[#10172f] font-semibold">
              {formatInr(maxRevenue / 2)}
            </text>
            <text x="10" y="203" className="text-[10px] fill-[#10172f] font-semibold">
              ₹0
            </text>

            <text x="592" y="43" className="text-[10px] fill-[#fd661d] font-semibold">
              {maxOrders}
            </text>
            <text x="592" y="123" className="text-[10px] fill-[#fd661d] font-semibold">
              {Math.round(maxOrders / 2)}
            </text>
            <text x="592" y="203" className="text-[10px] fill-[#fd661d] font-semibold">
              0
            </text>

            {revenuePath && (
              <>
                <path
                  d={`${revenuePath} L 582 221 L 38 221 Z`}
                  className="fill-[url(#areaGradient)]"
                />
                <path
                  d={revenuePath}
                  className="fill-none stroke-[#1266eb] stroke-[2.5]"
                />
              </>
            )}
            {orderPath && (
              <path
                d={orderPath}
                className="fill-none stroke-[#fd661d] stroke-[2] [stroke-dasharray:5_4]"
              />
            )}

            {dateLabels.slice(0, 7).map((label, i) => (
              <text
                key={label + i}
                x={45 + i * (520 / Math.max(Math.min(dateLabels.length, 7) - 1, 1))}
                y="235"
                className="text-[10px] fill-[#10172f] font-semibold text-center"
              >
                {label}
              </text>
            ))}
          </svg>
        )}
      </div>
    </section>
  );
}
