import React, { useState } from "react";
import { FiShoppingBag, FiBell, FiExternalLink } from "react-icons/fi";
import MasterDeleteButton from "../Universal/MasterDeleteButton";
import AddToCartButton from "./AddToCartButton";
import { imgUrl } from "../../../services/auth/api";

export default function WishlistCard({
  item,
  onMoveToCart,
  onRemove,
  onInspect,
  onToggleAlert,
}) {
  const [alertActive, setAlertActive] = useState(false);

  const handleAlert = (e) => {
    e.stopPropagation();
    const next = !alertActive;
    setAlertActive(next);
    if (onToggleAlert) onToggleAlert(item, next);
  };

  const title = item.name || item.title || "Luxury Timepiece";
  const refCode = item.sku || item.ref || (item.productId ? `REF-${item.productId}` : `REF-${item.id || "001"}`);
  const specs = item.variant || item.specs || item.brand || "";
  const displayImage = imgUrl(item.imageUrl || item.image);

  const priceNumber = typeof item.price === "number" ? item.price : Number(item.price) || 0;
  const originalPriceNumber =
    typeof item.originalPrice === "number"
      ? item.originalPrice
      : item.mrp
      ? Number(item.mrp)
      : item.originalPrice
      ? Number(item.originalPrice)
      : null;
  const savings =
    originalPriceNumber && originalPriceNumber > priceNumber
      ? originalPriceNumber - priceNumber
      : 0;

  const isPurchasable = item.purchasable !== false;
  const isInStock = item.inStock !== false && (item.availableStock === undefined || item.availableStock > 0);

  return (
    <div className="group bg-surface-container-lowest hover:bg-white rounded-xl shadow-xs hover:shadow-md transition-all duration-300 border border-outline-variant/15 overflow-hidden flex flex-col justify-between">
      {/* Top Image & Floating Badges */}
      <div
        className="relative aspect-[4/3] bg-surface-container-low overflow-hidden cursor-pointer"
        onClick={() => onInspect && onInspect(item)}
      >
        <img
          src={
            displayImage ||
            "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' fill='%23f5f6f8'%3E%3Crect width='400' height='300' fill='%23f5f6f8'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='14' fill='%239aa0a6'%3ENo Image Available%3C/text%3E%3C/svg%3E"
          }
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src =
              "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' fill='%23f5f6f8'%3E%3Crect width='400' height='300' fill='%23f5f6f8'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='14' fill='%239aa0a6'%3ENo Image Available%3C/text%3E%3C/svg%3E";
          }}
        />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 pointer-events-none">
          {item.badge && (
            <span
              className={`font-mono text-[9px] font-bold px-2 py-0.5 rounded shadow-xs uppercase tracking-wider ${
                item.badgeColor || "bg-primary text-white"
              }`}
            >
              {item.badge}
            </span>
          )}
          {item.status && (
            <span className="font-mono text-[9px] font-semibold px-2 py-0.5 rounded bg-black/60 text-white backdrop-blur-xs uppercase tracking-wider">
              {item.status}
            </span>
          )}
        </div>

        {/* Top Right: Delete Button */}
        <div
          className="absolute top-2.5 right-2.5 z-10"
          onClick={(e) => e.stopPropagation()}
        >
          <MasterDeleteButton
            size="sm"
            shape="square"
            onClick={() => onRemove && onRemove(item.productId || item.id)}
            title="Remove from curated vault"
            ariaLabel="Remove from wishlist"
          />
        </div>

        {/* In-Stock Indicator */}
        <div className="absolute bottom-2 left-2.5 flex items-center gap-1.5 bg-black/50 backdrop-blur-xs text-white px-2 py-0.5 rounded text-[10px] font-mono">
          <span className={`w-1.5 h-1.5 rounded-full ${isInStock ? "bg-emerald-400 animate-pulse" : "bg-rose-500"}`}></span>
          <span>{item.stockNote || (!isInStock ? "Out of Stock" : item.lowStock ? "Few pieces left" : "Ready to Dispatch")}</span>
        </div>
      </div>

      {/* Card Content & Details */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Reference & Calibre */}
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="font-label-sm text-[11px] uppercase tracking-widest text-secondary font-bold font-mono">
              Ref: {refCode}
            </span>
            {item.certification && (
              <span className="flex items-center gap-1 text-[10px] text-outline font-mono uppercase">
                <span className="material-symbols-outlined text-secondary text-[13px]">
                  {item.certIcon || "verified"}
                </span>
                <span>{item.certification}</span>
              </span>
            )}
          </div>

          {/* Title & Subtitle */}
          <h3
            onClick={() => onInspect && onInspect(item)}
            className="font-headline-sm text-base sm:text-lg text-primary font-bold group-hover:text-secondary transition-colors cursor-pointer line-clamp-1"
          >
            {title}
          </h3>

          <p className="font-body-sm text-xs text-on-surface-variant line-clamp-2 mt-1 leading-relaxed">
            {specs}
          </p>
        </div>

        {/* Pricing & Savings */}
        <div className="mt-4 pt-3 border-t border-outline-variant/10">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <div className="text-[10px] text-outline uppercase font-mono tracking-wider">
                Price (Incl. Taxes)
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-headline-sm text-lg sm:text-xl font-bold text-primary font-mono">
                  ₹{priceNumber.toLocaleString("en-IN")}
                </span>
                {originalPriceNumber && (
                  <span className="text-xs text-outline line-through font-mono">
                    ₹{originalPriceNumber.toLocaleString("en-IN")}
                  </span>
                )}
              </div>
            </div>

            {savings > 0 && (
              <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                Save ₹{savings.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-6 gap-2">
            <AddToCartButton
              onAdd={() => {
                if (onMoveToCart) return onMoveToCart(item);
                return Promise.resolve();
              }}
              className="col-span-4 !h-10 !max-w-none text-xs"
              disabled={!isInStock || !isPurchasable}
              labels={{ idle: "Move to cart", loading: "Adding...", done: "Added!" }}
            />

            <button
              onClick={() => onInspect && onInspect(item)}
              type="button"
              aria-label="Inspect specifications"
              title="Inspect specifications"
              className="col-span-1 h-10 rounded-lg bg-surface-container-low hover:bg-surface-container text-primary flex items-center justify-center border border-outline-variant/20 transition-colors cursor-pointer"
            >
              <FiExternalLink size={14} />
            </button>

            <button
              onClick={handleAlert}
              type="button"
              aria-label="Toggle price drop alert"
              title={alertActive ? "Price drop alert active" : "Enable price drop alert"}
              className={`col-span-1 h-10 rounded-lg flex items-center justify-center border transition-colors cursor-pointer ${
                alertActive
                  ? "bg-[#C7A66A]/20 border-[#C7A66A] text-secondary"
                  : "bg-surface-container-low hover:bg-surface-container text-on-surface-variant border-outline-variant/20"
              }`}
            >
              <FiBell size={14} className={alertActive ? "fill-current" : ""} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
