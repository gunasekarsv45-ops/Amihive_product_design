import React, { useRef } from "react";
import { useNavigate } from "react-router-dom";
import ProductCard from "../Universal/ProductCard";

export default function CartRecommendations({ items = [], onItemClick, onAddToCart }) {
  const navigate = useNavigate();
  const scrollerRef = useRef(null);

  if (!items || items.length === 0) return null;

  const scroll = (direction) => {
    if (scrollerRef.current) {
      scrollerRef.current.scrollBy({
        left: direction === "left" ? -280 : 280,
        behavior: "smooth",
      });
    }
  };

  const handleClick = (item) => {
    if (onItemClick) {
      onItemClick(item);
    } else {
      navigate(`/product/${item.id}`);
    }
  };

  return (
    <section className="mt-8 pt-8 border-t border-[#DDE9E4]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="font-label-caps text-xs text-[#123B3A] uppercase tracking-widest font-bold">
            Based on your activity
          </span>
          <h3 className="font-headline-sm text-xl sm:text-2xl text-[#171B1B] font-bold mt-1">
            Suggest for you
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => scroll("left")}
            type="button"
            className="w-9 h-9 rounded-full bg-white border border-[#DDE9E4] hover:bg-[#DDE9E4] text-[#123B3A] flex items-center justify-center transition-colors cursor-pointer shadow-xs"
            title="Scroll Left"
            aria-label="Scroll Left"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          </button>
          <button
            onClick={() => scroll("right")}
            type="button"
            className="w-9 h-9 rounded-full bg-white border border-[#DDE9E4] hover:bg-[#DDE9E4] text-[#123B3A] flex items-center justify-center transition-colors cursor-pointer shadow-xs"
            title="Scroll Right"
            aria-label="Scroll Right"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="flex gap-4 sm:gap-5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pb-4 items-stretch"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="w-[240px] sm:w-[260px] min-w-[240px] sm:min-w-[260px] max-w-[260px] flex-shrink-0 flex flex-col h-full"
          >
            <ProductCard
              id={item.id}
              name={item.name}
              title={item.name}
              brand={item.brand}
              rating={item.rating}
              reviews={item.reviews}
              price={item.price}
              mrp={item.mrp}
              badge={item.badge}
              image={item.image || item.img}
              images={item.images}
              alt={item.alt || item.name}
              actionLabel="Add to Bag"
              className="h-full"
              onClick={() => handleClick(item)}
              onAddToCart={() => onAddToCart && onAddToCart(item)}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
