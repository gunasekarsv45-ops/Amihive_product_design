import React from "react";
import { useNavigate } from "react-router-dom";
import { FiEdit2, FiLock, FiAlertTriangle } from "react-icons/fi";
import { useCheckoutFlow } from "../../../context/CheckoutFlowContext";
import { useCart } from "../../../context/CartContext";
import { imgUrl } from "../../../services/auth/api";

export default function CheckoutStepReview({ amounts, quantities }) {
  const navigate = useNavigate();
  const {
    selectedAddress,
    selectedPayment,
    selectedUpiApp,
    selectedBank,
    executePlaceOrder,
    isPlacingOrder,
    checkoutError,
    cartSummary,
    setStep,
  } = useCheckoutFlow();
  const { cart, items = [] } = useCart();

  const getPaymentLabel = () => {
    switch (selectedPayment) {
      case "upi":        return `Pay with UPI (${selectedUpiApp})`;
      case "card":       return "Credit / Debit Card";
      case "netbanking": return `Net Banking (${selectedBank})`;
      case "wallet":     return "Wallet";
      case "cod":        return "Cash on Delivery";
      default:           return "Cash on Delivery";
    }
  };

  const activeCart      = cartSummary || cart;
  const cartList        = activeCart?.items?.length > 0 ? activeCart.items : (items.length > 0 ? items : (cart?.items || []));
  const totalWatchCount = activeCart?.itemCount ?? cartList.reduce((sum, i) => sum + (i.quantity || 1), 0);

  const subtotal        = Number(activeCart?.subtotal       ?? amounts?.subtotal       ?? 0);
  const offerSavings    = Number(activeCart?.offerSavings   ?? amounts?.discount       ?? 0);
  const voucherDiscount = Number(activeCart?.couponDiscount ?? 0);
  const deliveryCharge  = Number(activeCart?.deliveryCharge ?? amounts?.deliveryCharge ?? 0);
  const total           = Number(activeCart?.total          ?? amounts?.total          ?? 0);
  const hasIssues       = Boolean(activeCart?.hasIssues);
  const applicableCoupon = activeCart?.couponApplied ? activeCart?.couponCode : null;

  // The API subtotal is already AFTER the special offer. Show the original
  // (pre-offer) amount in the Subtotal row so that
  // Subtotal - Special Discount - Voucher + Delivery = Total reads correctly.
  const listSubtotal = Math.round((subtotal + offerSavings) * 100) / 100;

  return (
    <div className="flex flex-col h-full bg-[#FAF9F6]">
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
        {/* Card 1: Deliver to */}
        <div className="border border-gray-200 rounded-2xl p-4 bg-white shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C7A66A]">DELIVER TO</span>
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
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C7A66A]">PAYMENT</span>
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
              const rawImg      = item.imageUrl || item.image || item.img || "";
              const resolvedImg = rawImg.startsWith("http") ? rawImg : imgUrl(rawImg);
              const price       = Number(item.unitPrice ?? item.price ?? 0);
              const qty         = Number(item.quantity ?? item.qty ?? 1);
              const lineTotal   = Number(item.lineTotal ?? price * qty);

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
                      <p className="text-[11px] text-[#707776] mt-0.5">{item.variant || item.sku || ""}</p>
                      <p className="text-[11px] text-[#707776]">Qty: {qty}</p>
                      {item.issue && (
                        <p className="text-[10px] text-red-600 font-semibold mt-0.5">{item.issue}</p>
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
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C7A66A]">ORDER TOTAL</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Subtotal</span>
            <span className="font-semibold text-[#171B1B] font-mono">₹{listSubtotal.toLocaleString("en-IN")}</span>
          </div>
          {offerSavings > 0 && (
            <div className="flex justify-between items-center text-[#34745F]">
              <span>Special Discount</span>
              <span className="font-semibold font-mono">-₹{offerSavings.toLocaleString("en-IN")}</span>
            </div>
          )}
          {voucherDiscount > 0 && (
            <div className="flex justify-between items-center text-[#34745F]">
              <span>Voucher Savings ({applicableCoupon})</span>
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

        {/* Security Trust Badge */}
        <div className="pt-1 pb-2 flex items-center justify-center gap-1.5 text-xs text-[#707776]">
          <FiLock className="text-xs text-[#34745F]" />
          <span>256-bit secured • All payments are encrypted</span>
        </div>
      </div>

      {/* Bottom Sticky CTA */}
      <div className="p-4 border-t border-gray-100 bg-white space-y-2">
        {checkoutError && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <FiAlertTriangle className="text-sm shrink-0" />
            <span>{checkoutError}</span>
          </div>
        )}
        <button
          type="button"
          onClick={() => executePlaceOrder(applicableCoupon, navigate)}
          disabled={hasIssues || !selectedAddress || isPlacingOrder}
          className="w-full h-12 rounded-xl bg-[#123B3A] text-white text-sm font-bold hover:bg-[#0D2D2C] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-md transition-colors"
        >
          {isPlacingOrder ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Placing Order…</span>
            </>
          ) : (
            <>
              <FiLock className="text-base text-[#C7A66A]" />
              <span>Place Order</span>
            </>
          )}
        </button>
        <p className="text-[11px] text-[#707776] text-center leading-tight">
          By placing your order, you agree to AMIHIVE's Terms of Sale.
        </p>
      </div>
    </div>
  );
}