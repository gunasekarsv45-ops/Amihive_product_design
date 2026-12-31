import React from "react";
import { FiBox } from "react-icons/fi";
import { topProducts as defaultTopProducts } from "./AnalyticsShared";

export default function TopSellingProducts({
  loading = false,
  topProducts = defaultTopProducts,
  onViewAll,
  className = "",
}) {
  const hasProducts = topProducts && topProducts.length > 0;

  return (
    <section
      className={`p-[18px_20px] max-md:p-3.5 min-h-[340px] max-md:min-h-0 flex flex-col bg-white border border-[#dfe4ef] rounded-[14px] shadow-[0_4px_14px_rgba(25,35,70,0.055)] ${className}`}
    >
      <div className="flex items-center justify-between gap-2.5 mb-3.5 max-md:flex-wrap max-md:gap-2">
        <h3 className="m-0 text-[15px] font-black text-[#191b23]">
          Top Selling Products
        </h3>
        <button
          type="button"
          className="border-0 bg-transparent text-[#0056c3] text-xs font-extrabold p-0 cursor-pointer transition-colors hover:text-[#003882] hover:underline"
          onClick={onViewAll}
        >
          View all
        </button>
      </div>

      <div className="w-full overflow-x-auto overflow-y-hidden max-md:hidden flex-1 flex flex-col">
        <table className="w-full border-separate border-spacing-0 mt-1.5 min-w-[300px]">
          <thead>
            <tr className="bg-[#f8f9fe]">
              <th className="h-[38px] text-[#191b23] text-xs font-extrabold px-2.5 border-0 whitespace-nowrap rounded-l-lg text-left">
                Product
              </th>
              <th className="h-[38px] text-[#191b23] text-xs font-extrabold px-2.5 pr-4 border-0 whitespace-nowrap text-right">
                Units Sold
              </th>
              <th className="h-[38px] text-[#191b23] text-xs font-extrabold px-2.5 pr-2.5 border-0 whitespace-nowrap rounded-r-lg text-right">
                Revenue
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <tr key={i}>
                  <td className="h-12 border-b border-[#f0f2f7] px-2.5 align-middle">
                    <div className="flex items-center gap-3">
                      <div
                        className="skeleton-shimmer"
                        style={{ width: 28, height: 28, borderRadius: 6 }}
                      />
                      <div
                        className="skeleton-shimmer"
                        style={{
                          width: 120,
                          height: 14,
                          borderRadius: 4,
                          marginLeft: 8,
                        }}
                      />
                    </div>
                  </td>
                  <td className="h-12 border-b border-[#f0f2f7] px-2.5 pr-4 align-middle text-right">
                    <div
                      className="skeleton-shimmer ml-auto"
                      style={{ width: 60, height: 14, borderRadius: 4 }}
                    />
                  </td>
                  <td className="h-12 border-b border-[#f0f2f7] px-2.5 pr-2.5 align-middle text-right">
                    <div
                      className="skeleton-shimmer ml-auto"
                      style={{ width: 70, height: 14, borderRadius: 4 }}
                    />
                  </td>
                </tr>
              ))
            ) : hasProducts ? (
              topProducts.map((product) => (
                <tr key={product.id || product.name}>
                  <td className="h-12 border-b border-[#f0f2f7] text-[13px] font-medium text-[#10172f] px-2.5 align-middle">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-lg bg-[#f4f6fa] border border-[#dfe4ef] grid place-items-center text-[17px] shrink-0">
                        {product.icon || "📦"}
                      </span>
                      <strong className="text-[13px] font-medium text-[#10172f]">
                        {product.name}
                      </strong>
                    </div>
                  </td>
                  <td className="h-12 border-b border-[#f0f2f7] text-[13px] font-medium text-[#10172f] px-2.5 pr-4 align-middle text-right whitespace-nowrap">
                    {(product.sold ?? product.unitsSold ?? 0).toLocaleString("en-IN")}
                  </td>
                  <td className="h-12 border-b border-[#f0f2f7] text-[13px] font-medium text-[#10172f] px-2.5 pr-2.5 align-middle text-right whitespace-nowrap">
                    ₹{(product.revenue ?? 0).toLocaleString("en-IN")}
                  </td>
                </tr>
              ))
            ) : null}
          </tbody>
        </table>

        {!loading && !hasProducts && (
          <div className="flex-1 min-h-[160px] flex flex-col items-center justify-center gap-2 text-center p-4 border border-dashed border-[#e2e8f0] rounded-lg bg-[#fafbfe] mt-3">
            <div className="w-10 h-10 rounded-full bg-[#f1f5f9] grid place-items-center text-[#94a3b8]">
              <FiBox size={18} />
            </div>
            <p className="text-[13px] font-semibold text-[#64748b] m-0">
              No top selling products recorded
            </p>
            <span className="text-[11px] text-[#94a3b8]">
              Product sales rankings will appear here as orders are placed.
            </span>
          </div>
        )}
      </div>

      {/* Mobile Card List for screens <= 768px */}
      <div className="hidden max-md:flex flex-col gap-2 mt-2.5">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="p-3 bg-[#f8f9fe] border border-[#edf0f6] rounded-[10px]"
            >
              <div className="skeleton-shimmer w-full h-8 rounded" />
            </div>
          ))
        ) : hasProducts ? (
          topProducts.map((product) => (
            <div
              className="flex items-center justify-between p-2.5 px-3 bg-[#f8f9fe] border border-[#edf0f6] rounded-[10px] gap-3"
              key={product.id || product.name}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <span className="w-9 h-9 rounded-lg bg-[#f4f6fa] border border-[#dfe4ef] grid place-items-center text-[17px] shrink-0">
                  {product.icon || "📦"}
                </span>
                <div className="flex flex-col min-w-0">
                  <strong className="text-[12.5px] font-bold text-[#10172f] truncate">
                    {product.name}
                  </strong>
                  <small className="text-[11px] text-[#667085] font-medium mt-0.5">
                    {(product.sold ?? product.unitsSold ?? 0).toLocaleString("en-IN")} units sold
                  </small>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[13px] font-bold text-[#10172f]">
                  ₹{(product.revenue ?? 0).toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="p-5 flex flex-col items-center justify-center gap-2 text-center border border-dashed border-[#e2e8f0] rounded-lg bg-[#fafbfe]">
            <p className="text-xs font-semibold text-[#64748b] m-0">
              No top products recorded
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
