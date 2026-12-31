import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiX,
  FiCheck,
  FiChevronRight,
  FiPlus,
  FiSmartphone,
  FiCreditCard,
  FiGlobe,
  FiBox,
  FiTruck,
  FiLock,
  FiCheckCircle,
  FiEdit2,
  FiAlertTriangle,
} from "react-icons/fi";
import { useCheckoutFlow } from "../../../context/CheckoutFlowContext";
import { useCart } from "../../../context/CartContext";
import { imgUrl } from "../../../services/auth/api";

/* ── Top Stepper Bar ── */
function StepBar({ step }) {
  const steps = [
    { id: "address", label: "Address", number: 1 },
    { id: "payment", label: "Payment", number: 2 },
    { id: "review", label: "Review", number: 3 },
  ];
  const ORDER = ["address", "payment", "review", "processing", "success"];
  const current = ORDER.indexOf(step);

  return (
    <div className="flex items-center justify-center gap-2.5 py-4 px-4 border-b border-gray-100 bg-white">
      {steps.map((s, i) => {
        const done = ORDER.indexOf(s.id) < current;
        const active = s.id === step;
        return (
          <React.Fragment key={s.id}>
            {i > 0 && (
              <div
                className={`h-[2px] w-8 rounded-full transition-colors ${
                  done || active ? "bg-[#123B3A]" : "bg-gray-200"
                }`}
              />
            )}
            <div className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  done
                    ? "bg-[#34745F] text-white"
                    : active
                    ? "bg-[#123B3A] text-white"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {done ? <FiCheck className="text-xs stroke-[3]" /> : s.number}
              </div>
              <span
                className={`text-xs font-semibold ${
                  active
                    ? "text-[#123B3A] font-bold"
                    : done
                    ? "text-[#171B1B]"
                    : "text-gray-400"
                }`}
              >
                {s.label}
              </span>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* ── STEP 1: Address ── */
function StepAddress() {
  const {
    savedAddresses,
    selectedAddress,
    setSelectedAddress,
    goToPayment,
    addNewAddress,
    isSavingAddress,
    loadingAddresses,
  } = useCheckoutFlow();

  const [adding, setAdding] = useState(false);
  const [addressError, setAddressError] = useState("");
  const [newAddr, setNewAddr] = useState({
    fullName: "",
    phone: "",
    streetAddress: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
    type: "HOME",
  });

  const handleCreateAddress = (e) => {
    e.preventDefault();
    if (!newAddr.fullName || !newAddr.streetAddress) return;
    setAddressError("");

    // Endpoint 2: POST /addresses using .then(), .catch(), .finally()
    addNewAddress(newAddr)
      .then((created) => {
        setAdding(false);
        setNewAddr({
          fullName: "",
          phone: "",
          streetAddress: "",
          landmark: "",
          city: "",
          state: "",
          pincode: "",
          type: "HOME",
        });
      })
      .catch((err) => {
        const msg = err?.response?.data?.message || err?.message || "Failed to create address";
        setAddressError(msg);
      });
  };

  return (
    <div className="flex flex-col h-full bg-[#FAF9F6]">
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
        <div>
          <h3 className="text-base font-extrabold text-[#171B1B]">Deliver to</h3>
          <p className="text-xs text-[#707776]">Choose or add a delivery address</p>
        </div>

        {addressError && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <FiAlertTriangle className="text-sm shrink-0" />
            <span>{addressError}</span>
          </div>
        )}

        {/* Saved Addresses List */}
        <div className="space-y-3">
          {savedAddresses.length === 0 && !adding && (
            <div className="p-6 bg-white rounded-2xl border border-gray-200 text-center space-y-1">
              <p className="text-xs font-semibold text-[#171B1B]">No saved addresses found</p>
              <p className="text-[11px] text-[#707776]">Please add a delivery destination below to continue.</p>
            </div>
          )}
          {savedAddresses.map((addr) => {
            const isSelected = selectedAddress?.id === addr.id;
            return (
              <div
                key={addr.id}
                onClick={() => setSelectedAddress(addr)}
                className={`rounded-2xl p-4 cursor-pointer transition-all border ${
                  isSelected
                    ? "border-[#123B3A] bg-white ring-1 ring-[#123B3A]/10 shadow-sm"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Radio button */}
                  <div
                    className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isSelected ? "border-[#123B3A]" : "border-gray-300"
                    }`}
                  >
                    {isSelected && (
                      <div className="w-2.5 h-2.5 rounded-full bg-[#123B3A]" />
                    )}
                  </div>

                  {/* Address Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-[#171B1B]">
                        {addr.name}
                      </span>
                      {addr.type === "HOME" ? (
                        <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-[#E2F0EA] text-[#123B3A] uppercase tracking-wide">
                          HOME
                        </span>
                      ) : (
                        <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-[#E2ECEF] text-[#2D5A68] uppercase tracking-wide">
                          WORK
                        </span>
                      )}
                      {addr.default && (
                        <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-[#F6EEDF] text-[#B89355]">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#707776] mt-1 leading-relaxed">
                      {addr.line1}
                      {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city},{" "}
                      {addr.state} — {addr.pincode}
                    </p>
                    <p className="text-xs text-[#707776] mt-0.5 font-mono">
                      {addr.phone}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Address Button or Form */}
        {!adding ? (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="w-full border border-dashed border-gray-300 hover:border-[#123B3A]/60 rounded-2xl p-4 flex items-center justify-start gap-2.5 text-xs font-semibold text-[#171B1B] hover:bg-white bg-white/60 cursor-pointer transition-colors"
          >
            <FiPlus className="text-base text-[#123B3A]" />
            <span>Add a new address</span>
          </button>
        ) : (
          <div className="border border-gray-200 rounded-2xl p-4 sm:p-5 bg-white shadow-sm space-y-3">
            <h4 className="text-sm font-bold text-[#171B1B]">New Address</h4>
            <form onSubmit={handleCreateAddress} className="space-y-2.5">
              <div>
                <label className="text-[11px] font-semibold text-[#707776] block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={newAddr.fullName}
                  onChange={(e) =>
                    setNewAddr((p) => ({ ...p, fullName: e.target.value }))
                  }
                  className="w-full h-10 px-3 text-xs bg-[#FBFBF9] border border-gray-200 rounded-xl focus:outline-none focus:border-[#123B3A]"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#707776] block mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Phone Number"
                  value={newAddr.phone}
                  onChange={(e) =>
                    setNewAddr((p) => ({ ...p, phone: e.target.value }))
                  }
                  className="w-full h-10 px-3 text-xs bg-[#FBFBF9] border border-gray-200 rounded-xl focus:outline-none focus:border-[#123B3A]"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#707776] block mb-1">
                  Street Address
                </label>
                <input
                  type="text"
                  required
                  placeholder="Street Address"
                  value={newAddr.streetAddress}
                  onChange={(e) =>
                    setNewAddr((p) => ({ ...p, streetAddress: e.target.value }))
                  }
                  className="w-full h-10 px-3 text-xs bg-[#FBFBF9] border border-gray-200 rounded-xl focus:outline-none focus:border-[#123B3A]"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#707776] block mb-1">
                  Area / Landmark
                </label>
                <input
                  type="text"
                  placeholder="Area / Landmark"
                  value={newAddr.landmark}
                  onChange={(e) =>
                    setNewAddr((p) => ({ ...p, landmark: e.target.value }))
                  }
                  className="w-full h-10 px-3 text-xs bg-[#FBFBF9] border border-gray-200 rounded-xl focus:outline-none focus:border-[#123B3A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-[#707776] block mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="City"
                    value={newAddr.city}
                    onChange={(e) =>
                      setNewAddr((p) => ({ ...p, city: e.target.value }))
                    }
                    className="w-full h-10 px-3 text-xs bg-[#FBFBF9] border border-gray-200 rounded-xl focus:outline-none focus:border-[#123B3A]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#707776] block mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="State"
                    value={newAddr.state}
                    onChange={(e) =>
                      setNewAddr((p) => ({ ...p, state: e.target.value }))
                    }
                    className="w-full h-10 px-3 text-xs bg-[#FBFBF9] border border-gray-200 rounded-xl focus:outline-none focus:border-[#123B3A]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#707776] block mb-1">
                  PIN Code
                </label>
                <input
                  type="text"
                  required
                  placeholder="PIN Code"
                  value={newAddr.pincode}
                  onChange={(e) =>
                    setNewAddr((p) => ({ ...p, pincode: e.target.value }))
                  }
                  className="w-full h-10 px-3 text-xs bg-[#FBFBF9] border border-gray-200 rounded-xl focus:outline-none focus:border-[#123B3A]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setNewAddr((p) => ({ ...p, type: "HOME" }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                    newAddr.type === "HOME"
                      ? "border-[#123B3A] bg-[#E2F0EA] text-[#123B3A]"
                      : "border-gray-200 text-gray-600 bg-white"
                  }`}
                >
                  HOME
                </button>
                <button
                  type="button"
                  onClick={() => setNewAddr((p) => ({ ...p, type: "WORK" }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                    newAddr.type === "WORK"
                      ? "border-[#123B3A] bg-[#E2ECEF] text-[#2D5A68]"
                      : "border-gray-200 text-gray-600 bg-white"
                  }`}
                >
                  WORK
                </button>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setAdding(false)}
                  className="flex-1 h-10 rounded-xl text-xs font-bold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingAddress}
                  className="flex-1 h-10 rounded-xl text-xs font-bold text-white bg-[#123B3A] hover:bg-[#0D2D2C] disabled:opacity-50 cursor-pointer shadow-sm flex items-center justify-center gap-1.5"
                >
                  <span>{isSavingAddress ? "Saving..." : "Use this address"}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Free Express Delivery Banner */}
        <div className="rounded-2xl p-4 bg-[#F0F7F4] border border-[#E0EFE8] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-white border border-[#E0EFE8] flex items-center justify-center text-[#34745F] shrink-0">
            <FiTruck className="text-xl" />
          </div>
          <div>
            <span className="text-xs font-bold text-[#171B1B] block">
              Free Express Delivery
            </span>
            <span className="text-[11px] text-[#707776]">
              Complimentary insured express transit — 48h dispatch
            </span>
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="p-4 border-t border-gray-100 bg-white">
        <button
          type="button"
          onClick={goToPayment}
          disabled={!selectedAddress}
          className="w-full h-12 rounded-xl bg-[#123B3A] text-white text-sm font-bold hover:bg-[#0D2D2C] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-md"
        >
          <span>Deliver to this address</span>
          <FiChevronRight className="text-sm" />
        </button>
      </div>
    </div>
  );
}

/* ── STEP 2: Payment ── */
function StepPayment() {
  const {
    selectedPayment,
    setSelectedPayment,
    goToReview,
  } = useCheckoutFlow();

  return (
    <div className="flex flex-col h-full bg-[#FAF9F6]">
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
        <div>
          <h3 className="text-base font-extrabold text-[#171B1B]">
            Select Payment Method
          </h3>
          <p className="text-xs text-[#707776]">Choose how you'd like to pay for your timepieces</p>
        </div>

        {/* 1. Cash on Delivery (ACTIVE & DEFAULT) */}
        <div
          onClick={() => setSelectedPayment("cod")}
          className={`rounded-2xl border transition-all cursor-pointer overflow-hidden ${
            selectedPayment === "cod"
              ? "border-[#123B3A] bg-white ring-2 ring-[#123B3A]/10 shadow-sm"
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
            <div className="w-10 h-10 rounded-xl bg-[#E2F0EA] flex items-center justify-center text-[#123B3A] shrink-0 border border-[#DDE9E4]">
              <FiTruck className="text-xl text-[#34745F]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#171B1B]">
                  Cash on Delivery
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-[#E2F0EA] text-[#34745F] uppercase tracking-wide">
                  Available
                </span>
              </div>
              <p className="text-[11px] text-[#707776] mt-0.5">
                Pay securely at your doorstep upon courier handover
              </p>
            </div>
          </div>

          <div className="px-4 pb-4 pt-1 border-t border-gray-100 bg-[#FAF9F6]/50">
            <p className="text-xs text-[#707776] leading-relaxed">
              Verified complimentary insured delivery with tamper-proof seal. Cash and digital collect-on-delivery accepted by dispatch agent.
            </p>
          </div>
        </div>

        {/* 2. Pay with UPI (Coming Soon) */}
        <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-4 flex items-center gap-3 opacity-60 cursor-not-allowed select-none">
          <div className="w-5 h-5 rounded-full border-2 border-gray-300 flex items-center justify-center shrink-0 bg-gray-100" />
          <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 shrink-0 border border-gray-200">
            <FiSmartphone className="text-lg" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-600">
                Pay with UPI
              </span>
              <span className="text-[9.5px] px-2 py-0.5 rounded-full font-bold bg-amber-50 text-amber-700 border border-amber-200/70 uppercase tracking-wide">
                Coming Soon
              </span>
            </div>
            <p className="text-[11px] text-[#707776] mt-0.5">
              Google Pay, PhonePe, Paytm &amp; UPI QR
            </p>
          </div>
        </div>

        {/* 3. Credit / Debit Card (Coming Soon) */}
        <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-4 flex items-center gap-3 opacity-60 cursor-not-allowed select-none">
          <div className="w-5 h-5 rounded-full border-2 border-gray-300 flex items-center justify-center shrink-0 bg-gray-100" />
          <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 shrink-0 border border-gray-200">
            <FiCreditCard className="text-lg" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-600">
                Credit / Debit Card
              </span>
              <span className="text-[9.5px] px-2 py-0.5 rounded-full font-bold bg-amber-50 text-amber-700 border border-amber-200/70 uppercase tracking-wide">
                Coming Soon
              </span>
            </div>
            <p className="text-[11px] text-[#707776] mt-0.5">
              Visa, Mastercard, RuPay &amp; Amex cards
            </p>
          </div>
        </div>

        {/* 4. Net Banking (Coming Soon) */}
        <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-4 flex items-center gap-3 opacity-60 cursor-not-allowed select-none">
          <div className="w-5 h-5 rounded-full border-2 border-gray-300 flex items-center justify-center shrink-0 bg-gray-100" />
          <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 shrink-0 border border-gray-200">
            <FiGlobe className="text-lg" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-600">
                Net Banking
              </span>
              <span className="text-[9.5px] px-2 py-0.5 rounded-full font-bold bg-amber-50 text-amber-700 border border-amber-200/70 uppercase tracking-wide">
                Coming Soon
              </span>
            </div>
            <p className="text-[11px] text-[#707776] mt-0.5">
              50+ Indian banking portals
            </p>
          </div>
        </div>

        {/* 5. Digital Wallet (Coming Soon) */}
        <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-4 flex items-center gap-3 opacity-60 cursor-not-allowed select-none">
          <div className="w-5 h-5 rounded-full border-2 border-gray-300 flex items-center justify-center shrink-0 bg-gray-100" />
          <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 shrink-0 border border-gray-200">
            <FiBox className="text-lg" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-600">
                Digital Wallet
              </span>
              <span className="text-[9.5px] px-2 py-0.5 rounded-full font-bold bg-amber-50 text-amber-700 border border-amber-200/70 uppercase tracking-wide">
                Coming Soon
              </span>
            </div>
            <p className="text-[11px] text-[#707776] mt-0.5">
              Amazon Pay, Mobikwik, etc.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="p-4 border-t border-gray-100 bg-white">
        <button
          type="button"
          onClick={goToReview}
          className="w-full h-12 rounded-xl bg-[#123B3A] text-white text-sm font-bold hover:bg-[#0D2D2C] flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-md"
        >
          <span>Continue with Cash on Delivery</span>
          <FiChevronRight className="text-sm" />
        </button>
      </div>
    </div>
  );
}

/* ── STEP 3: Review & Pay ── */
function StepReview({ amounts, quantities }) {
  const navigate = useNavigate();
  const {
    selectedAddress,
    selectedPayment,
    selectedUpiApp,
    selectedBank,
    cartSummary,
    executePlaceOrder,
    isPlacingOrder,
    checkoutError,
    setStep,
  } = useCheckoutFlow();
  const { cart, items = [] } = useCart();

  const getPaymentLabel = () => {
    switch (selectedPayment) {
      case "upi":
        return selectedUpiApp ? `Pay with UPI (${selectedUpiApp})` : "Pay with UPI";
      case "card":
        return "Credit / Debit Card";
      case "netbanking":
        return selectedBank ? `Net Banking (${selectedBank})` : "Net Banking";
      case "wallet":
        return "Digital Wallet";
      case "cod":
        return "Cash on Delivery";
      default:
        return "Cash on Delivery";
    }
  };

  // Derive cart list from live active cart (prefer cartSummary if freshly fetched)
  const activeCart = cartSummary || cart;
  const cartList =
    activeCart?.items && activeCart.items.length > 0
      ? activeCart.items
      : items && items.length > 0
      ? items
      : [];
  const totalWatchCount = activeCart?.itemCount ?? cartList.reduce((sum, i) => sum + (i.quantity || 1), 0);

  // Financial values from live active cart (zero mock fallbacks)
  const subtotal = Number(activeCart?.subtotal ?? amounts?.subtotal ?? 0);
  const offerSavings = Number(activeCart?.offerSavings ?? amounts?.discount ?? 0);
  const voucherDiscount = Number(activeCart?.couponDiscount ?? 0);
  const deliveryCharge = Number(activeCart?.deliveryCharge ?? amounts?.deliveryCharge ?? 0);
  const total = Number(activeCart?.total ?? amounts?.total ?? 0);
  const hasIssues = Boolean(activeCart?.hasIssues);
  const applicableCoupon = activeCart?.couponApplied ? activeCart?.couponCode : null;

  return (
    <div className="flex flex-col h-full bg-[#FAF9F6]">
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
        {/* Prominent top checkout error banner if order placement failed */}
        {checkoutError && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-2xl flex items-start gap-2.5 shadow-xs animate-shake">
            <FiAlertTriangle className="text-base shrink-0 mt-0.5 text-red-600" />
            <div className="flex-1">
              <span className="font-bold block">Could not place order</span>
              <span className="text-[11px] leading-relaxed mt-0.5 block">{checkoutError}</span>
            </div>
          </div>
        )}
        {/* Card 1: Deliver to */}
        <div className="border border-gray-200 rounded-2xl p-4 bg-white shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C7A66A]">
              DELIVER TO
            </span>
            <button
              type="button"
              onClick={() => setStep("address")}
              className="text-xs text-[#123B3A] font-semibold flex items-center gap-1 cursor-pointer hover:underline"
            >
              <FiEdit2 className="text-xs" />
              <span>Change</span>
            </button>
          </div>
          {selectedAddress ? (
            <>
              <p className="text-sm font-bold text-[#171B1B]">
                {selectedAddress.name || selectedAddress.fullName || "Valued Patron"}
              </p>
              <p className="text-xs text-[#707776] mt-0.5 leading-relaxed">
                {selectedAddress.line1 || selectedAddress.address}
                {(selectedAddress.line2 || selectedAddress.addressLine2)
                  ? `, ${selectedAddress.line2 || selectedAddress.addressLine2}`
                  : ""}
                , {selectedAddress.city} — {selectedAddress.pincode}
              </p>
              <p className="text-xs text-[#707776] mt-0.5 font-mono">
                {selectedAddress.phone || selectedAddress.mobile}
              </p>
            </>
          ) : (
            <p className="text-xs text-amber-700 font-medium">
              No delivery address selected. Please select or add an address.
            </p>
          )}
        </div>

        {/* Card 2: Payment */}
        <div className="border border-gray-200 rounded-2xl p-4 bg-white shadow-xs">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C7A66A]">
              PAYMENT
            </span>
            <button
              type="button"
              onClick={() => setStep("payment")}
              className="text-xs text-[#123B3A] font-semibold flex items-center gap-1 cursor-pointer hover:underline"
            >
              <FiEdit2 className="text-xs" />
              <span>Change</span>
            </button>
          </div>
          <p className="text-sm font-bold text-[#171B1B]">{getPaymentLabel()}</p>
        </div>

        {/* Card 3: Order Items */}
        <div className="border border-gray-200 rounded-2xl p-4 bg-white shadow-xs">
          <div className="mb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C7A66A]">
              ORDER ITEMS ({totalWatchCount} {totalWatchCount === 1 ? "ITEM" : "ITEMS"})
            </span>
          </div>

          <div className="divide-y divide-gray-100">
            {cartList.map((item, idx) => {
              const rawImg = item.imageUrl || item.image || item.img || "";
              const resolvedImg = rawImg.startsWith("http") ? rawImg : imgUrl(rawImg);
              const price = Number(item.unitPrice ?? item.price ?? 0);
              const qty = Number(item.quantity ?? item.qty ?? 1);
              const lineTotal = Number(item.lineTotal ?? price * qty);

              return (
                <div
                  key={item.cartItemId || item.productId || item.id || idx}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={resolvedImg}
                      alt={item.name || item.productName || "Watch"}
                      className="w-12 h-12 rounded-xl object-cover border border-gray-100 shrink-0 bg-gray-50"
                    />
                    <div>
                      <h5 className="text-xs font-bold text-[#171B1B] leading-tight">
                        {item.name || item.productName || "Horology Piece"}
                      </h5>
                      <p className="text-[11px] text-[#707776] mt-0.5">
                        {item.variant || item.sku || ""}
                      </p>
                      <p className="text-[11px] text-[#707776]">Qty: {qty}</p>
                      {item.issue && (
                        <p className="text-[10px] text-red-600 font-semibold mt-0.5">
                          {item.issue}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-bold text-[#171B1B] font-mono">
                      ₹{lineTotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Card 4: Order Total */}
        <div className="border border-gray-200 rounded-2xl p-4 bg-white space-y-2 text-xs text-[#707776] shadow-xs">
          <div className="mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C7A66A]">
              ORDER TOTAL
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span>Subtotal</span>
            <span className="font-semibold text-[#171B1B] font-mono">
              ₹{subtotal.toLocaleString("en-IN")}
            </span>
          </div>

          {offerSavings > 0 && (
            <div className="flex justify-between items-center text-[#34745F]">
              <span>Special Discount</span>
              <span className="font-semibold font-mono">-₹{offerSavings.toLocaleString("en-IN")}</span>
            </div>
          )}

          {voucherDiscount > 0 && (
            <div className="flex justify-between items-center text-[#34745F]">
              <span>Voucher Savings ({cart?.couponCode})</span>
              <span className="font-semibold font-mono">-₹{voucherDiscount.toLocaleString("en-IN")}</span>
            </div>
          )}

          <div className="flex justify-between items-center">
            <span>Express Delivery</span>
            <span className="font-bold text-[#34745F]">
              {deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge.toLocaleString("en-IN")}`}
            </span>
          </div>

          <div className="flex justify-between items-center pt-2.5 border-t border-gray-100">
            <span className="font-bold text-sm text-[#171B1B]">Total</span>
            <span className="font-extrabold text-base text-[#171B1B] font-mono">
              ₹{total.toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        {/* Error notice if checkout failed */}
        {checkoutError && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <FiAlertTriangle className="text-sm shrink-0" />
            <span>{checkoutError}</span>
          </div>
        )}

        {/* Security Trust Badge */}
        <div className="pt-1 pb-2 flex items-center justify-center gap-1.5 text-xs text-[#707776]">
          <FiLock className="text-xs text-[#34745F]" />
          <span>256-bit secured • All payments are encrypted</span>
        </div>
      </div>

      {/* Bottom Sticky CTA */}
      <div className="p-4 border-t border-gray-100 bg-white space-y-2">
        <button
          type="button"
          onClick={() => executePlaceOrder(applicableCoupon, navigate)}
          disabled={hasIssues || !selectedAddress || isPlacingOrder}
          className="w-full h-12 rounded-xl bg-[#123B3A] text-white text-sm font-bold hover:bg-[#0D2D2C] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-md transition-colors"
        >
          <FiLock className="text-base text-[#C7A66A]" />
          <span>{isPlacingOrder ? "Securing Reservation..." : "Place Order"}</span>
        </button>
        {hasIssues && (
          <p className="text-[11px] text-red-600 text-center font-medium">
            One or more items in your cart have stock issues. Please return to the cart to adjust quantities.
          </p>
        )}
        {!selectedAddress && (
          <p className="text-[11px] text-amber-700 text-center font-medium">
            Please select or add a delivery destination before placing your order.
          </p>
        )}
        <p className="text-[11px] text-[#707776] text-center leading-tight">
          By placing your order, you agree to AMIHIVE's Terms of Sale.
        </p>
      </div>
    </div>
  );
}

/* ── Celebratory Confetti Particles ── */
const CONFETTI_PIECES = [
  // Left burst
  { x: -140, y: -70, rot: -45, scale: 1, color: "#C7A66A", delay: 0.1, shape: "rect", w: 12, h: 6 },
  { x: -110, y: -110, rot: -90, scale: 1.2, color: "#34745F", delay: 0.14, shape: "rect", w: 10, h: 5 },
  { x: -150, y: -20, rot: 35, scale: 0.9, color: "#123B3A", delay: 0.08, shape: "circle", w: 8, h: 8 },
  { x: -90, y: -130, rot: -120, scale: 1.1, color: "#C95F50", delay: 0.18, shape: "rect", w: 14, h: 6 },
  { x: -160, y: 30, rot: 75, scale: 0.8, color: "#E5C283", delay: 0.2, shape: "rect", w: 8, h: 4 },
  { x: -80, y: -70, rot: 15, scale: 0.9, color: "#34745F", delay: 0.12, shape: "streamer", w: 16, h: 4 },
  { x: -120, y: 50, rot: -30, scale: 1, color: "#C7A66A", delay: 0.22, shape: "circle", w: 7, h: 7 },
  { x: -60, y: -120, rot: -60, scale: 0.8, color: "#123B3A", delay: 0.16, shape: "rect", w: 11, h: 5 },

  // Right burst
  { x: 140, y: -70, rot: 45, scale: 1, color: "#C7A66A", delay: 0.1, shape: "rect", w: 12, h: 6 },
  { x: 110, y: -110, rot: 90, scale: 1.2, color: "#34745F", delay: 0.14, shape: "rect", w: 10, h: 5 },
  { x: 150, y: -20, rot: -35, scale: 0.9, color: "#123B3A", delay: 0.08, shape: "circle", w: 8, h: 8 },
  { x: 90, y: -130, rot: 120, scale: 1.1, color: "#C95F50", delay: 0.18, shape: "rect", w: 14, h: 6 },
  { x: 160, y: 30, rot: -75, scale: 0.8, color: "#E5C283", delay: 0.2, shape: "rect", w: 8, h: 4 },
  { x: 80, y: -70, rot: -15, scale: 0.9, color: "#34745F", delay: 0.12, shape: "streamer", w: 16, h: 4 },
  { x: 120, y: 50, rot: 30, scale: 1, color: "#C7A66A", delay: 0.22, shape: "circle", w: 7, h: 7 },
  { x: 60, y: -120, rot: 60, scale: 0.8, color: "#123B3A", delay: 0.16, shape: "rect", w: 11, h: 5 },
];

/* ── STEP 4: Processing (Smooth Lock-to-Tick Morph with Upward Glide) ── */
function StepProcessing({ isDone }) {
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
        {/* Pulsing Outer Rings (smoothly expand and fade when done) */}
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

        {/* Central Orb: Morphs from radar ring into solid mint check circle */}
        <motion.div
          animate={
            isDone
              ? {
                  backgroundColor: "#E2F0EA",
                  borderColor: "#34745F",
                  scale: [1, 1.15, 1],
                  boxShadow: "0 10px 25px -5px rgba(52, 116, 95, 0.3)",
                }
              : {
                  backgroundColor: "transparent",
                  borderColor: "#DDE9E4",
                }
          }
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="w-18 h-18 rounded-full border-[3.5px] relative flex items-center justify-center z-10"
        >
          {/* Rotating Spinner Track (disappears on done) */}
          {!isDone ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
              className="absolute inset-[-3.5px] rounded-full border-[3.5px] border-transparent border-t-[#123B3A] border-r-[#34745F]"
            />
          ) : null}

          {/* Icon Crossfade & Morph: Lock -> Tick */}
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
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 18,
                }}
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
                    transition={{
                      duration: 0.35,
                      ease: "easeInOut",
                    }}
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

/* ── STEP 5: Success Popup (Order Placed) ── */
function StepSuccess({ closeFlow, amounts }) {
  const navigate = useNavigate();
  const { placedOrder, paymentResult } = useCheckoutFlow();

  const handleViewOrderDetails = () => {
    closeFlow();
    window.dispatchEvent(new Event("amihive:orders-changed"));
    navigate('/orders');
  };

  const handleContinueShopping = () => {
    closeFlow();
    navigate('/home');
  };

  // Derive dynamic details from live response, with clean neutral fallbacks
  const orderNumber = placedOrder?.orderNumber || (placedOrder?.orderId ? `AMH-${placedOrder.orderId}` : (placedOrder?.id ? `AMH-${placedOrder.id}` : ""));
  const totalAmount = placedOrder?.totalAmount ?? paymentResult?.amount ?? amounts?.total ?? 0;
  const rawEta = placedOrder?.estimatedDelivery;
  const formattedEta = (() => {
    if (!rawEta) return "In 2-3 business days";
    try {
      const dt = new Date(rawEta);
      if (isNaN(dt.getTime())) return String(rawEta);
      return dt.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
    } catch {
      return String(rawEta);
    }
  })();
  const paymentStatus = paymentResult?.status || placedOrder?.paymentStatus || "PENDING";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col h-full bg-white overflow-y-auto"
    >
      <div className="flex-1 p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-5">
        {/* Animated Checkmark Circle */}
        <motion.div
          initial={{ y: 90, scale: 1.15 }}
          animate={{ y: 0, scale: 1 }}
          transition={{
            duration: 0.65,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative flex items-center justify-center my-1"
        >
          {/* Confetti papers */}
          {CONFETTI_PIECES.map((piece, i) => (
            <motion.div
              key={i}
              initial={{
                x: 0,
                y: 0,
                opacity: 0,
                scale: 0,
                rotate: 0,
              }}
              animate={{
                x: piece.x,
                y: [0, piece.y - 20, piece.y],
                opacity: [0, 1, 1, 0],
                scale: [0, piece.scale, piece.scale, 0.7],
                rotate: [0, piece.rot * 1.5, piece.rot * 2],
              }}
              transition={{
                duration: 1.4,
                delay: 0.45 + piece.delay,
                ease: [0.2, 0.8, 0.2, 1],
              }}
              style={{
                backgroundColor: piece.color,
                width: piece.w,
                height: piece.h,
                borderRadius: piece.shape === "circle" ? "9999px" : piece.shape === "streamer" ? "2px" : "1px",
              }}
              className="absolute pointer-events-none shadow-xs z-20"
            />
          ))}

          {/* Ripple Wave Behind Check */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: [0.8, 1.8], opacity: [0.6, 0] }}
            transition={{ duration: 0.9, delay: 0.5, ease: "easeOut" }}
            className="absolute w-16 h-16 rounded-full bg-[#34745F]/30 pointer-events-none"
          />

          {/* Soft mint checkmark circle */}
          <div className="relative w-16 h-16 rounded-full bg-[#E2F0EA] text-[#34745F] flex items-center justify-center mx-auto shadow-md z-10">
            <svg
              className="w-8 h-8 text-[#34745F]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </motion.div>

        {/* Cascading Content: Pops up smoothly once checkmark settles */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-1"
        >
          <span className="text-[11px] font-bold text-[#34745F] uppercase tracking-wider block">
            ORDER CONFIRMED — #{orderNumber}
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#171B1B]">
            Order Placed Successfully!
          </h2>
          <p className="text-xs text-[#707776] max-w-sm mx-auto leading-relaxed pt-1">
            Your timepieces are being prepared at the AMIHIVE Horology Atelier.
            You will receive updates on your registered contact details.
          </p>
        </motion.div>

        {/* Order Details Card (Cascading popup) */}
        <motion.div
          initial={{ opacity: 0, y: 22, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm bg-[#F8F9F8] rounded-2xl p-4 space-y-2.5 border border-gray-100 text-xs text-left"
        >
          <div className="flex justify-between items-center">
            <span className="text-[#707776]">Total Amount</span>
            <span className="font-bold text-[#171B1B] font-mono">
              ₹{Number(totalAmount).toLocaleString("en-IN")}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#707776]">Payment Method</span>
            <span className="font-semibold text-[#123B3A]">Cash on Delivery (COD)</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#707776]">Payment Status</span>
            <span className="font-semibold text-[#123B3A]">{paymentStatus}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#707776]">Estimated Delivery</span>
            <span className="font-semibold text-[#171B1B]">{formattedEta}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#707776]">Order ID</span>
            <span className="font-mono text-[#171B1B] font-medium">{orderNumber}</span>
          </div>

          {/* Reserved item(s) list */}
          {Array.isArray(placedOrder?.items) && placedOrder.items.length > 0 && (
            <div className="pt-2 border-t border-gray-200/80 space-y-1.5">
              <span className="text-[10px] font-bold text-[#707776] uppercase tracking-wider block">
                Timepiece Reserved ({placedOrder.items.length} {placedOrder.items.length === 1 ? 'item' : 'items'})
              </span>
              <div className="divide-y divide-gray-100 max-h-32 overflow-y-auto pr-1">
                {placedOrder.items.map((it, idx) => (
                  <div key={idx} className="py-1.5 flex items-center justify-between text-xs gap-2">
                    <span className="font-semibold text-[#171B1B] truncate max-w-[210px]">
                      {it.productName || it.name} <span className="text-[#707776] font-normal">×{it.quantity}</span>
                    </span>
                    <span className="font-mono font-bold text-[#171B1B] shrink-0">
                      ₹{Number((it.price ?? 0) * (it.quantity ?? 1)).toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* Order Status Tracking (Cascading popup) */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm bg-[#F8F9F8] rounded-2xl p-4 border border-gray-100"
        >
          <div className="flex items-start justify-between relative">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center flex-1 z-10">
              <div className="w-7 h-7 rounded-full bg-[#34745F] text-white flex items-center justify-center text-xs font-bold shadow-xs">
                <FiCheck className="text-xs stroke-[3]" />
              </div>
              <span className="text-[11px] font-bold text-[#171B1B] mt-2 leading-tight">
                Order Logged
              </span>
              <span className="text-[10px] text-[#34745F] font-semibold mt-0.5">
                Just now
              </span>
            </div>

            {/* Connecting Bar 1 - 2 */}
            <div className="h-[2px] w-8 sm:w-12 bg-[#34745F] mt-3.5" />

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center flex-1 z-10">
              <div className="w-7 h-7 rounded-full bg-[#123B3A] text-white flex items-center justify-center text-xs font-bold ring-4 ring-[#DDE9E4]">
                2
              </div>
              <span className="text-[11px] font-bold text-[#171B1B] mt-2 leading-tight">
                Atelier Inspection
              </span>
              <span className="text-[10px] text-[#C7A66A] font-semibold mt-0.5">
                In progress
              </span>
            </div>

            {/* Connecting Bar 2 - 3 */}
            <div className="h-[2px] w-8 sm:w-12 bg-gray-200 mt-3.5" />

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center flex-1 z-10">
              <div className="w-7 h-7 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center text-xs font-bold">
                3
              </div>
              <span className="text-[11px] font-semibold text-gray-600 mt-2 leading-tight">
                Out for Delivery
              </span>
              <span className="text-[10px] text-[#707776] mt-0.5">
                {formattedEta}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Action Buttons (Cascading popup) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm flex items-center gap-2.5 pt-2"
        >
          <button
            type="button"
            onClick={handleViewOrderDetails}
            className="flex-1 h-11 px-2 rounded-xl bg-[#123B3A] text-white text-xs font-bold hover:bg-[#0D2D2C] cursor-pointer shadow-md transition-colors text-center flex items-center justify-center whitespace-nowrap"
          >
            View in My Orders
          </button>
          <button
            type="button"
            onClick={handleContinueShopping}
            className="flex-1 h-11 px-2 rounded-xl bg-white border border-gray-200 text-[#123B3A] text-xs font-bold hover:bg-gray-50 cursor-pointer transition-colors text-center flex items-center justify-center whitespace-nowrap"
          >
            Continue Shopping
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}


/* ── MASTER OVERLAY CONTAINER ── */
export default function CheckoutFlowModal() {
  const { isOpen, step, closeFlow, resetFlow } = useCheckoutFlow();
  const { amounts, quantities } = useCart();
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const isSuccess = step === "success";
  const isProcessing = step === "processing";

  const handleRequestClose = () => {
    if (isProcessing) return;
    if (isSuccess) {
      resetFlow();
      return;
    }
    // Show confirmation modal to the user
    setShowExitConfirm(true);
  };

  const handleConfirmExit = () => {
    setShowExitConfirm(false);
    closeFlow();
  };

  const handleCancelExit = () => {
    setShowExitConfirm(false);
  };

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

          {/* Bottom sheet on mobile / Centered modal on desktop */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="fixed z-[101] inset-x-0 bottom-0 sm:inset-0 flex items-end sm:items-center justify-center pointer-events-none p-0 sm:p-4"
          >
            <div
              className="relative bg-white w-full sm:max-w-lg pointer-events-auto flex flex-col overflow-hidden rounded-t-[28px] sm:rounded-3xl shadow-2xl max-h-[92dvh] h-[92dvh]"
            >
              {/* Header: Visible during checkout steps, hidden on processing, verified, and Order Success screens */}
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

              {/* Stepper bar */}
              {!isProcessing && step !== "processing_done" && !isSuccess && <StepBar step={step} />}

              {/* Dynamic Step View */}
              <div className="flex-1 overflow-hidden relative">
                {step === "address" && <StepAddress />}
                {step === "payment" && <StepPayment />}
                {step === "review" && (
                  <StepReview amounts={amounts} quantities={quantities} />
                )}
                {(step === "processing" || step === "processing_done") && (
                  <StepProcessing isDone={step === "processing_done"} />
                )}
                {step === "success" && (
                  <StepSuccess closeFlow={resetFlow} amounts={amounts} />
                )}

                {/* Exit Caution / Confirmation Dialog Overlay */}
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
                          <h3 className="text-base font-bold text-[#123B3A]">
                            Exit Secure Checkout?
                          </h3>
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
