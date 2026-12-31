import React from "react";
import { FiTag, FiClock, FiRefreshCw, FiAlertCircle } from "react-icons/fi";
import MasterPieChart from "../Universal/MasterPieChart";

const activityToneClasses = {
  orange: "bg-[#fff0e3] text-[#fd661d] border border-[#ffe3cb]",
  red: "bg-[#ffe8e9] text-[#e5484d] border border-[#ffd4d6]",
  blue: "bg-[#e7efff] text-[#0056c3] border border-[#d2e3ff]",
  cyan: "bg-[#e5f8fb] text-[#0793b2] border border-[#c9eff5]",
};

export default function CouponsBottomCards({
  loading = false,
  distribution = [],
  topCoupons = [],
  recentActivities = [],
  totalDiscountFormatted = "₹0",
  onOpenDistribution,
  onOpenTopPerforming,
  onOpenActivity,
}) {
  const hasDistribution = Array.isArray(distribution) && distribution.length > 0;
  const hasTopCoupons = Array.isArray(topCoupons) && topCoupons.length > 0;
  const hasActivities = Array.isArray(recentActivities) && recentActivities.length > 0;

  return (
    <div className="grid grid-cols-3 max-[1200px]:grid-cols-1 gap-3.5 mt-[18px]">
      {/* Card 1: Redemptions by Type */}
      <div className="bg-white border border-[#dfe4ef] rounded-xl shadow-[0_5px_18px_rgba(20,32,70,0.055)] overflow-hidden p-4 flex flex-col min-h-[300px]">
        <div className="flex items-center justify-between pb-3">
          <h3 className="m-0 text-sm font-extrabold text-[#10172f]">Redemptions by Type</h3>
          {hasDistribution && (
            <button
              className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold p-0 cursor-pointer transition-opacity duration-180 hover:opacity-80 hover:underline"
              type="button"
              onClick={onOpenDistribution}
            >
              View all
            </button>
          )}
        </div>
        {loading ? (
          <div
            style={{
              height: 240,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              width: "100%",
            }}
          >
            <div
              className="skeleton-shimmer"
              style={{ width: 130, height: 130, borderRadius: "50%" }}
            />
            <div style={{ display: "flex", gap: 12 }}>
              <div
                className="skeleton-shimmer"
                style={{ width: 70, height: 14, borderRadius: 4 }}
              />
              <div
                className="skeleton-shimmer"
                style={{ width: 70, height: 14, borderRadius: 4 }}
              />
              <div
                className="skeleton-shimmer"
                style={{ width: 70, height: 14, borderRadius: 4 }}
              />
            </div>
          </div>
        ) : hasDistribution ? (
          <div
            style={{ cursor: "pointer", flex: 1, display: "flex" }}
            onClick={onOpenDistribution}
          >
            <MasterPieChart
              centerTitle="TOTAL REDEMPTIONS"
              centerValue={totalDiscountFormatted}
              data={distribution.map((item) => ({
                label: item.label,
                percent: item.percent,
                count: item.amount,
                color: item.color,
              }))}
              shape="circle"
              onItemClick={onOpenDistribution}
            />
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#667085]">
            <div className="w-12 h-12 rounded-full bg-[#f3f3fe] text-[#7c4dff] grid place-items-center mb-2.5">
              <FiTag size={20} />
            </div>
            <p className="text-xs font-bold text-[#10172f] m-0">No Redemption Data</p>
            <span className="text-[11px] text-[#667085] mt-1 max-w-[200px]">
              Active coupons and redeemed counts will populate this breakdown.
            </span>
          </div>
        )}
      </div>

      {/* Card 2: Top Performing Coupons */}
      <div className="bg-white border border-[#dfe4ef] rounded-xl shadow-[0_5px_18px_rgba(20,32,70,0.055)] overflow-hidden p-4 flex flex-col min-h-[300px]">
        <div className="flex items-center justify-between pb-3">
          <h3 className="m-0 text-sm font-extrabold text-[#10172f]">Top Performing Coupons</h3>
          {hasTopCoupons && (
            <button
              className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold p-0 cursor-pointer transition-opacity duration-180 hover:opacity-80 hover:underline"
              type="button"
              onClick={onOpenTopPerforming}
            >
              View all
            </button>
          )}
        </div>
        {loading ? (
          <div className="grid gap-2 mt-1.5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div className="flex items-center gap-2.5 p-[8px_12px] border border-[#ededf8] rounded-[9px] bg-white" key={i}>
                <div
                  className="skeleton-shimmer w-7 h-7 rounded-[6px] shrink-0"
                />
                <div className="flex-1 ml-3 min-w-0">
                  <div
                    className="skeleton-shimmer w-[90px] h-[15px] rounded-[4px] mb-1.5"
                  />
                  <div
                    className="skeleton-shimmer w-[60px] h-3 rounded-[4px]"
                  />
                </div>
                <div className="text-right ml-auto shrink-0">
                  <div
                    className="skeleton-shimmer w-[45px] h-3.5 rounded-[4px]"
                  />
                </div>
              </div>
            ))}
          </div>
        ) : hasTopCoupons ? (
          <div className="grid gap-2 mt-1.5">
            {topCoupons.slice(0, 3).map((item) => (
              <div
                className="flex items-center gap-2.5 p-[8px_12px] border border-[#ededf8] rounded-[9px] bg-white transition-all duration-180 hover:bg-[#f8faff] hover:border-[#c2c6d5] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)] cursor-pointer"
                key={item.code}
                onClick={onOpenTopPerforming}
              >
                <div className="w-7 h-7 rounded-[6px] border border-[#dfe4ef] bg-[#f8faff] text-[#0056c3] font-extrabold text-xs grid place-items-center shrink-0">
                  {item.rank}
                </div>
                <div className="flex-1 min-w-0">
                  <strong className="block text-xs font-bold text-[#10172f]">{item.code}</strong>
                  <small className="block text-[10.5px] text-[#667085] mt-px">{item.discount}</small>
                </div>
                <div className="text-right ml-auto shrink-0">
                  <strong className="block text-xs font-bold text-[#10172f]">{item.redeemed.toLocaleString()}</strong>
                  <small className="block text-[10px] text-[#667085] mt-px">Redeemed</small>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#667085]">
            <div className="w-12 h-12 rounded-full bg-[#f8faff] text-[#0056c3] grid place-items-center mb-2.5">
              <FiClock size={20} />
            </div>
            <p className="text-xs font-bold text-[#10172f] m-0">No Redemptions Yet</p>
            <span className="text-[11px] text-[#667085] mt-1 max-w-[200px]">
              Top performing coupon ranks will appear when redemptions occur.
            </span>
          </div>
        )}
      </div>

      {/* Card 3: Recent Coupon Activity */}
      <div className="bg-white border border-[#dfe4ef] rounded-xl shadow-[0_5px_18px_rgba(20,32,70,0.055)] overflow-hidden p-4 flex flex-col min-h-[300px]">
        <div className="flex items-center justify-between pb-3">
          <h3 className="m-0 text-sm font-extrabold text-[#10172f]">Recent Coupon Activity</h3>
          {hasActivities && (
            <button
              className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold p-0 cursor-pointer transition-opacity duration-180 hover:opacity-80 hover:underline"
              type="button"
              onClick={onOpenActivity}
            >
              View all
            </button>
          )}
        </div>
        {loading ? (
          <div className="grid gap-2 mt-1.5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div className="flex items-center gap-2.5 p-[8px_12px] border border-[#ededf8] rounded-[9px] bg-white" key={i}>
                <div
                  className="skeleton-shimmer w-7 h-7 rounded-[6px] shrink-0"
                />
                <div className="flex-1 ml-2.5 min-w-0">
                  <div
                    className="skeleton-shimmer w-[140px] h-3.5 rounded-[4px] mb-1.5"
                  />
                  <div
                    className="skeleton-shimmer w-[90px] h-3 rounded-[4px]"
                  />
                </div>
              </div>
            ))}
          </div>
        ) : hasActivities ? (
          <div className="grid gap-2 mt-1.5">
            {recentActivities.slice(0, 3).map((item, i) => {
              const Icon = item.icon || FiTag;
              return (
                <div
                  className="flex items-center gap-2.5 p-[8px_12px] border border-[#ededf8] rounded-[9px] bg-white transition-all duration-180 hover:bg-[#f8faff] hover:border-[#c2c6d5] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)] cursor-pointer"
                  key={i}
                  onClick={onOpenActivity}
                >
                  <div className={`w-7 h-7 rounded-[6px] grid place-items-center text-[13px] shrink-0 ${activityToneClasses[item.tone] || activityToneClasses.blue}`}>
                    <Icon />
                  </div>
                  <div className="flex-1 min-w-0">
                    <strong className="block text-xs font-bold text-[#10172f]">
                      {item.title || item.code}
                    </strong>
                    <time className="block text-[10.5px] text-[#667085] mt-px">
                      {item.time}
                    </time>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#667085]">
            <div className="w-12 h-12 rounded-full bg-[#f8faff] text-[#667085] grid place-items-center mb-2.5">
              <FiRefreshCw size={20} />
            </div>
            <p className="text-xs font-bold text-[#10172f] m-0">No Recent Activity</p>
            <span className="text-[11px] text-[#667085] mt-1 max-w-[200px]">
              Audit logs of coupon creations, edits, and status changes will appear here.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
