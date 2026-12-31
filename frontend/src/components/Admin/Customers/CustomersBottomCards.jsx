import React from "react";
import { useNavigate } from "react-router-dom";
import { FiUsers } from "react-icons/fi";
import MasterPieChart from "../Universal/MasterPieChart";
import CustomersByLocation from "./CustomersByLocation";

export default function CustomersBottomCards({
  onOpenSignupsModal = () => {},
  segmentsData = null,
  recentSignups = [],
  customers = [],
  locations = [],
  totalCustomers = null,
  loading = false,
}) {
  const navigate = useNavigate();

  // Dynamically compute segment breakdown from customers array if segmentsData is not provided
  const computedSegments = React.useMemo(() => {
    if (segmentsData) return segmentsData;
    const total = totalCustomers != null ? totalCustomers : customers.length;
    if (total === 0) {
      return [
        ["VIP", "0 (0%)", "#7c4dff"],
        ["Repeat", "0 (0%)", "#ff6b00"],
        ["New", "0 (0%)", "#2d7deb"],
        ["Inactive", "0 (0%)", "#10172f"],
      ];
    }
    const vip = customers.filter((c) => c.segment === "VIP").length;
    const repeat = customers.filter((c) => c.segment === "Repeat").length;
    const newCust = customers.filter((c) => c.segment === "New").length;
    const inactive = customers.filter((c) => c.segment === "Inactive" || c.status === "Inactive").length;

    const vipPct = Math.round((vip / total) * 100);
    const repeatPct = Math.round((repeat / total) * 100);
    const newPct = Math.round((newCust / total) * 100);
    const inactivePct = Math.max(0, 100 - vipPct - repeatPct - newPct);

    return [
      ["VIP", `${vip} (${vipPct}%)`, "#7c4dff"],
      ["Repeat", `${repeat} (${repeatPct}%)`, "#ff6b00"],
      ["New", `${newCust} (${newPct}%)`, "#2d7deb"],
      ["Inactive", `${inactive} (${inactivePct}%)`, "#10172f"],
    ];
  }, [segmentsData, customers, totalCustomers]);

  const totalCustomersCount = totalCustomers != null ? totalCustomers : customers.length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 max-[650px]:gap-3 mt-[18px]">
      {/* Card 1: Top Customer Segments */}
      <section className="bg-white border border-[#dfe4ef] rounded-xl shadow-[0_4px_14px_rgba(25,35,70,0.055)] p-4 flex flex-col">
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-[14px] font-extrabold text-[#10172f] m-0">Top Customer Segments</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] hover:text-[#003882] hover:underline text-[11.5px] font-extrabold p-0 cursor-pointer inline-block transition-colors duration-150"
            onClick={() => navigate("/segments")}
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
        ) : (
          <MasterPieChart
            centerTitle="Segments"
            centerValue={totalCustomersCount.toLocaleString("en-IN")}
            data={computedSegments}
            shape="circle"
          />
        )}
      </section>

      {/* Card 2: Recent Signups */}
      <section className="bg-white border border-[#dfe4ef] rounded-xl shadow-[0_4px_14px_rgba(25,35,70,0.055)] p-4 flex flex-col">
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-[14px] font-extrabold text-[#10172f] m-0">Recent Signups</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] hover:text-[#003882] hover:underline text-[11.5px] font-extrabold p-0 cursor-pointer inline-block transition-colors duration-150"
            onClick={onOpenSignupsModal}
          >
            View all
          </button>
        </div>
        <div className="grid gap-2 mt-3 max-h-[185px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pr-0.5">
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
                <div className="skeleton-shimmer h-3 w-16 rounded ml-auto" />
              </div>
            ))
          ) : recentSignups.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center text-[#667085] flex-1">
              <FiUsers size={24} className="mb-2 text-[#9aa2b1]" />
              <p className="text-xs font-semibold m-0">No recent customer registrations found.</p>
            </div>
          ) : (
            recentSignups.map(([n, e, t, i]) => (
              <div
                className="flex items-center gap-2.5 p-[10px_12px] border border-[#ededf8] rounded-[9px] bg-white hover:bg-[#f8faff] hover:border-[#c2c6d5] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)] transition-all duration-200 cursor-pointer"
                key={e || n}
              >
                <div className="w-9 h-9 border border-[#dfe4ef] bg-[#e7efff] text-[#0056c3] rounded-lg grid place-items-center text-[12px] font-extrabold shrink-0">
                  {i}
                </div>
                <div className="min-w-0 flex-1">
                  <strong className="block text-[12px] font-bold text-[#10172f] truncate">{n}</strong>
                  <small className="block text-[10.5px] text-[#667085] mt-[1px] truncate">{e}</small>
                </div>
                <div className="ml-auto text-right shrink-0">
                  <time className="text-[11px] text-[#10172f] font-bold">{t}</time>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Card 3: Customers by Location */}
      <section className="bg-white border border-[#dfe4ef] rounded-xl shadow-[0_4px_14px_rgba(25,35,70,0.055)] p-4 flex flex-col">
        <CustomersByLocation locations={locations} />
      </section>
    </div>
  );
}
