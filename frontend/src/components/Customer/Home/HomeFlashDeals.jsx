import React from "react";
import { FiClock } from "react-icons/fi";
import { RiTimerFlashLine } from "react-icons/ri";
import HomeProductSkeleton from "./HomeProductSkeleton";
import HomeProductGrid from "./HomeProductGrid";

export default function HomeFlashDeals({
  flashDeals = [],
  loading = false,
  flashDropCountdown,
  wishlist = {},
  onWishlistToggle,
  onProductClick,
  onAddToCart,
  formatCountdown,
}) {
  if (!loading && flashDeals.length === 0) return null;

  return (
    <section id="deals" className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 mt-6 sm:mt-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <RiTimerFlashLine className="text-[#C95F50] text-base animate-pulse" />
            <span className="font-label-caps text-label-caps text-[#C95F50] uppercase tracking-widest font-bold">
              Limited Allocations & Flash Pricing
            </span>
          </div>
          <h2 className="font-headline-md text-headline-md text-[#171B1B] font-bold">
            Today's Flash Deals
          </h2>
        </div>
        {flashDropCountdown && (
          <div className="flex items-center gap-3">
            <span className="font-label-caps text-[11px] text-[#C95F50] font-bold uppercase bg-[#C95F50]/10 px-3 py-1 rounded-full border border-[#C95F50]/30 flex items-center gap-1.5">
              <FiClock className="text-xs" />
              <span>Next deal ends in {flashDropCountdown}</span>
            </span>
          </div>
        )}
      </div>

      {loading ? (
        <HomeProductSkeleton count={5} />
      ) : (
        <HomeProductGrid
          items={flashDeals}
          wishlist={wishlist}
          onWishlistToggle={onWishlistToggle}
          onProductClick={onProductClick}
          onAddToCart={onAddToCart}
          formatCountdown={formatCountdown}
        />
      )}
    </section>
  );
}
