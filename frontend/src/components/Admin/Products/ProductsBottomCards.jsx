import React, { useMemo } from "react";
import { FiPackage, FiClock } from "react-icons/fi";
import MasterPieChart from "../Universal/MasterPieChart";

export default function ProductsBottomCards({
  products = [],
  loading = false,
  onOpenCategoriesModal,
  onNavigateInventory,
  onOpenUpdatesModal,
}) {
  const categoryData = useMemo(() => {
    if (!products || products.length === 0) return [];
    const counts = {};
    products.forEach((p) => {
      const cat = p.category ? p.category.split(">")[0].trim() : "General";
      counts[cat] = (counts[cat] || 0) + 1;
    });
    const palette = ["#1456c7", "#2f7be8", "#ff7a1a", "#fb4a4a", "#7aa994", "#8e99ad"];
    const total = products.length;
    let accumulated = 0;
    const gradientParts = [];

    const sortedEntries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const topEntries = sortedEntries.slice(0, 5);
    if (sortedEntries.length > 5) {
      const othersCount = sortedEntries.slice(5).reduce((sum, [, c]) => sum + c, 0);
      topEntries.push(["Others", othersCount]);
    }

    const items = topEntries.map(([cat, count], idx) => {
      const pct = (count / total) * 100;
      const color = palette[idx % palette.length];
      gradientParts.push(`${color} ${accumulated.toFixed(1)}% ${(accumulated + pct).toFixed(1)}%`);
      accumulated += pct;
      return [cat, `${count} (${pct.toFixed(1)}%)`, color];
    });
    return { items, gradient: `conic-gradient(${gradientParts.join(", ")})` };
  }, [products]);

  const lowStockItems = useMemo(() => {
    if (!products || products.length === 0) return [];
    return products
      .filter((p) => {
        const available = Number(p.available) || 0;
        const reorder = Number(p.reorder) || 10;
        return available <= reorder || p.status === "Low Stock" || p.status === "Out of Stock";
      })
      .sort((a, b) => (Number(a.available) || 0) - (Number(b.available) || 0));
  }, [products]);

  const recentUpdates = useMemo(() => {
    if (!products || products.length === 0) return [];
    return [...products]
      .sort((a, b) => new Date(b.rawUpdatedAt || b.updatedAt || 0) - new Date(a.rawUpdatedAt || a.updatedAt || 0))
      .slice(0, 5)
      .map((p) => ({
        name: p.name,
        sku: p.sku || (p.id ? `SKU-${p.id}` : "—"),
        action: "Status",
        change: p.status || "Active",
        updated: p.updated || "Recently",
      }));
  }, [products]);

  return (
    <div className="grid grid-cols-[1.05fr_1fr_1.25fr] gap-3.5 mt-5 max-[1250px]:grid-cols-2 max-[1049px]:grid-cols-1 max-[1250px]:[&>*:last-child]:col-span-2 max-[1049px]:[&>*:last-child]:col-span-1 items-stretch">
      {/* Card 1: Top Categories */}
      <section className="bg-white border border-[#c2c6d5]/62 rounded-xl shadow-[0_4px_14px_rgba(25,27,35,0.06)] p-4 flex flex-col min-w-0 max-md:p-4 max-md:rounded-xl">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#ededf8] shrink-0">
          <h3 className="m-0 text-[13px] font-extrabold text-[#10172f]">Top Categories</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-[11px] font-bold p-0 cursor-pointer hover:underline"
            onClick={onOpenCategoriesModal}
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
        ) : categoryData.items && categoryData.items.length > 0 ? (
          <MasterPieChart
            centerTitle="TOTAL PRODUCTS"
            centerValue={String(products.length)}
            data={categoryData.items}
            conicGradient={categoryData.gradient}
            shape="circle"
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#667085] bg-[#fafbfe] rounded-lg border border-dashed border-[#c2c6d5] min-h-[180px]">
            <FiPackage size={24} className="text-[#94a3b8] mb-1.5" />
            <p className="text-xs font-semibold">No category data available yet.</p>
          </div>
        )}
      </section>

      {/* Card 2: Low Stock Items */}
      <section className="bg-white border border-[#c2c6d5]/62 rounded-xl shadow-[0_4px_14px_rgba(25,27,35,0.06)] p-4 flex flex-col min-w-0 max-md:p-4 max-md:rounded-xl">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#ededf8] shrink-0">
          <h3 className="m-0 text-[13px] font-extrabold text-[#10172f]">Low Stock Items</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-[11px] font-bold p-0 cursor-pointer hover:underline"
            onClick={() =>
              onNavigateInventory({ status: "Low Stock", tab: "Low Stock" })
            }
          >
            View all
          </button>
        </div>
        {loading ? (
          <div className="flex-1 min-h-0 flex flex-col gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-2.5 py-2 px-3 border border-[#ededf8] rounded-[9px] bg-white">
                <div className="w-9 h-9 skeleton-shimmer rounded-lg shrink-0" />
                <div className="flex-1 flex flex-col gap-1.5">
                  <div className="skeleton-shimmer h-3.5 w-32 rounded" />
                  <div className="skeleton-shimmer h-2.5 w-20 rounded" />
                </div>
                <div className="skeleton-shimmer h-4 w-16 rounded ml-auto" />
              </div>
            ))}
          </div>
        ) : lowStockItems.length > 0 ? (
          <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto">
            {lowStockItems.slice(0, 5).map((p) => {
              const isOut = Number(p.available) <= 0 || p.status === "Out of Stock";
              return (
                <div
                  className="flex items-center gap-2.5 py-2 px-3 border border-[#ededf8] rounded-[9px] bg-white transition-all duration-180 hover:bg-[#f8faff] hover:border-[#c2c6d5] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)] cursor-pointer"
                  key={p.id || p.sku}
                  onClick={() =>
                    onNavigateInventory({ status: "Low Stock", tab: "Low Stock" })
                  }
                >
                  <div className="w-9 h-9 border border-[#c2c6d5] bg-[#f8faff] rounded-lg grid place-items-center text-base shrink-0 overflow-hidden text-[#0056c3]">
                    <FiPackage size={16} />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <strong className="block text-xs font-bold text-[#10172f] truncate">{p.name}</strong>
                    <small className="block text-[10.5px] text-[#667085] mt-0.5">{p.sku}</small>
                  </div>
                  <div className="ml-auto text-right shrink-0 pl-2">
                    <b className={`text-[11px] block font-extrabold ${isOut ? "text-[#d32f2f]" : "text-[#d66c00]"}`}>
                      {isOut ? "Out of Stock" : `${p.available ?? 0} in stock`}
                    </b>
                    <span className="text-[10px] text-[#6c768b] block mt-0.5">Reorder level: {p.reorder || 10}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#667085] bg-[#fafbfe] rounded-lg border border-dashed border-[#c2c6d5] min-h-[180px]">
            <FiPackage size={24} className="text-[#94a3b8] mb-1.5" />
            <p className="text-xs font-semibold">No low stock items detected.</p>
          </div>
        )}
      </section>

      {/* Card 3: Recent Product Updates */}
      <section className="bg-white border border-[#c2c6d5]/62 rounded-xl shadow-[0_4px_14px_rgba(25,27,35,0.06)] p-4 flex flex-col min-w-0 max-md:p-4 max-md:rounded-xl">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#ededf8] shrink-0">
          <h3 className="m-0 text-[13px] font-extrabold text-[#10172f]">Recent Product Updates</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-[11px] font-bold p-0 cursor-pointer hover:underline"
            onClick={onOpenUpdatesModal}
          >
            View all
          </button>
        </div>
        {loading ? (
          <div className="flex-1 min-h-0 flex flex-col gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-2.5 py-2 px-3 border border-[#ededf8] rounded-[9px] bg-white">
                <div className="w-9 h-9 skeleton-shimmer rounded-lg shrink-0" />
                <div className="flex-1 flex flex-col gap-1.5">
                  <div className="skeleton-shimmer h-3.5 w-32 rounded" />
                  <div className="skeleton-shimmer h-2.5 w-24 rounded" />
                </div>
                <div className="skeleton-shimmer h-3 w-14 rounded ml-auto" />
              </div>
            ))}
          </div>
        ) : recentUpdates.length > 0 ? (
          <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto">
            {recentUpdates.map((item, i) => (
              <div
                className="flex items-center gap-2.5 py-2 px-3 border border-[#ededf8] rounded-[9px] bg-white transition-all duration-180 hover:bg-[#f8faff] hover:border-[#c2c6d5] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)]"
                key={i}
              >
                <div className="w-9 h-9 border border-[#c2c6d5] bg-[#f8faff] rounded-lg grid place-items-center text-base shrink-0 overflow-hidden text-[#0056c3]">
                  <FiPackage size={16} />
                </div>
                <div className="flex-1 min-w-0 flex flex-col">
                  <strong className="block text-xs font-bold text-[#10172f] truncate">{item.name}</strong>
                  <small className="block text-[10.5px] text-[#667085] mt-0.5">
                    {item.sku} · {item.action}:{" "}
                    <b
                      className={
                        item.change === "Published" || item.change === "Active"
                          ? "text-[#138a42]"
                          : "text-[#191b23]"
                      }
                    >
                      {item.change}
                    </b>
                  </small>
                </div>
                <div className="ml-auto text-right shrink-0 pl-2">
                  <time className="block text-[10px] text-[#7a8497] leading-[1.4] whitespace-nowrap">{item.updated}</time>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#667085] bg-[#fafbfe] rounded-lg border border-dashed border-[#c2c6d5] min-h-[180px]">
            <FiClock size={24} className="text-[#94a3b8] mb-1.5" />
            <p className="text-xs font-semibold">No recent product updates recorded.</p>
          </div>
        )}
      </section>
    </div>
  );
}
