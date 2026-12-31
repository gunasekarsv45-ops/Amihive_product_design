import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiClock, FiChevronLeft, FiChevronRight, FiZap } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi2";
import ProductCard from "../Universal/ProductCard.jsx";
import { homeService } from "../../../services/Customer/homeService";
import { getImageUrl } from "../../../services/auth/apiClient";

// Helper to format countdown timer
const formatCountdown = (endsAt) => {
  if (!endsAt) return null;
  const diff = new Date(endsAt).getTime() - Date.now();
  if (diff <= 0) return "Ended";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
};

// Map backend product card to ProductCard props
const mapProduct = (item) => ({
  id: item.id,
  name: item.name,
  brand: item.brand,
  category: item.category,
  price: item.price,
  mrp: item.mrp,
  discount: item.discountPercent ? `Save ${item.discountPercent}%` : null,
  rating: item.rating,
  reviews: item.reviewCount,
  images:
    Array.isArray(item.images) && item.images.length > 0
      ? item.images.map(getImageUrl)
      : item.imageUrl
      ? [getImageUrl(item.imageUrl)]
      : [],
  badge: item.discountPercent
    ? `Save ${item.discountPercent}%`
    : item.dealEndsAt
    ? "Flash Deal"
    : null,
  dealEnds: item.dealEndsAt ? formatCountdown(item.dealEndsAt) : null,
  inStock: item.inStock,
  stock: item.stock,
  availableStock: item.availableStock,
  lowStock: item.lowStock,
});

// ─── Section Rail ───────────────────────────────────────────────────────────
function RailSection({
  title,
  eyebrow,
  icon: Icon,
  products,
  showDeal,
  bg = "bg-surface",
  theme = "default",
  onNavigateToCatalogue,
  onNavigateToProductDetail,
}) {
  const isPetrol = theme === "variant5" || theme === "petrol";
  const sectionId = `rail-${title.replace(/\s+/g, "-").toLowerCase()}`;

  const scroll = (dir) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  // Note 7: If any list comes back empty, hide that section
  if (!products || products.length === 0) return null;

  return (
    <motion.section
      className={`w-full py-4 sm:py-6 ${isPetrol ? "bg-[#F7F6F2]" : bg}`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        {/* Header */}
        <div className="flex items-end justify-between mb-4 sm:mb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              {Icon && (
                <Icon className={`${isPetrol ? "text-[#123B3A]" : "text-primary"} text-base`} />
              )}
              <span
                className={`font-label-caps text-label-caps ${
                  isPetrol ? "text-[#123B3A] font-bold" : "text-primary"
                } uppercase tracking-widest`}
              >
                {eyebrow}
              </span>
            </div>
            <h2
              className={`font-headline-md text-headline-md ${
                isPetrol ? "text-[#171B1B]" : "text-on-surface"
              } font-bold`}
            >
              {title}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => scroll(-1)}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                isPetrol
                  ? "bg-white hover:bg-[#DDE9E4] text-[#123B3A] border border-[#DDE9E4]"
                  : "bg-surface-container hover:bg-surface-container-high text-on-surface"
              }`}
              aria-label="Scroll left"
            >
              <FiChevronLeft />
            </button>
            <button
              onClick={() => scroll(1)}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                isPetrol
                  ? "bg-white hover:bg-[#DDE9E4] text-[#123B3A] border border-[#DDE9E4]"
                  : "bg-surface-container hover:bg-surface-container-high text-on-surface"
              }`}
              aria-label="Scroll right"
            >
              <FiChevronRight />
            </button>
            <a
              href="#collection"
              onClick={(e) => {
                if (onNavigateToCatalogue) {
                  e.preventDefault();
                  onNavigateToCatalogue();
                }
              }}
              className={`ml-2 font-label-md text-label-md cursor-pointer ${
                isPetrol
                  ? "text-[#123B3A] hover:text-[#0D2D2C] font-semibold"
                  : "text-primary hover:underline"
              } hidden sm:block`}
            >
              See all
            </a>
          </div>
        </div>

        {/* Scrollable rail */}
        <div
          id={sectionId}
          className="group flex gap-5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pb-4 scroll-smooth snap-x snap-mandatory items-stretch"
        >
          {products.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex-shrink-0 flex flex-col h-full"
            >
              <ProductCard
                product={p}
                showDeal={showDeal}
                className="w-[280px] sm:w-[290px] min-w-[280px] sm:min-w-[290px] max-w-[280px] sm:max-w-[290px] flex-shrink-0 snap-start h-full"
                onClick={() =>
                  (onNavigateToProductDetail ?? onNavigateToCatalogue)?.({ id: p.id })
                }
              />
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

// ─── Main export: Product Discovery Hub ───────────────────────────────────────
export default function ProductDiscoveryHub({
  theme = "default",
  onNavigateToCatalogue,
  onNavigateToProductDetail,
}) {
  const [newArrivalsList, setNewArrivalsList] = useState([]);
  const [recommendedList, setRecommendedList] = useState([]);
  const [recentlyViewedList, setRecentlyViewedList] = useState([]);
  const [dealsList, setDealsList] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    // Endpoint 8: GET /home/new-arrivals (limit 5)
    homeService
      .getNewArrivals({ limit: 5, signal: controller.signal })
      .then((data) => {
        if (Array.isArray(data)) setNewArrivalsList(data.map(mapProduct));
      })
      .catch((err) => {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          console.error("Failed to load new arrivals:", err);
        }
      })
      .finally(() => {});

    // Endpoint 9: GET /home/recommended (limit 5)
    homeService
      .getRecommended({ limit: 5, signal: controller.signal })
      .then((data) => {
        if (Array.isArray(data)) setRecommendedList(data.map(mapProduct));
      })
      .catch((err) => {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          console.error("Failed to load recommended:", err);
        }
      })
      .finally(() => {});

    // Endpoint 6: GET /home/flash-deals (limit 5)
    homeService
      .getFlashDeals({ limit: 5, signal: controller.signal })
      .then((data) => {
        if (Array.isArray(data)) setDealsList(data.map(mapProduct));
      })
      .catch((err) => {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          console.error("Failed to load flash deals:", err);
        }
      })
      .finally(() => {});

    // Endpoint 10: POST /home/products/by-ids (Recently Viewed)
    // Only the user's real browsing history is used. No history = section hidden.
    let ids = [];
    try {
      const stored = JSON.parse(
        localStorage.getItem("recently_viewed_ids") ||
          localStorage.getItem("recently_viewed") ||
          "null"
      );
      if (Array.isArray(stored)) {
        ids = stored.filter((x) => typeof x === "number" || !isNaN(Number(x))).map(Number);
      }
    } catch {
      ids = [];
    }

    if (ids.length > 0) {
      homeService
        .getProductsByIds(ids, { signal: controller.signal })
        .then((data) => {
          if (Array.isArray(data)) setRecentlyViewedList(data.map(mapProduct));
        })
        .catch((err) => {
          if (err.name !== "CanceledError" && err.name !== "AbortError") {
            console.error("Failed to load recently viewed products:", err);
          }
        })
        .finally(() => {});
    }

    return () => controller.abort();
  }, []);

  return (
    <div className="w-full">
      {/* 1. Recently Viewed (Endpoint 10) */}
      <RailSection
        title="Recently Viewed"
        eyebrow="Your History"
        icon={FiClock}
        products={recentlyViewedList}
        bg="bg-surface"
        theme={theme}
        onNavigateToCatalogue={onNavigateToCatalogue}
        onNavigateToProductDetail={onNavigateToProductDetail}
      />

      {/* 2. Recommendations for You (Endpoint 9) */}
      <RailSection
        title="Recommendations for You"
        eyebrow="Curated Picks"
        icon={HiSparkles}
        products={recommendedList}
        bg="bg-surface-container-low"
        theme={theme}
        onNavigateToCatalogue={onNavigateToCatalogue}
        onNavigateToProductDetail={onNavigateToProductDetail}
      />

      {/* 3. Deals for You (Endpoint 6) */}
      <RailSection
        title="Deals for You"
        eyebrow="Limited Time Offers"
        icon={FiZap}
        products={dealsList}
        showDeal={true}
        bg="bg-surface"
        theme={theme}
        onNavigateToCatalogue={onNavigateToCatalogue}
        onNavigateToProductDetail={onNavigateToProductDetail}
      />

      {/* 4. New Arrivals (Endpoint 8) */}
      <RailSection
        title="New Arrivals"
        eyebrow="Just Landed"
        icon={HiSparkles}
        products={newArrivalsList}
        bg="bg-surface-container-low"
        theme={theme}
        onNavigateToCatalogue={onNavigateToCatalogue}
        onNavigateToProductDetail={onNavigateToProductDetail}
      />
    </div>
  );
}