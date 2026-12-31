import React from "react";
import { motion } from "framer-motion";
import { FiX } from "react-icons/fi";
import { paymentMethods as defaultPaymentMethods } from "./PaymentsShared";

export default function PaymentDistributionModal({
  onClose,
  toast,
  paymentMethods = defaultPaymentMethods,
}) {
  const totalTxns = paymentMethods.reduce((sum, item) => {
    const c = item.count ?? parseInt(String(item.value).split("(")[1]) ?? 0;
    return sum + (Number(c) || 0);
  }, 0);

  const primary = paymentMethods.length > 0 ? paymentMethods[0].label : "None";
  const primaryPct = paymentMethods.length > 0 ? paymentMethods[0].value.split(" ")[0] : "0%";

  return (
    <motion.div
      className="fixed inset-0 grid place-items-center p-4 max-md:p-2.5 z-[110] bg-[#10172f]/45 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-[95%] max-w-[680px] max-h-[92vh] overflow-y-auto p-6 max-md:p-4 rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.18)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        initial={{ y: 16, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 16, scale: 0.96 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center pb-3 border-b border-[#ededf8]">
          <div>
            <h2 className="text-[19px] font-extrabold text-[#10172f] m-0">
              Payment Methods Distribution & Share
            </h2>
            <p className="text-[12.5px] text-[#667085] mt-1 mb-0 font-medium">
              Comprehensive breakdown across {totalTxns.toLocaleString("en-IN")} processed customer transactions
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
              Total Payments
            </span>
            <strong className="block text-base text-[#10172f] mt-0.75 font-extrabold">
              {totalTxns.toLocaleString("en-IN")}
            </strong>
          </div>
          <div className="bg-[#f3fbf6] border border-[#d4f3e1] rounded-[9px] p-2.5 px-3.5">
            <span className="text-[10.5px] text-[#16a34a] font-bold uppercase">
              Primary Mode
            </span>
            <strong className="block text-base text-[#16a34a] mt-0.75 font-extrabold">
              {primary} ({primaryPct})
            </strong>
          </div>
          <div className="bg-[#f8f8ff] border border-[#ededf8] rounded-[9px] p-2.5 px-3.5">
            <span className="text-[10.5px] text-[#0056c3] font-bold uppercase">
              Active Methods
            </span>
            <strong className="block text-base text-[#0056c3] mt-0.75 font-extrabold">
              {paymentMethods.length} Methods
            </strong>
          </div>
        </div>

        <div className="grid gap-2.5 max-h-[360px] overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {paymentMethods.length === 0 ? (
            <div className="py-12 text-center text-[#667085] text-xs font-semibold border border-dashed border-[#ededf8] rounded-xl">
              No payment methods data recorded yet.
            </div>
          ) : (
            paymentMethods.map((item) => {
              const rawPercent = item.value.split("%")[0];
              const countStr = item.value.split("(")[1]?.replace(")", "") || "";
              return (
                <div
                  key={item.label}
                  className="p-3 px-3.5 border border-[#ededf8] rounded-[10px] bg-white"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full inline-block"
                        style={{ background: item.color }}
                      />
                      <strong className="text-[13.5px] font-bold text-[#10172f]">
                        {item.label}
                      </strong>
                    </div>
                    <div className="flex gap-3 items-center">
                      <span className="text-xs font-bold text-[#10172f]">
                        {countStr} txns
                      </span>
                      <span
                        className="text-xs font-extrabold"
                        style={{ color: item.color }}
                      >
                        {rawPercent}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-[#f3f3fe] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${rawPercent}%`,
                        background: item.color,
                      }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex justify-between items-center mt-[18px] pt-3.5 border-t border-[#ededf8] max-md:flex-col max-md:items-stretch max-md:gap-3">
          <span className="text-[11.5px] text-[#16a34a] font-semibold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#16a34a] inline-block" />
            Method distribution updated in real time
          </span>
          <button
            className="h-[42px] rounded-[10px] px-[18px] inline-flex items-center justify-center gap-[9px] text-[13px] font-bold cursor-pointer transition-all duration-180 border-0 bg-[#fd661d] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510]"
            type="button"
            onClick={() => {
              toast?.({
                title: "Exported",
                message: "Payment method distribution exported to CSV.",
              });
              onClose();
            }}
          >
            Export Distribution (CSV)
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
