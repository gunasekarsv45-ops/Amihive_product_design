import React from "react";
import { motion } from "framer-motion";
import { FiX } from "react-icons/fi";
import { gateways as defaultGateways } from "./PaymentsShared";

export default function TopGatewaysModal({
  onClose,
  toast,
  gateways = defaultGateways,
}) {
  const totalCount = gateways.reduce((sum, g) => {
    const raw = parseInt(String(g.count).replace(/,/g, "")) || 0;
    return sum + raw;
  }, 0);

  const primaryGw = gateways.length > 0 ? gateways[0].name : "None";
  const primaryShare = gateways.length > 0 ? gateways[0].percent : "0%";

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
              Top Payment Gateways & Routing Share
            </h2>
            <p className="text-[12.5px] text-[#667085] mt-1 mb-0 font-medium">
              Gateway volume, routing efficiency, and aggregate share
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
              Total Processed
            </span>
            <strong className="block text-base text-[#10172f] mt-0.75 font-extrabold">
              {totalCount.toLocaleString("en-IN")} Txns
            </strong>
          </div>
          <div className="bg-[#f3fbf6] border border-[#d4f3e1] rounded-[9px] p-2.5 px-3.5">
            <span className="text-[10.5px] text-[#16a34a] font-bold uppercase">
              Primary Gateway
            </span>
            <strong className="block text-base text-[#16a34a] mt-0.75 font-extrabold">
              {primaryGw} ({primaryShare})
            </strong>
          </div>
          <div className="bg-[#f8f8ff] border border-[#ededf8] rounded-[9px] p-2.5 px-3.5">
            <span className="text-[10.5px] text-[#0056c3] font-bold uppercase">
              Active Gateways
            </span>
            <strong className="block text-base text-[#0056c3] mt-0.75 font-extrabold">
              {gateways.length} Gateways
            </strong>
          </div>
        </div>

        <div className="grid gap-2.5 max-h-[360px] overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {gateways.length === 0 ? (
            <div className="py-12 text-center text-[#667085] text-xs font-semibold border border-dashed border-[#ededf8] rounded-xl">
              No gateway records available yet.
            </div>
          ) : (
            gateways.map((g) => {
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
                key={g.name}
                className="flex items-center gap-3 p-3 px-3.5 border border-[#ededf8] rounded-[10px] bg-white"
              >
                <div className="w-[34px] h-[34px] rounded-lg bg-[#e7efff] border border-[#dfe4ef] text-[#0056c3] grid place-items-center text-xs font-extrabold shrink-0">
                  {mark}
                </div>
                <div className="flex-1 min-w-0">
                  <strong className="text-[13.5px] font-extrabold text-[#10172f] block">
                    {g.name}
                  </strong>
                  <span className="text-[11px] text-[#667085]">
                    {g.count} transactions processed
                  </span>
                </div>
                <div className="text-right">
                  <strong className="block text-[13px] font-extrabold text-[#16a34a]">
                    {g.percent}
                  </strong>
                  <small className="block text-[10.5px] text-[#667085] mt-0.25">
                    Routing Share
                  </small>
                </div>
              </div>
            );
          })
        )}
        </div>

        <div className="flex justify-between items-center mt-[18px] pt-3.5 border-t border-[#ededf8] max-md:flex-col max-md:items-stretch max-md:gap-3">
          <span className="text-[11.5px] text-[#16a34a] font-semibold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#16a34a] inline-block" />
            Gateway webhooks connected & active
          </span>
          <button
            className="h-[42px] rounded-[10px] px-[18px] inline-flex items-center justify-center gap-[9px] text-[13px] font-bold cursor-pointer transition-all duration-180 border-0 bg-[#fd661d] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510]"
            type="button"
            onClick={() => {
              toast?.({
                title: "Exported",
                message: "Gateway statistics exported to CSV.",
              });
              onClose();
            }}
          >
            Export Gateways (CSV)
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
