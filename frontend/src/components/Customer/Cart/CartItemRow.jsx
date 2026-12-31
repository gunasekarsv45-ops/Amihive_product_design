import React from "react";
import MasterDeleteButton from "../Universal/MasterDeleteButton";
import { imgUrl } from "../../../services/auth/api";

export default function CartItemRow({
  item,
  onUpdateQty,
  onRemove,
  onMoveToVault,
  onEditConfig,
}) {
  const itemId = item.cartItemId ?? item.id;
  const productId = item.productId ?? item.id;
  const title = item.name || item.title || "Timepiece";
  const refCode = item.sku || item.ref || (productId ? `REF-${productId}` : "REF-001");
  const price = Number(item.unitPrice ?? item.price ?? 0);
  const originalPrice = item.mrp != null ? Number(item.mrp) : (item.originalPrice != null ? Number(item.originalPrice) : null);
  const qty = Number(item.quantity ?? item.qty ?? 1);
  const lineTotal = item.lineTotal != null ? Number(item.lineTotal) : price * qty;
  const lineOriginalTotal = originalPrice ? originalPrice * qty : null;
  const discountAmount = item.itemSavings != null
    ? Number(item.itemSavings)
    : (originalPrice && originalPrice > price ? (originalPrice - price) * qty : 0);

  let percentText = item.discountPercent ? `${item.discountPercent}% OFF` : null;
  if (!percentText && originalPrice && price && originalPrice > price) {
    const pct = Math.round(((originalPrice - price) / originalPrice) * 100);
    if (pct > 0) percentText = `${pct}% OFF`;
  }
  const hasDiscount = Boolean((originalPrice && originalPrice > price) || (percentText && discountAmount > 0));

  const imageSrc = imgUrl(item.imageUrl || item.image) || "/placeholder-watch.png";

  const specsText =
    item.variant ||
    item.specs ||
    (item.category ? `${item.brand ? item.brand + " • " : ""}${item.category}` : "");

  const badgeText =
    item.badge ||
    (item.discountPercent ? `${item.discountPercent}% OFF` : null);

  const maxAllowedQty = item.maxQuantity || (item.availableStock > 0 ? item.availableStock : 10);
  const isOutOfStock = item.inStock === false || (item.availableStock !== undefined && item.availableStock <= 0);

  return (
    <div className={`p-space-md bg-surface-container-lowest hover:bg-surface-container-low/40 transition-colors ${
      isOutOfStock ? "opacity-75" : ""
    }`}>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-space-md items-center">
        {/* Dial Image & Timepiece Specs */}
        <div className="col-span-12 md:col-span-6 flex items-start gap-space-md">
          <div
            onClick={() => onEditConfig && onEditConfig(item)}
            className="w-20 h-20 bg-surface-container-high rounded-lg shrink-0 overflow-hidden relative cursor-pointer group"
          >
            <img
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              src={imageSrc}
              alt={title}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "/store-logo.svg";
              }}
            />
            {badgeText && (
              <span className={`absolute top-1 left-1 font-mono text-[9px] px-1 py-0.5 rounded font-bold shadow-xs ${
                item.badgeColor || "bg-[#123B3A] text-white"
              }`}>
                {badgeText}
              </span>
            )}
          </div>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-space-xs flex-wrap">
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-bold font-mono">
                {refCode}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
              {isOutOfStock ? (
                <span className="font-label-sm text-[10px] text-error font-mono uppercase font-bold">
                  {item.issue || "OUT OF STOCK"}
                </span>
              ) : item.issue ? (
                <span className="font-label-sm text-[10px] text-amber-600 font-mono uppercase font-bold">
                  {item.issue}
                </span>
              ) : (
                <span className="font-label-sm text-[10px] text-outline font-mono uppercase">
                  {item.status || "IN STOCK"}
                </span>
              )}
            </div>

            <h3
              onClick={() => onEditConfig && onEditConfig(item)}
              className="font-headline-sm text-headline-sm text-primary font-bold truncate cursor-pointer hover:text-secondary transition-colors"
            >
              {title}
            </h3>

            {specsText && (
              <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mt-0.5">
                {specsText}
              </p>
            )}

            {item.issue && (
              <div className="mt-1.5 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/25 text-amber-800 font-mono text-[11px] font-semibold">
                <span className="material-symbols-outlined text-[15px] text-amber-600">warning</span>
                <span>{item.issue}</span>
              </div>
            )}

            {item.certification && (
              <div className="flex items-center gap-space-xs mt-1">
                <span className="material-symbols-outlined text-secondary text-[14px]">
                  {item.certIcon || "verified"}
                </span>
                <span className="font-label-sm text-[11px] text-outline font-mono uppercase">
                  {item.certification}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Quantity */}
        <div className="col-span-6 md:col-span-3 flex items-center justify-start md:justify-center">
          <div className="flex items-center bg-surface-container px-space-xs py-1 rounded-lg shadow-sm border border-outline-variant/15">
            <button
              onClick={() => onUpdateQty && onUpdateQty(itemId, Math.max(1, qty - 1))}
              type="button"
              className="w-7 h-7 flex items-center justify-center text-primary hover:bg-surface-container-high rounded transition-colors font-mono cursor-pointer font-bold disabled:opacity-30 disabled:cursor-not-allowed"
              disabled={qty <= 1 || isOutOfStock}
              aria-label="Decrease quantity"
            >
              -
            </button>
            <span className="w-8 text-center font-headline-sm text-[15px] font-mono text-primary font-bold">
              {qty}
            </span>
            <button
              onClick={() => onUpdateQty && onUpdateQty(itemId, qty + 1)}
              type="button"
              className="w-7 h-7 flex items-center justify-center text-primary hover:bg-surface-container-high rounded transition-colors font-mono cursor-pointer font-bold disabled:opacity-30 disabled:cursor-not-allowed"
              disabled={qty >= maxAllowedQty || isOutOfStock}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        </div>

        {/* Total with Discount Amount & Percentage */}
        <div className="col-span-6 md:col-span-3 flex flex-col justify-center items-end text-right">
          <span className="font-label-sm text-label-sm text-outline md:hidden font-mono uppercase mb-0.5">
            Total:
          </span>
          <div className="font-headline-sm text-headline-sm text-primary font-bold font-mono">
            ₹{lineTotal.toLocaleString("en-IN")}
          </div>

          {hasDiscount && (
            <div className="flex items-center gap-1.5 flex-wrap justify-end mt-1">
              {lineOriginalTotal && lineOriginalTotal > lineTotal && (
                <span className="font-mono text-xs text-outline line-through">
                  ₹{lineOriginalTotal.toLocaleString("en-IN")}
                </span>
              )}
              {percentText && (
                <span className="font-label-caps text-[9px] sm:text-[9.5px] font-extrabold text-[#C95F50] bg-[#C95F50]/10 border border-[#C95F50]/20 px-1.5 py-0.5 rounded leading-none">
                  {percentText}
                </span>
              )}
            </div>
          )}

          {hasDiscount && discountAmount > 0 && (
            <span className="text-[10px] sm:text-[11px] font-label-caps font-bold text-[#34745F] font-mono mt-0.5">
              Save ₹{discountAmount.toLocaleString("en-IN")}
            </span>
          )}
        </div>
      </div>

      {/* Action Utilities Row */}
      <div className="flex flex-wrap items-center justify-between gap-space-sm pt-space-sm mt-space-sm bg-surface-container-low/50 px-space-sm py-1.5 rounded-lg text-label-sm font-label-sm border border-outline-variant/10">
        <div className="flex items-center gap-space-md">
          <button
            onClick={() => onMoveToVault && onMoveToVault(item)}
            type="button"
            className="text-outline hover:text-primary transition-colors flex items-center gap-1 font-mono uppercase cursor-pointer text-xs"
          >
            <span className="material-symbols-outlined text-[15px]">favorite</span>
            <span>Move to Wishlist</span>
          </button>
        </div>
        <div className="flex items-center gap-1.5">
          <MasterDeleteButton
            size="xs"
            onClick={() => onRemove && onRemove(itemId)}
            title="Remove Item"
            ariaLabel="Remove Item"
          />
          <button
            onClick={() => onRemove && onRemove(itemId)}
            type="button"
            className="text-error hover:text-error-container transition-colors font-mono uppercase cursor-pointer font-semibold text-xs bg-transparent border-none p-0"
          >
            Remove Item
          </button>
        </div>
      </div>
    </div>
  );
}
