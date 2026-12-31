import React from "react";
import { FiAward } from "react-icons/fi";
import HomeProductSkeleton from "./HomeProductSkeleton";
import HomeProductGrid from "./HomeProductGrid";

export default function HomeBestsellers({
  bestsellersList = [],
  loading = false,
  tabs = [],
  activeTab = "all",
  onSelectTab,
  wishlist = {},
  onWishlistToggle,
  onProductClick,
  onAddToCart,
}) {
  if (!loading && bestsellersList.length === 0) return null;

  return (
    <section id="bestsellers" className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 mt-8 sm:mt-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FiAward className="text-[#123B3A] text-base" />
            <span className="font-label-caps text-label-caps text-[#123B3A] uppercase tracking-widest font-bold">
              Verified Atelier Acquisitions
            </span>
          </div>
          <h2 className="font-headline-md text-headline-md text-[#171B1B] font-bold">
            Bestsellers & Curated Collection
          </h2>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto select-none no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onSelectTab && onSelectTab(tab.id)}
              className={`px-4 py-2 rounded-full font-label-caps text-xs uppercase tracking-wider font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? "bg-[#123B3A] text-white shadow-sm"
                  : "bg-white hover:bg-[#DDE9E4] text-[#707776] hover:text-[#171B1B] border border-[#DDE9E4]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <HomeProductSkeleton count={5} />
      ) : (
        <HomeProductGrid
          items={bestsellersList}
          wishlist={wishlist}
          onWishlistToggle={onWishlistToggle}
          onProductClick={onProductClick}
          onAddToCart={onAddToCart}
        />
      )}
    </section>
  );
}
