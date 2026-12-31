import React from "react";
import { FiUsers } from "react-icons/fi";

export default function CustomerAcquisition({
  bars = [],
  customerAcquisition = null,
  loading = false,
  onViewAll,
  className = "",
}) {
  const newCount = customerAcquisition?.newCustomers ?? 0;
  const retCount = customerAcquisition?.returningCustomers ?? 0;
  const total = newCount + retCount;
  const hasData = total > 0 || (bars && bars.length > 0);

  const newPct = total > 0 ? ((newCount / total) * 100).toFixed(1) : "0";
  const retPct = total > 0 ? ((retCount / total) * 100).toFixed(1) : "0";

  return (
    <section
      className={`p-[18px_20px] max-md:p-3.5 min-h-[340px] max-md:min-h-0 flex flex-col bg-white border border-[#dfe4ef] rounded-[14px] shadow-[0_4px_14px_rgba(25,35,70,0.055)] ${className}`}
    >
      <div className="flex items-center justify-between gap-2.5 mb-3.5 max-md:flex-wrap max-md:gap-2">
        <h3 className="m-0 text-[15px] font-black text-[#191b23]">
          Customer Acquisition
        </h3>
        <button
          type="button"
          className="border-0 bg-transparent text-[#0056c3] text-xs font-extrabold p-0 cursor-pointer transition-colors hover:text-[#003882] hover:underline"
          onClick={onViewAll}
        >
          View all
        </button>
      </div>

      <div className="flex justify-end gap-4 text-[11.5px] text-[#526079] font-bold mb-1.5 max-md:flex-wrap max-md:justify-start max-md:gap-3 max-md:mb-2.5 max-md:text-[11px]">
        <span className="flex items-center">
          <i className="inline-block w-3.5 h-[3px] mr-1.5 align-middle rounded-full bg-[#0056c3]" />
          New Customers ({newCount})
        </span>
        <span className="flex items-center">
          <i className="inline-block w-3.5 h-[3px] mr-1.5 align-middle rounded-full bg-[#16a34a]" />
          Returning Customers ({retCount})
        </span>
      </div>

      {loading ? (
        <div className="h-[180px] flex items-end justify-around py-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex gap-2 items-end">
              <div
                className="skeleton-shimmer rounded"
                style={{
                  width: 20,
                  height: 60 + (i % 3) * 25,
                }}
              />
              <div
                className="skeleton-shimmer rounded"
                style={{
                  width: 20,
                  height: 70 + (i % 3) * 20,
                }}
              />
            </div>
          ))}
        </div>
      ) : !hasData ? (
        <div className="flex-1 min-h-[190px] flex flex-col items-center justify-center gap-2 text-center p-4 border border-dashed border-[#e2e8f0] rounded-lg bg-[#fafbfe]">
          <div className="w-10 h-10 rounded-full bg-[#f1f5f9] grid place-items-center text-[#94a3b8]">
            <FiUsers size={18} />
          </div>
          <p className="text-[13px] font-semibold text-[#64748b] m-0">
            No customer acquisition cohorts recorded
          </p>
          <span className="text-[11px] text-[#94a3b8]">
            New vs returning customer volume will display here over time.
          </span>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-center px-2 py-4">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="p-3 bg-[#f8faff] border border-[#e2ebff] rounded-xl flex flex-col">
              <span className="text-xs text-[#0056c3] font-bold">New Customers</span>
              <strong className="text-2xl font-black text-[#10172f] mt-1">
                {newCount.toLocaleString("en-IN")}
              </strong>
              <small className="text-[11px] text-[#526079] mt-0.5 font-medium">
                {newPct}% of acquiring cohort
              </small>
            </div>
            <div className="p-3 bg-[#f6fcf8] border border-[#d9f2e3] rounded-xl flex flex-col">
              <span className="text-xs text-[#16a34a] font-bold">Returning Customers</span>
              <strong className="text-2xl font-black text-[#10172f] mt-1">
                {retCount.toLocaleString("en-IN")}
              </strong>
              <small className="text-[11px] text-[#526079] mt-0.5 font-medium">
                {retPct}% of acquiring cohort
              </small>
            </div>
          </div>

          <div className="w-full bg-[#edf0f6] rounded-full h-3 overflow-hidden flex">
            <div
              className="bg-[#0056c3] transition-all duration-300"
              style={{ width: `${newPct}%` }}
              title={`New: ${newPct}%`}
            />
            <div
              className="bg-[#16a34a] transition-all duration-300"
              style={{ width: `${retPct}%` }}
              title={`Returning: ${retPct}%`}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] text-[#667085] font-semibold mt-1.5 px-0.5">
            <span>New: {newPct}%</span>
            <span>Returning: {retPct}%</span>
          </div>
        </div>
      )}
    </section>
  );
}
