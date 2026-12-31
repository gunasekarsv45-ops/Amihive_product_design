import React from "react";
import { FiChevronRight, FiSmartphone, FiCreditCard, FiGlobe, FiBox, FiTruck } from "react-icons/fi";
import { useCheckoutFlow } from "../../../context/CheckoutFlowContext";

export default function CheckoutStepPayment() {
  const {
    selectedPayment,
    setSelectedPayment,
    selectedUpiApp,
    setSelectedUpiApp,
    customUpiId,
    setCustomUpiId,
    selectedBank,
    setSelectedBank,
    cardDetails,
    setCardDetails,
    goToReview,
  } = useCheckoutFlow();

  const upiOptions  = ["Google Pay", "PhonePe", "Paytm", "Other UPI ID"];
  const bankOptions = ["HDFC", "ICICI", "SBI", "Axis", "Kotak", "Other"];

  return (
    <div className="flex flex-col h-full bg-[#FAF9F6]">
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
        <div>
          <h3 className="text-base font-extrabold text-[#171B1B]">Select Payment Method</h3>
          <p className="text-xs text-[#707776]">Choose how you'd like to pay</p>
        </div>

        {/* 1. Pay with UPI — Coming Soon */}
        <div className="rounded-2xl border border-gray-200 bg-white/60 overflow-hidden opacity-60 cursor-not-allowed select-none">
          <div className="p-4 flex items-center gap-3">
            <div className="w-5 h-5 rounded-full border-2 border-gray-200 flex items-center justify-center shrink-0" />
            <div className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 shrink-0 border border-gray-100">
              <FiSmartphone className="text-lg" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-400">Pay with UPI</span>
                <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-amber-50 text-amber-600 border border-amber-200">Coming Soon</span>
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5">Google Pay, PhonePe, Paytm &amp; more</p>
            </div>
          </div>
        </div>

        {/* 2. Credit / Debit Card — Coming Soon */}
        <div className="rounded-2xl border border-gray-200 bg-white/60 overflow-hidden opacity-60 cursor-not-allowed select-none">
          <div className="p-4 flex items-center gap-3">
            <div className="w-5 h-5 rounded-full border-2 border-gray-200 flex items-center justify-center shrink-0" />
            <div className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 shrink-0 border border-gray-100">
              <FiCreditCard className="text-lg" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-400">Credit / Debit Card</span>
                <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-amber-50 text-amber-600 border border-amber-200">Coming Soon</span>
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5">Visa, Mastercard, RuPay</p>
            </div>
          </div>
        </div>

        {/* 3. Net Banking — Coming Soon */}
        <div className="rounded-2xl border border-gray-200 bg-white/60 overflow-hidden opacity-60 cursor-not-allowed select-none">
          <div className="p-4 flex items-center gap-3">
            <div className="w-5 h-5 rounded-full border-2 border-gray-200 flex items-center justify-center shrink-0" />
            <div className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 shrink-0 border border-gray-100">
              <FiGlobe className="text-lg" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-400">Net Banking</span>
                <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-amber-50 text-amber-600 border border-amber-200">Coming Soon</span>
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5">All major banks supported</p>
            </div>
          </div>
        </div>

        {/* 4. Wallet — Coming Soon */}
        <div className="rounded-2xl border border-gray-200 bg-white/60 overflow-hidden opacity-60 cursor-not-allowed select-none">
          <div className="p-4 flex items-center gap-3">
            <div className="w-5 h-5 rounded-full border-2 border-gray-200 flex items-center justify-center shrink-0" />
            <div className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 shrink-0 border border-gray-100">
              <FiBox className="text-lg" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-400">Wallet</span>
                <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-amber-50 text-amber-600 border border-amber-200">Coming Soon</span>
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5">Amazon Pay, Paytm Wallet</p>
            </div>
          </div>
        </div>

        {/* 5. Cash on Delivery */}
        <div
          onClick={() => setSelectedPayment("cod")}
          className={`rounded-2xl border transition-all cursor-pointer overflow-hidden ${
            selectedPayment === "cod"
              ? "border-[#123B3A] bg-white ring-1 ring-[#123B3A]/10 shadow-sm"
              : "border-gray-200 bg-white hover:border-gray-300"
          }`}
        >
          <div className="p-4 flex items-center gap-3">
            <div
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                selectedPayment === "cod" ? "border-[#123B3A]" : "border-gray-300"
              }`}
            >
              {selectedPayment === "cod" && (
                <div className="w-2.5 h-2.5 rounded-full bg-[#123B3A]" />
              )}
            </div>
            <div className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-[#123B3A] shrink-0 border border-gray-100">
              <FiTruck className="text-lg" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-xs font-bold text-[#171B1B]">Cash on Delivery</span>
              <p className="text-[11px] text-[#707776] mt-0.5">Pay when your order arrives</p>
            </div>
          </div>

          {selectedPayment === "cod" && (
            <div className="px-4 pb-4 pt-2 border-t border-gray-100">
              <p className="text-xs text-[#707776] leading-relaxed">
                Cash on delivery is available for this order. Pay when your watches arrive.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="p-4 border-t border-gray-100 bg-white">
        <button
          type="button"
          onClick={goToReview}
          className="w-full h-12 rounded-xl bg-[#123B3A] text-white text-sm font-bold hover:bg-[#0D2D2C] flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-md"
        >
          <span>Use this payment method</span>
          <FiChevronRight className="text-sm" />
        </button>
      </div>
    </div>
  );
}
