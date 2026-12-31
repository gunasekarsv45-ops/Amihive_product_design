import React from "react";
import { motion } from "framer-motion";

export default function RowMenu({ payment, onSelect, onRefund, onRetry, onClose }) {
  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-transparent"
        onClick={onClose}
      />
      <motion.div
        className="absolute right-0 top-9 w-[165px] z-50 p-1.5 border border-[#c2c6d5] rounded-lg bg-white shadow-[0_4px_14px_rgba(0,0,0,0.06)]"
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -5 }}
      >
        <button
          type="button"
          className="w-full h-8 px-2.5 border-0 rounded-md bg-transparent text-left text-xs font-semibold text-[#191b23] cursor-pointer transition-colors hover:bg-[#f5f7fb] hover:text-[#0056c3] flex items-center"
          onClick={() => {
            onSelect(payment);
            onClose();
          }}
        >
          View payment details
        </button>
        {payment.status === "Success" && (
          <button
            type="button"
            className="w-full h-8 px-2.5 border-0 rounded-md bg-transparent text-left text-xs font-semibold text-[#d32f2f] cursor-pointer transition-colors hover:bg-[#ffe2df] flex items-center"
            onClick={() => {
              onRefund(payment);
              onClose();
            }}
          >
            Issue refund
          </button>
        )}
        {payment.status === "Failed" && (
          <button
            type="button"
            className="w-full h-8 px-2.5 border-0 rounded-md bg-transparent text-left text-xs font-semibold text-[#0056c3] cursor-pointer transition-colors hover:bg-[#f0f5ff] flex items-center"
            onClick={() => {
              onRetry(payment);
              onClose();
            }}
          >
            Retry payment
          </button>
        )}
        <button
          type="button"
          className="w-full h-8 px-2.5 border-0 rounded-md bg-transparent text-left text-xs font-semibold text-[#191b23] cursor-pointer transition-colors hover:bg-[#f5f7fb] hover:text-[#0056c3] flex items-center"
          onClick={onClose}
        >
          Download receipt
        </button>
      </motion.div>
    </>
  );
}
