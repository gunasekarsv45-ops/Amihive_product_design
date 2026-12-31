import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiLock } from "react-icons/fi";

export default function CheckoutStepProcessing({ isDone }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -40, scale: 0.98 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center justify-center h-full p-8 text-center gap-5 bg-white relative overflow-hidden"
    >
      {/* Precision Radar Morph Container */}
      <motion.div
        animate={isDone ? { y: -16 } : { y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-24 h-24 flex items-center justify-center"
      >
        {/* Pulsing Outer Rings */}
        <motion.div
          animate={isDone ? { scale: 1.6, opacity: 0 } : { scale: [1, 1.45, 1], opacity: [0.35, 0, 0.35] }}
          transition={isDone ? { duration: 0.6 } : { duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 rounded-full bg-[#34745F]/20"
        />
        <motion.div
          animate={isDone ? { scale: 1.35, opacity: 0 } : { scale: [1, 1.25, 1], opacity: [0.5, 0.1, 0.5] }}
          transition={isDone ? { duration: 0.5, delay: 0.1 } : { duration: 2, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
          className="absolute inset-1 rounded-full bg-[#123B3A]/15"
        />

        {/* Central Orb */}
        <motion.div
          animate={
            isDone
              ? {
                  backgroundColor: "#E2F0EA",
                  borderColor: "#34745F",
                  scale: [1, 1.15, 1],
                  boxShadow: "0 10px 25px -5px rgba(52, 116, 95, 0.3)",
                }
              : { backgroundColor: "transparent", borderColor: "#DDE9E4" }
          }
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="w-18 h-18 rounded-full border-[3.5px] relative flex items-center justify-center z-10"
        >
          {/* Rotating Spinner */}
          {!isDone ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
              className="absolute inset-[-3.5px] rounded-full border-[3.5px] border-transparent border-t-[#123B3A] border-r-[#34745F]"
            />
          ) : null}

          {/* Icon Crossfade: Lock → Tick */}
          <AnimatePresence mode="wait">
            {!isDone ? (
              <motion.div
                key="lock"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.4, rotate: -20 }}
                transition={{ duration: 0.25 }}
                className="flex items-center justify-center text-[#123B3A]"
              >
                <FiLock className="text-2xl animate-pulse" />
              </motion.div>
            ) : (
              <motion.div
                key="tick"
                initial={{ opacity: 0, scale: 0.3, rotate: 30 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 18 }}
                className="flex items-center justify-center text-[#34745F]"
              >
                <svg
                  className="w-9 h-9"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <motion.path
                    d="M5 13l4 4L19 7"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.35, ease: "easeInOut" }}
                  />
                </svg>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>

      <motion.div
        animate={isDone ? { y: -8, opacity: [1, 0.9] } : { y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="space-y-1"
      >
        <h3 className="text-lg font-bold text-[#171B1B]">
          {isDone ? "Payment Verified!" : "Processing your payment"}
        </h3>
        <p className="text-xs text-[#707776] max-w-xs leading-relaxed mx-auto">
          {isDone
            ? "Your transaction is confirmed. Opening order confirmation..."
            : "Please wait, connecting securely with your selected payment provider..."}
        </p>
      </motion.div>

      {/* Security Assurance Pill */}
      <motion.div
        animate={isDone ? { opacity: 0, y: 10 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F6F2] border border-[#DDE9E4] text-[10px] text-[#707776] font-semibold"
      >
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            isDone ? "bg-[#34745F]" : "bg-[#34745F] animate-ping"
          }`}
        />
        <span>{isDone ? "Transaction verified & approved" : "End-to-end encrypted horology transaction"}</span>
      </motion.div>
    </motion.div>
  );
}
