import React, { useState, useContext } from "react";
import { FiTag, FiLoader } from "react-icons/fi";
import { CartContext } from "./cartWidgets.jsx";
import { useHeaderFooter } from "../../../context/HeaderFooterContext";
import OrderSummaryContainer from "./OrderSummaryContainer.jsx";
import CartDeliveryEstimator from "./CartDeliveryEstimator.jsx";

export default function OrderSummary({
  subtotal: propSubtotal,
  itemCount: propItemCount,
  discount: propDiscount,
  deliveryCharge: propDeliveryCharge,
  freeDeliveryThreshold: propFreeDeliveryThreshold,
  amountToFreeDelivery: propAmountToFreeDelivery,
  couponCode: propCouponCode,
  couponApplied: propCouponApplied,
  couponMessage: propCouponMessage,
  couponDiscount: propCouponDiscount,
  tax: propTax,
  total: propTotal,
  hasIssues = false,
  onCheckout,
  onApplyCoupon,
  onRemoveCoupon,
  isApplyingCoupon = false,
  couponError = "",
  onExportManifest,
}) {
  const [inputCode, setInputCode] = useState("");
  const ctx = useContext(CartContext) || {};

  const subtotal = Number(propSubtotal ?? ctx.subtotal ?? 0);
  const itemCount = Number(propItemCount ?? ctx.itemCount ?? 0);
  const discount = Number(propDiscount ?? ctx.discount ?? 0);
  const deliveryCharge = Number(propDeliveryCharge ?? ctx.deliveryCharge ?? 0);
  const headerFooter = useHeaderFooter?.() || {};
  const liveStoreThreshold = Number(headerFooter.storeInfo?.freeShippingThreshold ?? 0);
  const freeDeliveryThreshold = propFreeDeliveryThreshold ?? ctx.freeDeliveryThreshold ?? (liveStoreThreshold > 0 ? liveStoreThreshold : 0);
  const amountToFreeDelivery = Number(propAmountToFreeDelivery ?? ctx.amountToFreeDelivery ?? 0);
  const couponApplied = Boolean(propCouponApplied ?? ctx.voucherApplied ?? false);
  const couponCode = propCouponCode ?? ctx.voucherCode ?? "";
  const couponMessage = propCouponMessage ?? ctx.voucherMessage ?? "";
  const couponDiscount = Number(propCouponDiscount ?? ctx.voucher ?? 0);
  const tax = Number(propTax ?? ctx.tax ?? 0);
  const total = Number(propTotal ?? ctx.total ?? 0);

  const handleApply = (e) => {
    e.preventDefault();
    const clean = inputCode.trim();
    if (!clean || isApplyingCoupon) return;
    if (onApplyCoupon) {
      onApplyCoupon(clean);
    }
  };

  const handleRemoveVoucher = () => {
    setInputCode("");
    if (onRemoveCoupon) {
      onRemoveCoupon();
    } else if (ctx.removeVoucher) {
      ctx.removeVoucher();
    }
  };

  return (
    <aside className="lg:col-span-4 lg:sticky lg:top-24 self-start z-10 transition-all flex flex-col">
      <OrderSummaryContainer>
        {/* Title */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-5">
          <div>
            <h2 className="font-headline-sm text-headline-sm text-primary font-bold">
              Order Summary
            </h2>
            <span className="font-label-sm text-label-sm font-mono text-outline uppercase">
              INR (₹)
            </span>
          </div>
        </div>

        {/* Content Wrapper */}
        <div className="space-y-4 pr-1">
          {/* Line Items */}
          <div className="flex flex-col gap-3 font-body-sm text-body-sm">
            {/* Subtotal */}
            <div className="flex items-center justify-between text-on-surface">
              <span>Subtotal ({itemCount} {itemCount === 1 ? "Timepiece" : "Timepieces"})</span>
              <span className="font-mono font-semibold">
                ₹{subtotal.toLocaleString("en-IN")}
              </span>
            </div>

            {/* Offer Savings / Discount */}
            {discount > 0 && (
              <div className="flex items-center justify-between text-secondary">
                <span className="flex items-center gap-1 font-semibold">
                  <span className="material-symbols-outlined text-[16px]">stars</span>
                  Offer Savings
                </span>
                <span className="font-mono font-semibold">
                  -₹{discount.toLocaleString("en-IN")}
                </span>
              </div>
            )}

            {/* Express Delivery */}
            <div className="flex items-center justify-between text-on-surface">
              <span className="flex items-center gap-1">
                <span>Express Delivery &amp; Insurance</span>
                <span
                  className="material-symbols-outlined text-outline text-[15px]"
                  title={
                    freeDeliveryThreshold
                      ? `Complimentary express courier for orders over ₹${freeDeliveryThreshold.toLocaleString("en-IN")}`
                      : "Complimentary express courier"
                  }
                >
                  help_outline
                </span>
              </span>
              <span className="font-label-sm text-label-sm font-bold text-secondary tracking-wider uppercase font-mono">
                {deliveryCharge === 0 ? "Complimentary" : `₹${deliveryCharge.toLocaleString("en-IN")}`}
              </span>
            </div>

            {/* Free Delivery Threshold Helper */}
            {amountToFreeDelivery > 0 && (
              <div className="bg-surface-container/60 p-2 rounded-lg text-[11px] font-mono text-outline flex items-center gap-1.5">
                <span className="material-symbols-outlined text-secondary text-[14px]">local_shipping</span>
                <span>Add ₹{amountToFreeDelivery.toLocaleString("en-IN")} more for Complimentary Armored Delivery</span>
              </div>
            )}

            {/* Applied Voucher Pill */}
            {couponApplied && couponCode && (
              <div
                className="flex items-center justify-between bg-surface-container-low border border-secondary/30 px-3 py-2 rounded-lg"
                id="voucher-applied-row"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <FiTag className="text-secondary shrink-0" size={15} />
                  <span className="font-label-sm text-label-sm font-bold font-mono text-primary uppercase">
                    {couponCode}
                  </span>
                  {couponMessage && (
                    <span className="text-label-sm text-gray-400 font-sans truncate max-w-[140px]" title={couponMessage}>
                      ({couponMessage})
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-body-sm font-semibold text-secondary">
                    -₹{couponDiscount.toLocaleString("en-IN")}
                  </span>
                  <button
                    onClick={handleRemoveVoucher}
                    className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                    data-cart-action="remove-voucher"
                    type="button"
                    title="Remove voucher"
                  >
                    <span className="material-symbols-outlined text-[15px]">close</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Delivery & Logistics Routing (Postal Code Estimator) */}
          <CartDeliveryEstimator />

          {/* Voucher Input */}
          <div className="mt-5">
            <label className="font-label-sm text-label-sm uppercase tracking-wider text-gray-400 font-bold block mb-2">
              Coupon / Voucher Code
            </label>
            <form onSubmit={handleApply} className="flex items-center gap-2">
              <input
                className="flex-1 bg-gray-50 border border-gray-200 px-3 py-2.5 rounded-lg font-label-md text-label-md text-primary uppercase placeholder:normal-case placeholder:text-gray-400 focus:outline-none focus:border-secondary disabled:opacity-50"
                id="coupon-input"
                placeholder={couponApplied ? `Applied: ${couponCode}` : "Enter Coupon Code"}
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                disabled={isApplyingCoupon || couponApplied}
              />
              <button
                className="px-6 py-2.5 bg-primary text-white rounded-full font-label-sm text-label-sm uppercase tracking-wider font-bold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                data-cart-action="coupon"
                type="submit"
                disabled={isApplyingCoupon || !inputCode.trim() || couponApplied}
              >
                {isApplyingCoupon ? (
                  <>
                    <FiLoader className="animate-spin text-sm" />
                    <span>Applying</span>
                  </>
                ) : (
                  <span>Apply</span>
                )}
              </button>
            </form>
            {couponError && (
              <p className="text-xs text-error font-mono mt-1.5 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">error</span>
                <span>{couponError}</span>
              </p>
            )}
          </div>

          {/* Tax line if applicable */}
          {tax > 0 && (
            <div className="flex items-center justify-between text-outline text-xs font-mono pt-1">
              <span>Applicable GST / Customs</span>
              <span>₹{tax.toLocaleString("en-IN")}</span>
            </div>
          )}

          {/* Divider */}
          <div className="w-full h-px bg-gray-100 my-4" />

          {/* Total */}
          <div className="flex items-end justify-between mb-5">
            <div>
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-gray-400 font-bold">
                Total Amount
              </span>
              <p className="font-label-sm text-label-sm text-gray-400 mt-0.5">
                All taxes and shipping included
              </p>
            </div>
            <div className="text-right">
              <span
                className="font-headline-md text-headline-md text-primary font-bold font-mono"
                id="final-total"
              >
                ₹{total.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {/* Stock / Availability Conflict Warning */}
          {hasIssues && (
            <div className="p-3 rounded-xl bg-error/10 border border-error/25 text-error text-xs font-medium flex items-start gap-2 mb-3">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">error</span>
              <span>One or more timepieces in your cart have stock or availability conflicts. Please update quantities or remove unavailable items to proceed.</span>
            </div>
          )}

          {/* Checkout Button */}
          <button
            onClick={onCheckout}
            disabled={itemCount === 0 || hasIssues}
            className="w-full py-3.5 bg-primary text-white rounded-full font-label-lg text-label-lg uppercase tracking-wider font-bold shadow-md hover:opacity-90 transition-opacity flex items-center justify-center gap-2 mb-4 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            data-cart-action="checkout"
            type="button"
          >
            <span>Proceed to Checkout</span>
          </button>

          {/* Trust Badges */}
          <div className="flex flex-col gap-2 text-gray-500 font-label-sm text-label-sm">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[16px]">verified_user</span>
              <span>256-Bit Secure Encryption</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[16px]">schedule</span>
              <span>7-Day Return &amp; Trial Period</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[16px]">shield</span>
              <span>Authentic Manufacturer Warranty</span>
            </div>
          </div>
        </div>
      </OrderSummaryContainer>
    </aside>
  );
}
