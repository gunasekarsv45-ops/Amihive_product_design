import React, { useState } from "react";
import { FiCheck, FiShoppingBag, FiArrowRight } from "react-icons/fi";

export default function MobileStickyPurchaseBar({
  price = 18990,
  originalPrice = 21990,
  onAddToCart,
  onBuyNow,
}) {
  const [added, setAdded] = useState(false);
  const savings = originalPrice - price;
  const discountPct = Math.round((savings / originalPrice) * 100);

  const handleCartClick = () => {
    setAdded(true);
    if (onAddToCart) onAddToCart();
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-[90] bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 py-2.5 pb-[max(0.6rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(18,59,58,0.12)] flex items-center justify-between gap-3">
      {/* Price & Savings */}
      <div className="flex flex-col">
        <div className="flex items-baseline gap-1.5">
          <span className="font-mono text-base font-extrabold text-[#123B3A]">
            ₹{price.toLocaleString("en-IN")}
          </span>
          {originalPrice && originalPrice > price && (
            <span className="text-[11px] text-[#707776] line-through font-mono">
              ₹{originalPrice.toLocaleString("en-IN")}
            </span>
          )}
        </div>
        {savings > 0 && (
          <span className="text-[10px] text-[#34745F] font-bold">
            Save ₹{savings.toLocaleString("en-IN")} ({discountPct}% off)
          </span>
        )}
      </div>

      {/* Buttons */}
      <div className="flex items-center gap-2 flex-1 justify-end max-w-[240px]">
        <button
          onClick={handleCartClick}
          type="button"
          aria-label="Add to cart manifest"
          className={`h-10 px-3.5 rounded-xl font-bold flex items-center justify-center shadow-xs transition-all cursor-pointer ${
            added
              ? "bg-[#34745F] text-white"
              : "bg-[#F7F6F2] hover:bg-gray-200 text-[#123B3A] border border-gray-300"
          }`}
        >
          {added ? (
            <FiCheck size={16} />
          ) : (
            <FiShoppingBag size={16} className="text-[#C7A66A]" />
          )}
        </button>

        <button
          onClick={onBuyNow}
          type="button"
          className="flex-1 h-10 px-4 rounded-xl bg-[#123B3A] hover:bg-[#0D2D2C] text-white font-bold text-xs uppercase tracking-wider text-center shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span>ACQUIRE NOW</span>
          <FiArrowRight size={13} className="text-[#C7A66A]" />
        </button>
      </div>
    </div>
  );
}
