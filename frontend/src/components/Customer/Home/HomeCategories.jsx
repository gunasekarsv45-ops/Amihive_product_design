import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { FiChevronLeft, FiChevronRight, FiLayers } from "react-icons/fi";
import { getImageUrl } from "../../../services/auth/apiClient";
import { homeService } from "../../../services/Customer/homeService";

export default function HomeCategories({
  categories = [],
  loading = false,
  onSelectCategory,
  onExploreFullRoster,
}) {
  const scrollerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [shopCategories, setShopCategories] = useState([]);

  const [headerConfig, setHeaderConfig] = useState(null);

  const scroll = (direction) => {
    if (scrollerRef.current) {
      scrollerRef.current.scrollBy({
        left: direction * 320,
        behavior: "smooth",
      });
    }
  };

  const handleScroll = () => {
    if (scrollerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollerRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const loadShopByCategory = useCallback(() => {
    // Check if backend has a configured banner for Shop by Category
    homeService
      .getBanners({ placement: "Shop by Category" })
      .then((banners) => {
        if (Array.isArray(banners) && banners.length > 0 && banners[0]) {
          const b = banners[0];
          setHeaderConfig({
            campaign: b.campaign || "",
            title: b.title || "Shop by Category",
            subtitle: b.subtitle || b.description || "",
            linkUrl: b.linkUrl || "/products#categories",
            ctaText: b.ctaText || "",
          });
        }
      })
      .catch(() => {});

    homeService
      .getShopByCategory()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setShopCategories(data);
        } else {
          return homeService.getCategories().then((cats) => {
            if (Array.isArray(cats) && cats.length > 0) {
              setShopCategories(
                cats.map((c) => ({
                  id: c.id,
                  name: typeof c === "string" ? c : c.name || c.title || "",
                  description: typeof c === "object" ? c.description || "" : "",
                  imageUrl: typeof c === "object" ? c.imageUrl || c.image || c.img : null,
                  count: typeof c === "object" ? c.productCount ?? c.count ?? null : null,
                  countBadge:
                    typeof c === "object" && (c.productCount ?? c.count) !== null && (c.productCount ?? c.count) !== undefined
                      ? `${c.productCount ?? c.count} ${(c.productCount ?? c.count) === 1 ? "Piece" : "Pieces"}`
                      : null,
                  linkUrl: `/products?category=${encodeURIComponent(
                    typeof c === "string" ? c : c.name || c.title || ""
                  )}`,
                }))
              );
            }
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadShopByCategory();
  }, [loadShopByCategory]);

  const displayCategories = useMemo(() => {
    // 1. Live API /home/shop-by-category or live /home/categories
    if (Array.isArray(shopCategories) && shopCategories.length > 0) {
      return shopCategories;
    }
    // 2. Prop categories from live API
    if (Array.isArray(categories) && categories.length > 0) {
      const activeCats = categories.filter(
        (c) => c.active !== false && c.status !== "Draft" && c.status !== "Archived"
      );
      if (activeCats.length > 0) return activeCats;
    }
    // 3. No fallback categories: hide section if live API returns empty
    return [];
  }, [shopCategories, categories]);

  if (!loading && displayCategories.length === 0) return null;

  return (
    <section id="categories" className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 pt-4 sm:pt-6 pb-6 sm:pb-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          {headerConfig?.campaign ? (
            <span className="text-xs font-bold tracking-wider text-[#123B3A] uppercase">
              {headerConfig.campaign}
            </span>
          ) : null}
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171B1B] mt-1">
            {headerConfig?.title || "Shop by Category"}
          </h2>
          {headerConfig?.subtitle ? (
            <p className="text-xs sm:text-sm text-[#707776] mt-0.5 max-w-xl">
              {headerConfig.subtitle}
            </p>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          {/* Horizontal scroll navigation controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scroll(-1)}
              disabled={!canScrollLeft}
              className="w-9 h-9 rounded-full bg-white hover:bg-[#DDE9E4] text-[#123B3A] border border-[#DDE9E4] grid place-items-center transition-colors cursor-pointer shadow-xs disabled:opacity-35 disabled:cursor-not-allowed"
              aria-label="Scroll categories left"
              title="Previous categories"
            >
              <FiChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              disabled={!canScrollRight}
              className="w-9 h-9 rounded-full bg-white hover:bg-[#DDE9E4] text-[#123B3A] border border-[#DDE9E4] grid place-items-center transition-colors cursor-pointer shadow-xs disabled:opacity-35 disabled:cursor-not-allowed"
              aria-label="Scroll categories right"
              title="Next categories"
            >
              <FiChevronRight size={18} />
            </button>
          </div>

          <a
            href={headerConfig?.linkUrl || "/products#categories"}
            onClick={(e) => {
              const dest = headerConfig?.linkUrl;
              if (!dest || dest === "#collection" || dest === "#categories" || dest === "/products#categories" || dest === "/categories" || dest === "/categorys") {
                e.preventDefault();
                if (onExploreFullRoster) {
                  onExploreFullRoster();
                } else if (typeof window !== "undefined") {
                  window.location.href = "/products";
                }
              }
            }}
            className="text-sm font-semibold text-[#123B3A] hover:text-[#0D2D2C] transition-colors cursor-pointer ml-1"
          >
            {headerConfig?.ctaText
              ? headerConfig.ctaText.includes("→")
                ? headerConfig.ctaText
                : `${headerConfig.ctaText} →`
              : "Explore full roster →"}
          </a>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pb-3">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="min-w-[140px] sm:min-w-[170px] lg:min-w-[190px] shrink-0 flex flex-col items-center p-3 animate-pulse"
            >
              <div className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-full bg-gray-100 mb-3" />
              <div className="w-24 h-4 bg-gray-200 rounded mb-2" />
              <div className="w-16 h-3 bg-gray-100 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          className="flex items-stretch gap-4 sm:gap-6 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pb-3 pt-1 scroll-smooth snap-x snap-mandatory"
        >
          {displayCategories.map((cat) => (
            <div
              key={cat.id || cat.name}
              onClick={() => {
                if (cat.linkUrl && (cat.linkUrl.startsWith("/products") || cat.linkUrl.startsWith("/"))) {
                  window.location.href = cat.linkUrl;
                } else if (onSelectCategory) {
                  onSelectCategory({ category: cat.name });
                }
              }}
              tabIndex={0}
              role="button"
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  if (cat.linkUrl && (cat.linkUrl.startsWith("/products") || cat.linkUrl.startsWith("/"))) {
                    window.location.href = cat.linkUrl;
                  } else if (onSelectCategory) {
                    onSelectCategory({ category: cat.name });
                  }
                }
              }}
              className="min-w-[140px] sm:min-w-[170px] lg:min-w-[190px] max-w-[210px] shrink-0 snap-start flex flex-col items-center text-center cursor-pointer group p-3.5 rounded-2xl hover:bg-white/80 transition-all border border-transparent hover:border-[#DDE9E4] hover:shadow-xs"
            >
              <div className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-full overflow-hidden mb-3 border border-[#DDE9E4] shadow-xs group-hover:border-[#123B3A] transition-colors relative bg-[#F7F6F2] flex-shrink-0 aspect-square flex items-center justify-center">
                {cat.imageUrl || cat.img || cat.image ? (
                  <img
                    src={getImageUrl(cat.imageUrl || cat.img || cat.image)}
                    alt={cat.name}
                    className="w-full h-full object-cover rounded-full transition-transform duration-300"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      const fallback = e.currentTarget.nextElementSibling;
                      if (fallback) fallback.style.display = "flex";
                    }}
                  />
                ) : null}

                {/* Display placeholder with FiLayers icon & category name when image is missing or fails to load */}
                <div
                  className={`w-full h-full flex flex-col items-center justify-center text-[#123B3A]/40 bg-gradient-to-br from-[#F1F5F4] to-[#E2EBE8] ${
                    cat.imageUrl || cat.img || cat.image ? "hidden" : "flex"
                  }`}
                >
                  <FiLayers className="text-2xl sm:text-3xl mb-1 text-[#123B3A]/50" />
                  <span className="text-[10px] font-bold tracking-wider uppercase text-[#123B3A]/60 px-2 text-center line-clamp-1">
                    {cat.name}
                  </span>
                </div>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[#171B1B] leading-snug group-hover:text-[#123B3A] transition-colors line-clamp-2">
                {cat.name}
              </h3>
              {(cat.description || cat.sub) && (
                <p className="text-xs text-[#707776] mt-0.5 line-clamp-1">{cat.description || cat.sub}</p>
              )}
              <span className="text-[10px] sm:text-[11px] font-semibold text-[#123B3A] bg-[#123B3A]/10 px-2.5 py-0.5 rounded-full mt-2 inline-block">
                {cat.countBadge ||
                  (cat.count !== undefined && cat.count !== null
                    ? cat.count
                    : cat.productCount !== undefined && cat.productCount !== null
                    ? `${cat.productCount} Pieces`
                    : "Available")}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
