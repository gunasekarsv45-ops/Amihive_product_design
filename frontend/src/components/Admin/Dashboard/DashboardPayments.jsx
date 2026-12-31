import React from "react";
import { useNavigate } from "react-router-dom";
import { FiTrendingUp } from "react-icons/fi";

const COLOR_MAP = {
  blue: "bg-[#1d64d8]",
  purple: "bg-[#8654eb]",
  teal: "bg-[#00a896]",
  orange: "bg-[#fd661d]",
  green: "bg-[#38b869]",
};

export default function DashboardPayments({
  total = "—",
  trend = null,
  periodSubtitle = "vs previous period",
  data = [],
  onViewAll,
}) {
  const navigate = useNavigate();

  const handleViewAll = () => {
    if (onViewAll) {
      onViewAll();
    } else {
      navigate("/payments");
    }
  };

  const hasData = Array.isArray(data) && data.length > 0;

  return (
    <section className="min-w-0 bg-white border border-[#c2c6d5]/60 rounded-[10px] min-[651px]:rounded-[12px] p-3 min-[651px]:p-4 shadow-[0_4px_14px_rgba(0,0,0,0.06)] overflow-hidden min-[1051px]:max-[1300px]:col-span-2 min-[1301px]:col-auto flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-center gap-3">
          <h3 className="m-0 text-[15px] min-[651px]:text-[17.5px] font-extrabold tracking-[-0.02em] text-[#191b23]">
            Payments Summary
          </h3>
          <button
            className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold flex items-center gap-1.5 cursor-pointer transition-opacity duration-180 hover:opacity-80"
            onClick={handleViewAll}
          >
            View all
          </button>
        </div>
        <span className="block mt-2 text-[13.5px] text-[#10172f] font-semibold">Total Collected</span>
        <strong className="block text-[24px] font-normal text-[#10172f] mt-px">{total}</strong>
        {trend ? (
          <span className="flex items-center gap-1 mt-[3px] text-[10.5px] font-bold text-[#0b6b1d]">
            <FiTrendingUp />
            {trend} <em className="not-italic text-[#424753] font-medium">{periodSubtitle}</em>
          </span>
        ) : (
          <small className="block mt-[3px] text-[10.5px] text-[#737785]">{periodSubtitle}</small>
        )}
      </div>

      <div className="mt-3">
        {hasData ? (
          <div className="grid grid-cols-1 min-[651px]:grid-cols-2 min-[901px]:max-[1300px]:grid-cols-4 min-[1301px]:grid-cols-1 gap-2.5">
            {data.map(([n, a, p, w, c]) => (
              <div className="space-y-1" key={n}>
                <div className="grid grid-cols-[1fr_auto_auto] gap-2 text-[12px]">
                  <span className="font-medium text-[#191b23]">{n}</span>
                  <strong className="font-medium text-[#424753]">{a}</strong>
                  <b className="font-medium text-[#191b23]">{p}</b>
                </div>
                <div className="h-1 rounded-full bg-[#ededf8] overflow-hidden mt-[3px]">
                  <span
                    className={`block h-full transition-all duration-300 ${COLOR_MAP[c] || "bg-[#1d64d8]"}`}
                    style={{ width: `${w}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="min-h-[110px] flex flex-col items-center justify-center border border-dashed border-[#eceef5] rounded-lg text-[#737785] gap-1">
            <span className="text-[12px] font-semibold">No payment data available</span>
            <span className="text-[10.5px] text-[#9aa0b0]">Payment channels will appear here</span>
          </div>
        )}
      </div>
    </section>
  );
}
