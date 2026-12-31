import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiX, FiCheck, FiLock, FiAlertTriangle } from "react-icons/fi";
import { useCheckoutFlow } from "../../../context/CheckoutFlowContext";
import { useCart } from "../../../context/CartContext";
import CheckoutStepBar        from "./CheckoutStepBar";
import CheckoutStepAddress    from "./CheckoutStepAddress";
import CheckoutStepPayment    from "./CheckoutStepPayment";
import CheckoutStepReview     from "./CheckoutStepReview";
import CheckoutStepProcessing from "./CheckoutStepProcessing";
import CheckoutStepSuccess    from "./CheckoutStepSuccess";

export default function CheckoutModal() {
  const { isOpen, step, closeFlow, resetFlow } = useCheckoutFlow();
  const { amounts, quantities } = useCart();
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const isSuccess    = step === "success";
  const isProcessing = step === "processing";

  const handleRequestClose = () => {
    if (isProcessing) return;
    if (isSuccess) { resetFlow(); return; }
    setShowExitConfirm(true);
  };

  const handleConfirmExit = () => { setShowExitConfirm(false); closeFlow(); };
  const handleCancelExit  = () => { setShowExitConfirm(false); };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Dark backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
            onClick={!isProcessing && !isSuccess ? handleRequestClose : undefined}
          />

          {/* Bottom sheet on mobile / centered modal on desktop */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="fixed z-[101] inset-x-0 bottom-0 sm:inset-0 flex items-end sm:items-center justify-center pointer-events-none p-0 sm:p-4"
          >
            <div
              className="relative bg-white w-full sm:max-w-lg pointer-events-auto flex flex-col overflow-hidden rounded-t-[28px] sm:rounded-3xl shadow-2xl max-h-[92dvh] h-[92dvh]"
            >
              {/* Header */}
              {!isSuccess && !isProcessing && step !== "processing_done" && (
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-white">
                  <div className="flex items-center gap-2.5">
                    <motion.div
                      animate={
                        step === "processing_done"
                          ? { backgroundColor: "#E2F0EA", color: "#34745F", scale: [1, 1.15, 1] }
                          : { backgroundColor: "#E2F0EA", color: "#123B3A" }
                      }
                      transition={{ duration: 0.3 }}
                      className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                    >
                      <AnimatePresence mode="wait">
                        {step === "processing_done" ? (
                          <motion.div
                            key="hdr-check"
                            initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                            transition={{ type: "spring", stiffness: 350, damping: 20 }}
                          >
                            <FiCheck className="text-sm stroke-[3]" />
                          </motion.div>
                        ) : (
                          <motion.div
                            key="hdr-lock"
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.5 }}
                          >
                            <FiLock className="text-sm stroke-[2.5]" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>

                    <span className="text-xs font-bold text-[#123B3A] tracking-wider uppercase">
                      {step === "processing_done"
                        ? "ORDER PLACED ✓"
                        : isProcessing
                        ? "SECURING PAYMENT…"
                        : "SECURE CHECKOUT"}
                    </span>
                  </div>

                  {!isProcessing && step !== "processing_done" && (
                    <button
                      onClick={handleRequestClose}
                      aria-label="Close checkout"
                      className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors cursor-pointer"
                    >
                      <FiX className="text-base" />
                    </button>
                  )}
                </div>
              )}

              {/* Stepper */}
              {!isProcessing && step !== "processing_done" && !isSuccess && (
                <CheckoutStepBar step={step} />
              )}

              {/* Dynamic Step View */}
              <div className="flex-1 overflow-hidden relative">
                {step === "address" && <CheckoutStepAddress />}
                {step === "payment" && <CheckoutStepPayment />}
                {step === "review"  && <CheckoutStepReview amounts={amounts} quantities={quantities} />}
                {(step === "processing" || step === "processing_done") && (
                  <CheckoutStepProcessing isDone={step === "processing_done"} />
                )}
                {step === "success" && (
                  <CheckoutStepSuccess closeFlow={resetFlow} amounts={amounts} />
                )}

                {/* Exit confirmation dialog */}
                <AnimatePresence>
                  {showExitConfirm && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-5"
                    >
                      <motion.div
                        initial={{ scale: 0.92, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.92, opacity: 0 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-[#E7E1D2] flex flex-col items-center text-center gap-4"
                      >
                        <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200 shadow-2xs">
                          <FiAlertTriangle className="text-2xl" />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <h3 className="text-base font-bold text-[#123B3A]">Exit Secure Checkout?</h3>
                          <p className="text-xs text-[#707776] leading-relaxed">
                            Your allocated horology reservation and entered details will be preserved in your cart manifest, but payment is not yet finalized.
                          </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2.5 w-full pt-1">
                          <button
                            type="button"
                            onClick={handleCancelExit}
                            className="flex-1 py-2.5 px-4 rounded-xl bg-[#123B3A] text-white text-xs font-bold hover:bg-[#0D2D2C] transition-colors cursor-pointer shadow-xs"
                          >
                            Continue Checkout
                          </button>
                          <button
                            type="button"
                            onClick={handleConfirmExit}
                            className="flex-1 py-2.5 px-4 rounded-xl bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-700 text-xs font-semibold transition-colors cursor-pointer border border-transparent hover:border-red-200"
                          >
                            Yes, Close
                          </button>
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
