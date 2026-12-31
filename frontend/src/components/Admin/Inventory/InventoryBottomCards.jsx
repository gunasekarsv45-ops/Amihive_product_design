import React from "react";
import { FiPackage } from "react-icons/fi";
import MasterPieChart from "../Universal/MasterPieChart";

export default function InventoryBottomCards({
  data = [],
  kpis = null,
  onOpenDistributionReport,
  onOpenLowStockModal,
  onSelectDrawerItem,
  onSelectPOItem,
  onOpenRestockReport,
}) {
  const activeItems = data.filter((x) => !x.archived);

  // Low stock items sorted by available (lowest first)
  const lowStockItems = [...activeItems.filter((x) => x.status === "Low Stock")].sort(
    (a, b) => (a.available ?? 0) - (b.available ?? 0)
  );

  // Restock recommendations: Low Stock or Out of Stock items
  const restockItems = activeItems.filter(
    (x) => x.status === "Low Stock" || x.status === "Out of Stock" || x.available <= x.reorder
  );

  // Compute 3-slice distribution from KPIs or active rows
  const total = kpis?.totalSkus ?? activeItems.length;
  const inStock = kpis?.inStock ?? activeItems.filter((x) => x.status === "In Stock").length;
  const lowStock = kpis?.lowStock ?? activeItems.filter((x) => x.status === "Low Stock").length;
  const outOfStock = kpis?.outOfStock ?? activeItems.filter((x) => x.status === "Out of Stock" || x.available <= 0).length;

  const inStockPct = total > 0 ? Math.round((inStock / total) * 100) : 0;
  const lowStockPct = total > 0 ? Math.round((lowStock / total) * 100) : 0;
  const outOfStockPct = total > 0 ? Math.max(0, 100 - inStockPct - lowStockPct) : 0;

  const pieData = [
    ["In Stock", `${inStock} (${inStockPct}%)`, "#1456c7"],
    ["Low Stock", `${lowStock} (${lowStockPct}%)`, "#ff7a1a"],
    ["Out of Stock", `${outOfStock} (${outOfStockPct}%)`, "#fb4a4a"],
  ];

  return (
    <section className="grid grid-cols-[1.05fr_1fr_1.25fr] gap-3.5 mt-5 max-[1250px]:grid-cols-2 max-[1049px]:grid-cols-1 max-[1250px]:[&>*:last-child]:col-span-2 max-[1049px]:[&>*:last-child]:col-span-1 w-full">
      {/* Card 1: Inventory Distribution Donut */}
      <article className="bg-white border border-[#c2c6d5]/62 rounded-xl shadow-[0_4px_14px_rgba(25,27,35,0.06)] p-4 flex flex-col min-w-0 max-md:p-4 max-md:rounded-xl box-border">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#ededf8]">
          <h3 className="m-0 text-[13px] font-extrabold text-[#10172f]">Inventory Distribution</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-[11px] font-bold p-0 cursor-pointer hover:underline"
            onClick={onOpenDistributionReport}
          >
            View all
          </button>
        </div>
        {total === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center text-[#667085] flex-1">
            <FiPackage size={24} className="mb-2 text-[#9aa2b1]" />
            <p className="text-xs font-semibold m-0">No inventory data to distribute.</p>
          </div>
        ) : (
          <MasterPieChart
            centerTitle="TOTAL SKUS"
            centerValue={Number(total).toLocaleString("en-IN")}
            data={pieData}
            shape="circle"
          />
        )}
      </article>

      {/* Card 2: Low Stock Items */}
      <section className="bg-white border border-[#c2c6d5]/62 rounded-xl shadow-[0_4px_14px_rgba(25,27,35,0.06)] p-4 flex flex-col min-w-0 max-md:p-4 max-md:rounded-xl box-border">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#ededf8] shrink-0">
          <h3 className="m-0 text-[13px] font-extrabold text-[#10172f]">Low Stock Items</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-[11px] font-bold p-0 cursor-pointer hover:underline"
            onClick={onOpenLowStockModal}
          >
            Restock
          </button>
        </div>
        <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto">
          {lowStockItems.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#667085] bg-[#fafbfe] rounded-lg border border-dashed border-[#c2c6d5] min-h-[160px]">
              <FiPackage size={24} className="mb-2 text-[#9aa2b1]" />
              <p className="text-xs font-semibold m-0">No low stock items currently detected.</p>
            </div>
          ) : (
            lowStockItems.slice(0, 5).map((x) => (
              <div
                className="flex items-center gap-2.5 py-2 px-3 border border-[#ededf8] rounded-[9px] bg-white transition-all duration-180 hover:bg-[#f8faff] hover:border-[#c2c6d5] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)] cursor-pointer"
                key={x.id}
                onClick={() => onSelectDrawerItem(x)}
              >
                <div className="w-9 h-9 border border-[#c2c6d5] bg-[#f8faff] rounded-lg grid place-items-center text-base shrink-0 overflow-hidden text-[#0056c3]">
                  <FiPackage size={16} />
                </div>
                <div className="flex-1 min-w-0 flex flex-col">
                  <strong className="block text-xs font-bold text-[#10172f] truncate">{x.product}</strong>
                  <small className="block text-[10.5px] text-[#667085] mt-0.5">SKU: {x.sku}</small>
                </div>
                <div className="ml-auto text-right shrink-0 pl-2">
                  <b className="text-[11px] text-[#d66c00] block font-extrabold">{x.available} left</b>
                  <span className="text-[10px] text-[#6c768b] block mt-0.5">Reorder level: {x.reorder}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Card 3: Restock Recommendations */}
      <section className="bg-white border border-[#c2c6d5]/62 rounded-xl shadow-[0_4px_14px_rgba(25,27,35,0.06)] p-4 flex flex-col min-w-0 max-md:p-4 max-md:rounded-xl box-border">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#ededf8] shrink-0">
          <h3 className="m-0 text-[13px] font-extrabold text-[#10172f]">Restock Recommendations</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-[11px] font-bold p-0 cursor-pointer hover:underline"
            onClick={onOpenRestockReport}
          >
            View all
          </button>
        </div>
        <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto">
          {restockItems.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#667085] bg-[#fafbfe] rounded-lg border border-dashed border-[#c2c6d5] min-h-[160px]">
              <FiPackage size={24} className="mb-2 text-[#9aa2b1]" />
              <p className="text-xs font-semibold m-0">All items meet healthy safety stock levels.</p>
            </div>
          ) : (
            restockItems.slice(0, 5).map((x) => (
              <div
                className="flex items-center gap-2.5 py-2 px-3 border border-[#ededf8] rounded-[9px] bg-white transition-all duration-180 hover:bg-[#f8faff] hover:border-[#c2c6d5] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)] cursor-pointer"
                key={x.id}
                onClick={() => onSelectPOItem(x)}
              >
                <div className="w-9 h-9 border border-[#c2c6d5] bg-[#f8faff] rounded-lg grid place-items-center text-base shrink-0 overflow-hidden text-[#0056c3]">
                  <FiPackage size={16} />
                </div>
                <div className="flex-1 min-w-0 flex flex-col">
                  <strong className="block text-xs font-bold text-[#10172f] truncate">{x.product}</strong>
                  <small className="block text-[10.5px] text-[#667085] mt-0.5">SKU: {x.sku}</small>
                </div>
                <div className="ml-auto text-right shrink-0 pl-2">
                  <span className="text-[11px] text-[#191b23] font-semibold block">
                    Reorder {Math.max(30, (x.reorder || 10) * 2)} units
                  </span>
                  <time className="block text-[10px] text-[#7a8497] mt-0.5">PO Suggested</time>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </section>
  );
}
