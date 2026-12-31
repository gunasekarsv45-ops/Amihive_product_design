import React from "react";
import { useNavigate } from "react-router-dom";
import MasterPieChart from "../Universal/MasterPieChart";

export default function DashboardSalesCategory({
  items = [],
  totalSales = "—",
  onViewAll,
}) {
  const navigate = useNavigate();

  const handleViewAll = () => {
    if (onViewAll) {
      onViewAll();
    } else {
      navigate("/analytics");
    }
  };

  const hasData = Array.isArray(items) && items.length > 0;

  return (
    <section className="min-w-0 bg-white border border-[#c2c6d5]/60 rounded-[10px] min-[651px]:rounded-[12px] p-3 min-[651px]:p-4 shadow-[0_4px_14px_rgba(0,0,0,0.06)] overflow-hidden flex flex-col max-[650px]:h-auto max-[650px]:min-h-0">
      <div className="flex justify-between items-center gap-3">
        <h3 className="m-0 text-[15px] min-[651px]:text-[17.5px] font-extrabold tracking-[-0.02em] text-[#191b23]">
          Sales by Category
        </h3>
        <button
          className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold flex items-center gap-1.5 cursor-pointer transition-opacity duration-180 hover:opacity-80"
          onClick={handleViewAll}
        >
          View all
        </button>
      </div>

      {hasData ? (
        <MasterPieChart
          shape="circle"
          centerTitle="TOTAL SALES"
          centerValue={totalSales}
          data={items}
        />
      ) : (
        <div className="flex-1 min-h-[180px] flex flex-col items-center justify-center border border-dashed border-[#eceef5] rounded-lg mt-3 text-[#737785] gap-1">
          <span className="text-[12px] font-semibold">No category sales data</span>
          <span className="text-[10.5px] text-[#9aa0b0]">Category breakdown will appear here</span>
        </div>
      )}
    </section>
  );
}
