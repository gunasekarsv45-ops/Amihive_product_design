import React from 'react';
import {
  FiCompass,
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
} from 'react-icons/fi';
import { ProductCard } from '../Universal';

export default function ReturnOrderRecommendations({
  recommendations,
  wishlist,
  recoScrollerRef,
  scrollReco,
  handleWishlistToggle,
  handleAddToCart,
  navigate,
}) {
  if (!recommendations || recommendations.length === 0) return null;

  return (
    <section className="mt-12 pt-10 border-t border-[#DDE9E4]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FiCompass className="text-[#123B3A] text-base" />
            <span className="font-label-caps text-xs text-[#123B3A] uppercase tracking-widest font-bold">
              Continue Shopping
            </span>
          </div>
          <h2 className="font-headline-sm text-xl sm:text-2xl text-[#171B1B] font-bold mt-1">
            Inspired by your browsing history
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#123B3A] hover:text-[#C7A66A] transition-colors cursor-pointer group mr-1"
          >
            <span>Explore full collection</span>
            <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollReco('left')}
              type="button"
              className="w-9 h-9 rounded-full bg-white border border-[#DDE9E4] hover:bg-[#DDE9E4] text-[#123B3A] flex items-center justify-center transition-colors cursor-pointer shadow-xs"
              title="Scroll Left"
              aria-label="Scroll Left"
            >
              <FiChevronLeft className="text-lg" />
            </button>
            <button
              onClick={() => scrollReco('right')}
              type="button"
              className="w-9 h-9 rounded-full bg-white border border-[#DDE9E4] hover:bg-[#DDE9E4] text-[#123B3A] flex items-center justify-center transition-colors cursor-pointer shadow-xs"
              title="Scroll Right"
              aria-label="Scroll Right"
            >
              <FiChevronRight className="text-lg" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Scroll Rail */}
      <div
        ref={recoScrollerRef}
        className="flex gap-4 sm:gap-5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pb-4 items-stretch scroll-smooth"
      >
        {recommendations.map((item) => (
          <div
            key={item.id}
            className="w-[240px] sm:w-[260px] min-w-[240px] sm:min-w-[260px] max-w-[260px] flex-shrink-0 flex flex-col h-full"
          >
            <ProductCard
              product={item}
              id={item.id}
              name={item.name}
              title={item.name}
              brand={item.brand}
              rating={item.rating}
              reviews={item.reviews}
              price={item.price}
              mrp={item.mrp}
              badge={item.badge}
              badgeColor={item.badgeColor}
              image={item.images?.[0]}
              images={item.images}
              alt={item.name}
              actionLabel="Add to Bag"
              className="h-full"
              isWishlisted={Boolean(wishlist[item.id])}
              onWishlistToggle={() => handleWishlistToggle(item.id, item.name)}
              onClick={() => navigate(`/product/${item.id}`)}
              onAddToCart={() => handleAddToCart(item.name, item.id)}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
