import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import HEROWITHSWEEPINGSTRAPRIBBON from "./HEROWITHSWEEPINGSTRAPRIBBON";
import WatchBrandsInfiniteCarousel from "./WatchBrandsInfiniteCarousel";
import HomeCategories from "./HomeCategories";
import HomeFlashDeals from "./HomeFlashDeals";
import VALUEDEALSECTIONDeepBlue from "./VALUEDEALSECTIONDeepBlue";
import HomePromoBanner from "./HomePromoBanner";
import HomeBestsellers from "./HomeBestsellers";
import WATCHMATERIALSTRIPTYCHConnected3 from "./WATCHMATERIALSTRIPTYCHConnected3";
import SHOPBYBUDGETHorizontalPill from "./SHOPBYBUDGETHorizontalPill";
import ProductDiscoveryHub from "./ProductDiscoveryHub";
import ContinuousReviewsCarousel from "./ContinuousReviewsCarousel";
import PRODUCTINTEGRITYTRIPTYCH from "./PRODUCTINTEGRITYTRIPTYCH";

// Stagger delay between each section appearing (ms)
const SECTION_STAGGER_MS = 120;

/**
 * SectionReveal — wraps a section and makes it invisible until its
 * `index` turn arrives. Once revealed it fades + slides up gently.
 */
function SectionReveal({ index, visibleCount, children }) {
  const isVisible = visibleCount > index;

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      // Keep space reserved so layout doesn't jump
      className="will-change-[opacity,transform]"
    >
      {/* Only mount children once we're close (within 2 ahead) to avoid
          heavy off-screen renders while still being snappy */}
      {visibleCount >= index - 1 ? children : null}
    </motion.div>
  );
}

export default function HomePageContent({
  // Navigation
  onNavigateToCatalogue,
  onNavigateToProductDetail,
  // Categories
  categories = [],
  categoriesLoading = false,
  // Flash deals
  flashDeals = [],
  flashDealsLoading = false,
  flashDropCountdown,
  // Bestsellers
  bestsellersList = [],
  bestsellersLoading = false,
  bestsellerTabs = [],
  activeTab = "all",
  setActiveTab,
  // Wishlist & Cart
  wishlist = {},
  onWishlistToggle,
  onAddToCart,
  formatCountdown,
}) {
  const TOTAL_SECTIONS = 12;
  const [visibleCount, setVisibleCount] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    // Kick off the first section immediately, then unlock each subsequent
    // section one at a time with a short stagger delay.
    let current = 0;

    const tick = () => {
      current += 1;
      setVisibleCount(current);
      if (current < TOTAL_SECTIONS) {
        timerRef.current = setTimeout(tick, SECTION_STAGGER_MS);
      }
    };

    // Start right away (no initial delay)
    timerRef.current = setTimeout(tick, 0);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <main
      id="main-content"
      className="w-full pt-14 sm:pt-16 pb-0"
      style={{ paddingTop: "var(--customer-header-height, 64px)" }}
    >
      {/* 1. Hero Banner Carousel */}
      <SectionReveal index={0} visibleCount={visibleCount}>
        <HEROWITHSWEEPINGSTRAPRIBBON onNavigateToCatalogue={onNavigateToCatalogue} />
      </SectionReveal>

      {/* 2. Watch Brand Partners Infinite Marquee */}
      <SectionReveal index={1} visibleCount={visibleCount}>
        <WatchBrandsInfiniteCarousel className="my-2 sm:my-3" theme="variant5" />
      </SectionReveal>

      {/* 3. Shop by Category */}
      <SectionReveal index={2} visibleCount={visibleCount}>
        <HomeCategories
          categories={categories}
          loading={categoriesLoading}
          onSelectCategory={onNavigateToCatalogue}
          onExploreFullRoster={onNavigateToCatalogue}
        />
      </SectionReveal>

      {/* 4. Today's Flash Deals */}
      <SectionReveal index={3} visibleCount={visibleCount}>
        <HomeFlashDeals
          flashDeals={flashDeals}
          loading={flashDealsLoading}
          flashDropCountdown={flashDropCountdown}
          wishlist={wishlist}
          onWishlistToggle={onWishlistToggle}
          onProductClick={onNavigateToProductDetail}
          onAddToCart={onAddToCart}
          formatCountdown={formatCountdown}
        />
      </SectionReveal>

      {/* 5. Curated Value Season */}
      <SectionReveal index={4} visibleCount={visibleCount}>
        <VALUEDEALSECTIONDeepBlue
          containerClassName="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12"
          className="mt-8 sm:mt-10"
          bgClass="bg-[#123B3A]"
          badgeClass="bg-[#34745F] text-white"
          checkColorClass="text-[#34745F]"
          btnClass="bg-[#C7A66A] hover:bg-[#B28E52] text-[#171B1B] font-bold"
          clockBoxClass="bg-black/40 border border-white/10"
          onNavigateToCatalogue={onNavigateToCatalogue}
        />
      </SectionReveal>

      {/* 6. Promotional Showcase Callout */}
      <SectionReveal index={5} visibleCount={visibleCount}>
        <HomePromoBanner onNavigateToCatalogue={onNavigateToCatalogue} />
      </SectionReveal>

      {/* 7. Bestsellers & Curated Collection */}
      <SectionReveal index={6} visibleCount={visibleCount}>
        <HomeBestsellers
          bestsellersList={bestsellersList}
          loading={bestsellersLoading}
          tabs={bestsellerTabs}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          wishlist={wishlist}
          onWishlistToggle={onWishlistToggle}
          onProductClick={onNavigateToProductDetail}
          onAddToCart={onAddToCart}
        />
      </SectionReveal>

      {/* 8. Horological Anatomy */}
      <SectionReveal index={7} visibleCount={visibleCount}>
        <WATCHMATERIALSTRIPTYCHConnected3
          containerClassName="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12"
          bgClass="bg-[#F7F6F2]"
          kickerClass="text-[#123B3A]"
          cardBgClass="bg-white border border-[#DDE9E4] shadow-xs"
          fieldTagClass="bg-white/95 text-[#123B3A] border border-[#DDE9E4]"
          borderClass="border-[#DDE9E4]"
        />
      </SectionReveal>

      {/* 9. Shop By Investment Range */}
      <SectionReveal index={8} visibleCount={visibleCount}>
        <SHOPBYBUDGETHorizontalPill
          containerClassName="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12"
          bgClass="bg-[#F7F6F2]"
          cardBgClass="bg-white border border-[#DDE9E4]"
          kickerClass="text-[#123B3A]"
          activeBtnClass="bg-[#123B3A] text-white shadow-md"
          inactiveBtnClass="bg-[#F7F6F2] hover:bg-[#DDE9E4] text-[#171B1B] border border-[#DDE9E4]/60"
          activeKickerClass="text-[#C7A66A]"
          inactiveKickerClass="text-[#707776] group-hover:text-[#123B3A]"
          ctaBtnClass="bg-[#34745F] hover:bg-[#2C604F] text-white font-bold"
          activeTierTextClass="text-[#123B3A]"
          activeSnapshotBgClass="bg-[#F7F6F2] border border-[#DDE9E4]"
          onNavigateToCatalogue={onNavigateToCatalogue}
        />
      </SectionReveal>

      {/* 10. Product Discovery Hub */}
      <SectionReveal index={9} visibleCount={visibleCount}>
        <div className="mt-4 sm:mt-6">
          <ProductDiscoveryHub
            theme="variant5"
            onNavigateToCatalogue={onNavigateToCatalogue}
            onNavigateToProductDetail={onNavigateToProductDetail}
          />
        </div>
      </SectionReveal>

      {/* 11. Continuous Infinite Reviews Carousel */}
      <SectionReveal index={10} visibleCount={visibleCount}>
        <ContinuousReviewsCarousel className="mt-8 sm:mt-10" theme="variant5" />
      </SectionReveal>

      {/* 12. Four Pillars of Material Integrity */}
      <SectionReveal index={11} visibleCount={visibleCount}>
        <PRODUCTINTEGRITYTRIPTYCH
          containerClassName="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12"
          className="mt-8 sm:mt-10 !pb-2"
          bgClass="bg-[#F7F6F2]"
          cardBgClass="bg-white border border-[#DDE9E4] shadow-xs"
          kickerClass="text-[#123B3A]"
          trustBarBgClass="bg-white border border-[#DDE9E4] shadow-xs"
          trustBarIconClass="text-[#123B3A]"
        />
      </SectionReveal>
    </main>
  );
}
