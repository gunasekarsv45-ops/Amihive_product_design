import React from "react";
import MasterPieChart from "../Universal/MasterPieChart";
import {
  paymentMethods as defaultPaymentMethods,
  gateways as defaultGateways,
  recentTransactions as defaultRecentTransactions,
} from "./PaymentsShared";

export default function PaymentsSummaryGrid({
  loading = false,
  paymentMethods = defaultPaymentMethods,
  gateways = defaultGateways,
  recentTransactions = defaultRecentTransactions,
  onOpenDistributionModal,
  onOpenGatewaysModal,
  onOpenAuditModal,
}) {
  return (
    <section className="grid grid-cols-1 min-[1201px]:grid-cols-3 gap-3.5 mb-4 max-md:grid-cols-1 max-md:gap-3">
      {/* Card 1: Payment Methods Distribution */}
      <section className="p-4 bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex flex-col">
        <div className="flex items-center justify-between gap-2.5 mb-3">
          <h3 className="m-0 text-sm font-extrabold text-[#10172f]">Payment Methods Distribution</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold cursor-pointer p-0 transition-opacity hover:opacity-80 hover:underline"
            onClick={onOpenDistributionModal}
          >
            View all
          </button>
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
                style={{ width: 60, height: 14, borderRadius: 4 }}
              />
              <div
                className="skeleton-shimmer"
                style={{ width: 60, height: 14, borderRadius: 4 }}
              />
              <div
                className="skeleton-shimmer"
                style={{ width: 60, height: 14, borderRadius: 4 }}
              />
            </div>
          </div>
        ) : paymentMethods.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#667085] min-h-[220px]">
            <span className="w-10 h-10 rounded-full bg-[#f3f3fe] text-[#0056c3] grid place-items-center text-lg mb-2">
              📊
            </span>
            <strong className="text-xs font-bold text-[#191b23]">No payment methods data</strong>
            <p className="text-[11px] text-[#667085] mt-1 m-0">
              Method distribution will appear once customer transactions are recorded.
            </p>
          </div>
        ) : (
          <div
            style={{ cursor: "pointer", flex: 1, display: "flex" }}
            onClick={onOpenDistributionModal}
          >
            <MasterPieChart
              centerTitle="TOTAL PAYMENTS"
              centerValue={String(
                paymentMethods.reduce((sum, item) => sum + (item.count || 0), 0)
              )}
              data={paymentMethods.map((item) => [
                item.label,
                item.value,
                item.color,
              ])}
              shape="circle"
              onItemClick={onOpenDistributionModal}
            />
          </div>
        )}
      </section>

      {/* Card 2: Top Payment Gateways */}
      <section className="p-4 bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex flex-col">
        <div className="flex items-center justify-between gap-2.5 mb-3">
          <h3 className="m-0 text-sm font-extrabold text-[#10172f]">Top Payment Gateways</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold cursor-pointer p-0 transition-opacity hover:opacity-80 hover:underline"
            onClick={onOpenGatewaysModal}
          >
            View all
          </button>
        </div>
        {loading ? (
          <div className="grid gap-2 mt-1.5 max-h-[200px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {Array.from({ length: 4 }).map((_, i) => (
              <div className="flex items-center gap-2.5 p-2 px-3 border border-[#ededf8] rounded-[9px] bg-white" key={i}>
                <div
                  className="skeleton-shimmer"
                  style={{ width: 32, height: 32, borderRadius: "50%" }}
                />
                <div style={{ flex: 1, marginLeft: 10 }}>
                  <div
                    className="skeleton-shimmer"
                    style={{ width: 80, height: 14, borderRadius: 4 }}
                  />
                </div>
                <div className="ml-auto text-right">
                  <div
                    className="skeleton-shimmer"
                    style={{ width: 50, height: 14, borderRadius: 4 }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : gateways.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#667085] min-h-[180px]">
            <span className="w-10 h-10 rounded-full bg-[#f3f3fe] text-[#0056c3] grid place-items-center text-lg mb-2">
              🏦
            </span>
            <strong className="text-xs font-bold text-[#191b23]">No gateway metrics</strong>
            <p className="text-[11px] text-[#667085] mt-1 m-0">
              Gateways will populate when checkout payments are processed.
            </p>
          </div>
        ) : (
          <div className="grid gap-2 mt-1.5 max-h-[200px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {gateways.map((g) => {
              const mark =
                g.name === "Razorpay"
                  ? "RA"
                  : g.name === "UPI"
                  ? "UP"
                  : g.name === "Paytm"
                  ? "PA"
                  : g.name === "Cashfree"
                  ? "CA"
                  : "ST";
              return (
                <div
                  className="flex items-center gap-2.5 p-2 px-3 border border-[#ededf8] rounded-[9px] bg-white transition-all duration-180 hover:bg-[#f8faff] hover:border-[#c2c6d5] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)] cursor-pointer max-md:p-2.5 max-md:px-3 max-md:rounded-[10px]"
                  key={g.name}
                  onClick={onOpenGatewaysModal}
                >
                  <span className="w-8 h-8 rounded-lg grid place-items-center bg-[#e7efff] text-[#0056c3] text-xs font-extrabold border border-[#dfe4ef] shrink-0">
                    {mark}
                  </span>
                  <div className="flex-1 min-w-0">
                    <strong className="block text-[13px] font-bold text-[#10172f] truncate">
                      {g.name}
                    </strong>
                  </div>
                  <div className="ml-auto text-right shrink-0">
                    <span className="text-[12.5px] font-bold text-[#10172f] block">{g.count}</span>
                    <span className="text-[11px] font-bold text-[#16a34a] mt-[1px] block">{g.percent}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Card 3: Recent Audit Activity */}
      <section className="p-4 bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex flex-col">
        <div className="flex items-center justify-between gap-2.5 mb-3">
          <h3 className="m-0 text-sm font-extrabold text-[#10172f]">Recent Audit Activity</h3>
          <button
            type="button"
            className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold cursor-pointer p-0 transition-opacity hover:opacity-80 hover:underline"
            onClick={onOpenAuditModal}
          >
            View all
          </button>
        </div>
        {loading ? (
          <div className="grid gap-2 mt-1.5 max-h-[200px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {Array.from({ length: 3 }).map((_, i) => (
              <div className="flex items-center gap-2.5 p-2 px-3 border border-[#ededf8] rounded-[9px] bg-white" key={i}>
                <div
                  className="skeleton-shimmer"
                  style={{ width: 32, height: 32, borderRadius: 8 }}
                />
                <div style={{ flex: 1, marginLeft: 10 }}>
                  <div
                    className="skeleton-shimmer"
                    style={{
                      width: 100,
                      height: 14,
                      borderRadius: 4,
                      marginBottom: 5,
                    }}
                  />
                  <div
                    className="skeleton-shimmer"
                    style={{ width: 120, height: 12, borderRadius: 4 }}
                  />
                </div>
                <div className="ml-auto">
                  <div
                    className="skeleton-shimmer"
                    style={{ width: 60, height: 14, borderRadius: 4 }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : recentTransactions.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#667085] min-h-[180px]">
            <span className="w-10 h-10 rounded-full bg-[#f3f3fe] text-[#0056c3] grid place-items-center text-lg mb-2">
              📋
            </span>
            <strong className="text-xs font-bold text-[#191b23]">No audit activity</strong>
            <p className="text-[11px] text-[#667085] mt-1 m-0">
              Recent ledger and audit logs will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-2 mt-1.5 max-h-[200px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {recentTransactions.map((t) => {
              const Icon = t.icon;
              const isPositive = t.amount.startsWith("+");
              let iconTheme = "bg-[#efe8ff] text-[#7851db] border border-[#dfd0ff]";
              if (t.tone === "blue") {
                iconTheme = "bg-[#e3edff] text-[#0056c3] border border-[#cadcff]";
              } else if (t.tone === "orange") {
                iconTheme = "bg-[#fff0d8] text-[#d66c00] border border-[#ffe1b5]";
              }

              return (
                <div
                  className="flex items-center gap-2.5 p-2 px-3 border border-[#ededf8] rounded-[9px] bg-white transition-all duration-180 hover:bg-[#f8faff] hover:border-[#c2c6d5] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)] cursor-pointer max-md:p-2.5 max-md:px-3 max-md:rounded-[10px]"
                  key={t.id}
                  onClick={onOpenAuditModal}
                >
                  <span className={`w-8 h-8 rounded-lg grid place-items-center text-[13px] shrink-0 ${iconTheme}`}>
                    <Icon />
                  </span>
                  <div className="flex-1 min-w-0">
                    <strong className="block text-xs font-bold text-[#10172f] truncate">{t.title}</strong>
                    <span className="block mt-[2px] text-[#64748b] text-[10.5px] truncate">
                      {t.order} · {t.date}
                    </span>
                  </div>
                  <span
                    className={`text-[12.5px] font-extrabold shrink-0 ${
                      isPositive ? "text-[#16a34a]" : "text-[#e5484d]"
                    }`}
                  >
                    {t.amount}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </section>
  );
}
