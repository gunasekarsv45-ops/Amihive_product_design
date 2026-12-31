import React from "react";
import { FiCompass } from "react-icons/fi";

export default function WishlistEmptyState({
  hasItemsTotal = false,
  onExplore,
  onResetFilter,
}) {
  return (
    <div className="bg-surface-container-lowest rounded-xl p-space-xl text-center flex flex-col items-center justify-center gap-space-md border border-outline-variant/15 py-16">
      <div className="w-16 h-16 rounded-full bg-surface-container-low flex items-center justify-center text-secondary">
        <FiCompass size={32} />
      </div>
      <div className="max-w-md">
        <h3 className="font-headline-sm text-lg sm:text-xl font-bold text-primary mb-1">
          {!hasItemsTotal
            ? "Your Curated Wishlist is Empty"
            : "No Timepieces Match This Category"}
        </h3>
        <p className="font-body-md text-xs sm:text-sm text-on-surface-variant leading-relaxed">
          {!hasItemsTotal
            ? "Explore our horology catalogue to curate bespoke calibres, titanium complications, and handcrafted chronometers."
            : "Clear your category filter or explore all collections to view all saved models."}
        </p>
      </div>
      {!hasItemsTotal ? (
        <button
          onClick={onExplore}
          type="button"
          className="px-6 py-3 rounded-xl bg-primary hover:bg-[#0D2D2C] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer"
        >
          Explore Timepieces
        </button>
      ) : (
        <button
          onClick={onResetFilter}
          type="button"
          className="px-5 py-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-primary font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
        >
          View All Curations
        </button>
      )}
    </div>
  );
}
