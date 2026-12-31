import React from "react";
import { FiShoppingBag } from "react-icons/fi";
import { recentOrders as defaultRecentOrders } from "./AnalyticsShared";

function getStatusClasses(status) {
  const s = status?.toLowerCase();
  if (s === "delivered") return "bg-[#ddf7e4] text-[#159a43]";
  if (s === "shipped") return "bg-[#e4efff] text-[#1670e8]";
  return "bg-[#fff0df] text-[#f07413]";
}

export default function RecentOrders({
  loading = false,
  recentOrders = defaultRecentOrders,
  onViewAll,
  className = "",
}) {
  const hasOrders = recentOrders && recentOrders.length > 0;

  return (
    <section
      className={`p-[18px_20px] max-md:p-3.5 min-h-[340px] max-md:min-h-0 flex flex-col bg-white border border-[#dfe4ef] rounded-[14px] shadow-[0_4px_14px_rgba(25,35,70,0.055)] ${className}`}
    >
      <div className="flex items-center justify-between gap-2.5 mb-3.5 max-md:flex-wrap max-md:gap-2">
        <h3 className="m-0 text-[15px] font-black text-[#191b23]">
          Recent Orders
        </h3>
        <button
          type="button"
          className="border-0 bg-transparent text-[#0056c3] text-xs font-extrabold p-0 cursor-pointer transition-colors hover:text-[#003882] hover:underline"
          onClick={onViewAll}
        >
          View all orders
        </button>
      </div>

      <div className="w-full overflow-x-auto overflow-y-hidden max-md:hidden flex-1 flex flex-col">
        <table className="w-full border-separate border-spacing-0 mt-1.5">
          <thead>
            <tr className="bg-[#f8f9fe]">
              <th className="h-[38px] text-[#191b23] text-xs font-extrabold px-2.5 border-0 whitespace-nowrap rounded-l-lg text-left">
                Order ID
              </th>
              <th className="h-[38px] text-[#191b23] text-xs font-extrabold px-2.5 border-0 whitespace-nowrap text-left">
                Customer
              </th>
              <th className="h-[38px] text-[#191b23] text-xs font-extrabold px-2.5 pr-3.5 border-0 whitespace-nowrap text-right">
                Amount
              </th>
              <th className="h-[38px] text-[#191b23] text-xs font-extrabold px-2.5 pr-2.5 border-0 whitespace-nowrap rounded-r-lg text-right">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <tr key={i}>
                  <td className="h-12 border-b border-[#f0f2f7] px-2.5 align-middle">
                    <div
                      className="skeleton-shimmer"
                      style={{ width: 70, height: 14, borderRadius: 4 }}
                    />
                  </td>
                  <td className="h-12 border-b border-[#f0f2f7] px-2.5 align-middle">
                    <div
                      className="skeleton-shimmer"
                      style={{ width: 90, height: 14, borderRadius: 4 }}
                    />
                  </td>
                  <td className="h-12 border-b border-[#f0f2f7] px-2.5 pr-3.5 align-middle text-right">
                    <div
                      className="skeleton-shimmer ml-auto"
                      style={{ width: 60, height: 14, borderRadius: 4 }}
                    />
                  </td>
                  <td className="h-12 border-b border-[#f0f2f7] px-2.5 pr-2.5 align-middle text-right">
                    <div
                      className="skeleton-shimmer ml-auto"
                      style={{ width: 50, height: 18, borderRadius: 999 }}
                    />
                  </td>
                </tr>
              ))
            ) : hasOrders ? (
              recentOrders.map((order) => (
                <tr key={order.id} className="last:border-b-0">
                  <td className="h-12 border-b border-[#f0f2f7] text-[12.5px] font-bold text-[#0056c3] font-mono px-2.5 align-middle whitespace-nowrap text-left">
                    {order.id?.startsWith?.("#") ? order.id : `#${order.id || order.orderNumber}`}
                  </td>
                  <td className="h-12 border-b border-[#f0f2f7] text-[12.5px] font-medium text-[#10172f] px-2.5 align-middle whitespace-nowrap text-left">
                    {order.customer || order.customerName || "Customer"}
                  </td>
                  <td className="h-12 border-b border-[#f0f2f7] text-[12.5px] font-medium text-[#10172f] px-2.5 pr-3.5 align-middle whitespace-nowrap text-right">
                    ₹{(order.amount ?? order.totalAmount ?? 0).toLocaleString("en-IN")}
                  </td>
                  <td className="h-12 border-b border-[#f0f2f7] px-2.5 pr-2.5 align-middle whitespace-nowrap text-right">
                    <span
                      className={`inline-flex items-center justify-center h-[22px] px-2.5 rounded-full text-[10.5px] font-extrabold ${getStatusClasses(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : null}
          </tbody>
        </table>

        {!loading && !hasOrders && (
          <div className="flex-1 min-h-[160px] flex flex-col items-center justify-center gap-2 text-center p-4 border border-dashed border-[#e2e8f0] rounded-lg bg-[#fafbfe] mt-3">
            <div className="w-10 h-10 rounded-full bg-[#f1f5f9] grid place-items-center text-[#94a3b8]">
              <FiShoppingBag size={18} />
            </div>
            <p className="text-[13px] font-semibold text-[#64748b] m-0">
              No recent orders found
            </p>
            <span className="text-[11px] text-[#94a3b8]">
              Incoming orders will appear in real-time here.
            </span>
          </div>
        )}
      </div>

      {/* Mobile Orders List for screens <= 768px */}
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
        ) : hasOrders ? (
          recentOrders.map((order) => (
            <div
              className="flex flex-col gap-2 p-2.5 px-3 bg-[#f8f9fe] border border-[#edf0f6] rounded-[10px]"
              key={order.id}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0056c3] font-mono">
                  {order.id?.startsWith?.("#") ? order.id : `#${order.id || order.orderNumber}`}
                </span>
                <span
                  className={`inline-flex items-center justify-center h-[22px] px-2.5 rounded-full text-[10.5px] font-extrabold ${getStatusClasses(
                    order.status
                  )}`}
                >
                  {order.status}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex flex-col">
                  <small className="text-[10px] text-[#667085] uppercase font-bold tracking-[0.02em]">
                    Customer
                  </small>
                  <strong className="text-[12.5px] font-semibold text-[#10172f] mt-0.5">
                    {order.customer || order.customerName || "Customer"}
                  </strong>
                </div>
                <div className="text-right flex flex-col">
                  <small className="text-[10px] text-[#667085] uppercase font-bold tracking-[0.02em]">
                    Amount
                  </small>
                  <strong className="text-[13px] font-bold text-[#10172f] mt-0.5">
                    ₹{(order.amount ?? order.totalAmount ?? 0).toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="p-5 flex flex-col items-center justify-center gap-2 text-center border border-dashed border-[#e2e8f0] rounded-lg bg-[#fafbfe]">
            <p className="text-xs font-semibold text-[#64748b] m-0">
              No recent orders found
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
