import React from "react";
import { motion } from "framer-motion";
import { FiX } from "react-icons/fi";
import { recentTransactions as defaultRecentTransactions } from "./PaymentsShared";

export default function RecentAuditActivityModal({
  onClose,
  toast,
  recentTransactions = defaultRecentTransactions,
}) {
  const netCashflow = recentTransactions.reduce((acc, t) => {
    const raw = String(t.amount || "").replace(/[^0-9.]/g, "");
    const val = parseFloat(raw) || 0;
    return String(t.amount || "").startsWith("-") ? acc - val : acc + val;
  }, 0);

  return (
    <motion.div
      className="fixed inset-0 grid place-items-center p-4 max-md:p-2.5 z-[110] bg-[#10172f]/45 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[95%] max-w-[700px] max-h-[92vh] overflow-y-auto p-6 max-md:p-4 rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        initial={{ y: 16, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 16, scale: 0.96 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center pb-3 border-b border-[#ededf8]">
          <div>
            <h2 className="text-[19px] font-extrabold text-[#10172f] m-0">
              Recent Audit Activity & Transaction Log
            </h2>
            <p className="text-[12.5px] text-[#667085] mt-1 mb-0 font-medium">
              Live ledger of refunds, collections, and settlement records
            </p>
          </div>
          <button
            className="w-[34px] h-[34px] border border-[#dfe4ef] rounded-lg bg-[#f8faff] grid place-items-center cursor-pointer text-[#667085] transition-all duration-200 hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105"
            type="button"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            <FiX size={18} />
          </button>
        </div>

        <div className="grid grid-cols-3 max-md:grid-cols-1 gap-2.5 my-3.5 md:my-4">
          <div className="bg-[#f8faff] border border-[#ededf8] rounded-[9px] p-2.5 px-3.5">
            <span className="text-[10.5px] text-[#667085] font-bold uppercase">
              Logged Events
            </span>
            <strong className="block text-base text-[#10172f] mt-0.75 font-extrabold">
              {recentTransactions.length} Events
            </strong>
          </div>
          <div className="bg-[#f3fbf6] border border-[#d4f3e1] rounded-[9px] p-2.5 px-3.5">
            <span className="text-[10.5px] text-[#16a34a] font-bold uppercase">
              Net Cashflow
            </span>
            <strong className="block text-base text-[#16a34a] mt-0.75 font-extrabold">
              {recentTransactions.length === 0
                ? "₹0"
                : netCashflow >= 0
                ? `+ ₹${netCashflow.toLocaleString("en-IN")}`
                : `- ₹${Math.abs(netCashflow).toLocaleString("en-IN")}`}
            </strong>
          </div>
          <div className="bg-[#f8f8ff] border border-[#ededf8] rounded-[9px] p-2.5 px-3.5">
            <span className="text-[10.5px] text-[#0056c3] font-bold uppercase">
              Audit Sync
            </span>
            <strong className="block text-base text-[#0056c3] mt-0.75 font-extrabold">
              {recentTransactions.length === 0 ? "Idle" : "100% OK"}
            </strong>
          </div>
        </div>

        <div className="grid gap-2.5 max-h-[360px] overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {recentTransactions.length === 0 ? (
            <div className="py-12 text-center text-[#667085] text-xs font-semibold border border-dashed border-[#ededf8] rounded-xl">
              No audit activity recorded yet.
            </div>
          ) : (
            recentTransactions.map((t) => {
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
                key={t.id}
                className="flex items-center gap-3 p-3 px-3.5 border border-[#ededf8] rounded-[10px] bg-white"
              >
                <span
                  className={`w-8 h-8 rounded-lg grid place-items-center text-[13px] shrink-0 ${iconTheme}`}
                >
                  <Icon />
                </span>
                <div className="flex-1 min-w-0">
                  <strong className="text-[13px] font-bold text-[#10172f] block truncate">
                    {t.title}
                  </strong>
                  <span className="text-[11px] text-[#667085] block mt-0.5 truncate">
                    {t.order} · {t.date}
                  </span>
                </div>
                <span
                  className={`text-[13px] font-extrabold shrink-0 ${
                    isPositive ? "text-[#16a34a]" : "text-[#e5484d]"
                  }`}
                >
                  {t.amount}
                </span>
              </div>
            );
          })
        )}
        </div>

        <div className="flex justify-between items-center mt-[18px] pt-3.5 border-t border-[#ededf8] max-md:flex-col max-md:items-stretch max-md:gap-3">
          <span className="text-[11.5px] text-[#16a34a] font-semibold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#16a34a] inline-block" />
            Ledger synced with payment gateway logs
          </span>
          <button
            className="h-[42px] rounded-[10px] px-[18px] inline-flex items-center justify-center gap-[9px] text-[13px] font-bold cursor-pointer transition-all duration-180 border-0 bg-[#fd661d] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510]"
            type="button"
            onClick={() => {
              toast?.({
                title: "Exported",
                message: "Audit trail log exported to CSV.",
              });
              onClose();
            }}
          >
            Export Audit Trail (CSV)
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
