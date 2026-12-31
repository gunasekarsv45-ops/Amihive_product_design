import React, { useRef, useEffect } from "react";
import ProductCard from "../Universal/ProductCard";
import ProductCardSkeleton from "../Universal/ProductCardSkeleton";

export default function ProductOverviewCollectionCarousel({
  product = null,
  title,
  items = null,
  onExplore,
  onAddToCart,
  isLoading = false,
  isLoadingMore = false,
  hasMore = false,
  onLoadMore,
}) {
  const scrollerRef = useRef(null);
  const sentinelRef = useRef(null);
  const activeItems = Array.isArray(items) ? items : [];

  const collectionHeading =
    title ||
    (product?.brand
      ? `From ${product.brand}`
      : product?.category
      ? `From the ${product.category} Collection`
      : "From the Collection");

  // Automatic load more when approaching the end of the collection carousel
  useEffect(() => {
    if (!sentinelRef.current || !hasMore || isLoadingMore || !onLoadMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && hasMore && !isLoadingMore) {
          onLoadMore();
        }
      },
      {
        root: scrollerRef.current,
        rootMargin: "0px 350px 0px 0px",
        threshold: 0.01,
      }
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, onLoadMore, activeItems.length]);

  if (!isLoading && activeItems.length === 0) return null;

  const handleScroll = (e) => {
    const el = e.currentTarget;
    if (el.scrollWidth - el.scrollLeft - el.clientWidth < 350) {
      if (hasMore && !isLoadingMore && onLoadMore) {
        onLoadMore();
      }
    }
  };

  const scroll = (direction) => {
    if (scrollerRef.current) {
      const scrollDist = direction === "left" ? -280 : 280;
      scrollerRef.current.scrollBy({
        left: scrollDist,
        behavior: "smooth",
      });

      if (direction === "right" && hasMore && !isLoadingMore && onLoadMore) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollerRef.current;
        if (scrollLeft + clientWidth + 350 >= scrollWidth) {
          onLoadMore();
        }
      }
    }
  };

  return (
    <section className="w-full py-space-xl bg-surface-container-low border-t border-[#DDE9E4]">
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 flex flex-col gap-space-lg">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <span className="font-label-caps text-xs text-[#123B3A] uppercase tracking-widest font-bold">
              Similar Watches
            </span>
            <h2 className="font-headline-sm text-xl sm:text-2xl text-[#171B1B] font-bold mt-1">
              {collectionHeading}
            </h2>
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

        {/* Sideways Horizontal Rail */}
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          className="flex gap-4 sm:gap-5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pb-4 items-stretch scroll-smooth"
        >
          {isLoading && activeItems.length === 0 ? (
            <>
              <ProductCardSkeleton />
              <ProductCardSkeleton />
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </>
          ) : (
            <>
              {activeItems.map((watch) => (
                <div
                  key={watch.id}
                  className="w-[240px] sm:w-[260px] min-w-[240px] sm:min-w-[260px] max-w-[260px] flex-shrink-0 flex flex-col h-full"
                >
                  <ProductCard
                    product={watch}
                    id={watch.id}
                    name={watch.name}
                    title={watch.name}
                    brand={watch.brand || watch.ref}
                    rating={watch.rating}
                    reviews={watch.reviews}
                    price={watch.price}
                    mrp={watch.mrp}
                    badge={watch.badge}
                    image={watch.image || watch.img}
                    images={watch.images}
                    alt={watch.alt || watch.name}
                    actionLabel="Add to Bag"
                    className="h-full"
                    onClick={() => onExplore && onExplore(watch)}
                    onAddToCart={() => (onAddToCart ? onAddToCart(watch) : onExplore && onExplore(watch))}
                  />
                </div>
              ))}

              {/* Sideways Skeleton Cards during loading more */}
              {isLoadingMore && (
                <>
                  <ProductCardSkeleton />
                  <ProductCardSkeleton />
                </>
              )}

              {/* Invisible sentinel for automatic load-more detection */}
              {hasMore && (
                <div
                  ref={sentinelRef}
                  className="w-2 h-full flex-shrink-0 pointer-events-none opacity-0"
                  aria-hidden="true"
                />
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
