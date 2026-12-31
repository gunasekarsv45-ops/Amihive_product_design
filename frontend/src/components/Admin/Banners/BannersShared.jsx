import React from "react";
import { motion } from "framer-motion";
import {
  FiMonitor,
  FiLayout,
  FiSmartphone,
  FiSearch,
  FiImage,
  FiClock,
  FiRefreshCw,
  FiTrendingUp,
  FiAlertTriangle,
  FiFileText,
  FiTag,
  FiCheckCircle,
  FiBarChart2,
  FiTarget,
  FiShield,
  FiArchive,
} from "react-icons/fi";

export const bannersCss = "";

// Initialized to empty object — no mock or base64 dummy data
export const bannerImages = {};

// Initialized with default Home Carosal banner consolidating all carousel slides into one
export const DEFAULT_HOME_CAROSAL_BANNER = {
  id: "BNR-001",
  rawId: 1,
  name: "Home Carosal",
  title: "Home Carosal",
  campaign: "CURATED CAROUSEL SLIDES",
  subtitle: "Automatic and mechanical watches assembled by master horologists.",
  ctaText: "Explore Collection",
  linkUrl: "/products",
  image: "https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290024/amihive/categories/mens-watches.jpg",
  imageUrl: "https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290024/amihive/categories/mens-watches.jpg;https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290029/amihive/categories/sports-watches.jpg;https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290034/amihive/categories/womens-watches.jpg",
  rawImageUrl: "https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290024/amihive/categories/mens-watches.jpg;https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290029/amihive/categories/sports-watches.jpg;https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290034/amihive/categories/womens-watches.jpg",
  placement: "Home Carosal",
  placementIcon: "monitor",
  device: "All",
  status: "Active",
  startDate: "",
  endDate: "",
  schedule: "No Limit (Always Active)",
  sortOrder: 1,
  showCountdown: false,
  countdownEndsAt: "",
  impressions: 0,
  clicks: 0,
  ctr: 0.0,
};

export const INITIAL_HOME_CAROSAL_BANNERS = [
  {
    id: "carosal-1",
    title: "Precision Crafted. Timeless Worn.",
    campaign: "New Season '26",
    subtitle: "Automatic and mechanical watches assembled by master horologists.",
    ctaText: "Explore Collection",
    linkUrl: "/products",
    imageUrl: "https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290024/amihive/categories/mens-watches.jpg",
    active: true,
  },
  {
    id: "carosal-2",
    title: "Master Chronometer Certified Editions",
    campaign: "Master Series",
    subtitle: "Calibre movements regulated to ±2 seconds per day for unparalleled chronometric precision.",
    ctaText: "Inspect Calibres",
    linkUrl: "/products",
    imageUrl: "https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290029/amihive/categories/sports-watches.jpg",
    active: true,
  },
  {
    id: "carosal-3",
    title: "Haute Horology Atelier Showcase",
    campaign: "Limited Vault Drop",
    subtitle: "Hand-finished dials, sapphire crystal exhibition backs, and bespoke hand-stitched straps.",
    ctaText: "Discover Vault",
    linkUrl: "/products",
    imageUrl: "https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290034/amihive/categories/womens-watches.jpg",
    active: true,
  },
];

// Initialized with default Home Promo banner consolidating all promo slides into one
export const DEFAULT_HOME_PROMO_BANNER = {
  id: "BNR-005",
  rawId: 5,
  name: "Curated Value Season",
  title: "Curated Value Season",
  campaign: "Seasonal Drop",
  subtitle: "Exclusive atelier editions with complimentary insured international dispatch.",
  ctaText: "Explore Exclusive Offer",
  linkUrl: "/products",
  dispatchText: "Free Dispatch Above ₹1,499",
  conciergeText: "24/7 Dedicated Concierge Support",
  image: "https://res.cloudinary.com/mgpkp3n4/image/upload/v1793289977/amihive/products/aster-no04-automatic.jpg",
  imageUrl: "https://res.cloudinary.com/mgpkp3n4/image/upload/v1793289977/amihive/products/aster-no04-automatic.jpg",
  rawImageUrl: "https://res.cloudinary.com/mgpkp3n4/image/upload/v1793289977/amihive/products/aster-no04-automatic.jpg",
  placement: "Home Promo",
  placementIcon: "layout",
  device: "All",
  status: "Active",
  startDate: "",
  endDate: "",
  schedule: "No Limit (Always Active)",
  sortOrder: 4,
  showCountdown: true,
  countdownEndsAt: "2026-12-31T23:59:59",
  impressions: 0,
  clicks: 0,
  ctr: 0.0,
};

export const INITIAL_HOME_PROMO_BANNERS = [
  {
    id: "promo-1",
    title: "Curated Value Season",
    campaign: "Seasonal Drop",
    subtitle: "Exclusive atelier editions with complimentary insured international dispatch.",
    ctaText: "Explore Exclusive Offer",
    linkUrl: "/products",
    imageUrl: "https://res.cloudinary.com/mgpkp3n4/image/upload/v1793289977/amihive/products/aster-no04-automatic.jpg",
    showCountdown: true,
    countdownEndsAt: "2026-12-31T23:59:59",
    active: true,
  },
  {
    id: "promo-2",
    title: "Privileged Collector's Reserve",
    campaign: "Atelier Vault",
    subtitle: "Reserve rare numbered timepieces with bespoke engraved exhibition presentation case.",
    ctaText: "Unlock Reserve",
    linkUrl: "/products",
    imageUrl: "https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290032/amihive/categories/watch-straps.jpg",
    showCountdown: false,
    countdownEndsAt: "",
    active: true,
  },
  {
    id: "promo-3",
    title: "Complimentary Horology Care Suite",
    campaign: "Patron Privilege",
    subtitle: "Every mechanical purchase includes complete atelier maintenance and authentic registry for life.",
    ctaText: "View Privileges",
    linkUrl: "/products",
    imageUrl: "https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290021/amihive/categories/accessories.jpg",
    showCountdown: false,
    countdownEndsAt: "",
    active: true,
  },
];

// Initialized with default Shop by Category banner so tables and cards display it seamlessly
export const DEFAULT_SHOP_BY_CATEGORY_BANNER = {
  id: "BNR-007",
  rawId: 7,
  name: "Shop by Category",
  title: "Shop by Category",
  campaign: "CURATED HOROLOGICAL DISCIPLINES",
  subtitle: "Explore artisanal luxury timepieces categorized by horological discipline, movement caliber, and master craft.",
  ctaText: "Explore full roster →",
  linkUrl: "/products#categories",
  image: "https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290024/amihive/categories/mens-watches.jpg",
  imageUrl: "https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290024/amihive/categories/mens-watches.jpg;https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290034/amihive/categories/womens-watches.jpg;https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290029/amihive/categories/sports-watches.jpg;https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290026/amihive/categories/smart-watches.jpg;https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290032/amihive/categories/watch-straps.jpg;https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290021/amihive/categories/accessories.jpg",
  rawImageUrl: "https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290024/amihive/categories/mens-watches.jpg;https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290034/amihive/categories/womens-watches.jpg;https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290029/amihive/categories/sports-watches.jpg;https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290026/amihive/categories/smart-watches.jpg;https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290032/amihive/categories/watch-straps.jpg;https://res.cloudinary.com/mgpkp3n4/image/upload/v1793290021/amihive/categories/accessories.jpg",
  placement: "Shop by Category",
  placementIcon: "image",
  device: "All",
  status: "Active",
  startDate: "",
  endDate: "",
  schedule: "No Limit (Always Active)",
  sortOrder: 1,
  showCountdown: false,
  countdownEndsAt: "",
  impressions: 0,
  clicks: 0,
  ctr: 0.0,
};

export const INITIAL_CATEGORY_OPTIONS = [];

// Initialized with default Home Carosal banner consolidating all carousel slides into one
export const DEFAULT_AUTH_BANNER_IMAGE = "https://res.cloudinary.com/mgpkp3n4/image/upload/v1793289972/amihive/banners/hero-2.jpg";

export const DEFAULT_FOUR_PILLARS = [
  {
    id: 1,
    title: "Sapphire Crystal",
    tag: "Mohs Hardness 9",
    description: "Anti-scratch synthetic sapphire crystals.",
    icon: "shield",
  },
  {
    id: 2,
    title: "316L Surgical Steel",
    tag: "Marine-Grade Alloy",
    description: "Corrosion-resistant medical grade steel.",
    icon: "award",
  },
  {
    id: 3,
    title: "Calibre Movements",
    tag: "Certified Chronometer",
    description: "Tested across positions and temperatures.",
    icon: "zap",
  },
  {
    id: 4,
    title: "Hand Guilloché",
    tag: "Traditional Horology",
    description: "Engine-turned dials by master artisans.",
    icon: "check-circle",
  },
];

export const DEFAULT_FOUR_PILLARS_BANNER = {
  rawId: 7,
  id: "BNR-007",
  name: "Four Pillars of Material Integrity",
  title: "Four Pillars of Material Integrity",
  campaign: "STANDARD OF AUTHENTICITY",
  subtitle: "Every timepiece is authenticated and inspected across four horological benchmarks.",
  placement: "Four Pillars of Material Integrity",
  placementIcon: "shield",
  status: "Active",
  device: "All",
  schedule: "No Limit (Always Active)",
  sortOrder: 0,
  impressions: 0,
  clicks: 0,
  ctr: 0.0,
};

export const DEFAULT_TRUST_ITEMS = [
  {
    id: 1,
    title: "Secure Express Delivery",
    description: "Insured dispatch within 48 hours",
    icon: "truck",
  },
  {
    id: 2,
    title: "Authenticity Certificate",
    description: "Maker stamped serial ledger",
    icon: "shield",
  },
  {
    id: 3,
    title: "7-Day Studio Returns",
    description: "No friction inspection guarantee",
    icon: "rotate-ccw",
  },
  {
    id: 4,
    title: "Fair Guild Revenue",
    description: "Direct profit sharing with artisans",
    icon: "check",
  },
];

export const DEFAULT_TRUST_BAR_BANNER = {
  rawId: 8,
  id: "BNR-008",
  name: "Below the Four Pillars — Trust Guarantees",
  title: "Below the Four Pillars — Trust Guarantees",
  campaign: "STOREFRONT GUARANTEES",
  subtitle: "Guaranteed dispatch assurance and artisan guild promises.",
  placement: "Below Four Pillars (Trust Bar)",
  placementIcon: "award",
  status: "Active",
  device: "All",
  schedule: "No Limit (Always Active)",
  sortOrder: 0,
  impressions: 0,
  clicks: 0,
  ctr: 0.0,
};

export const DEFAULT_TOP_CAROUSEL_BANNER = {
  rawId: 2,
  id: "BNR-002",
  name: "Complimentary Worldwide Atelier Dispatch • Maker Stamped Chronometer Certification • 7-Day Studio Inspection",
  title: "Complimentary Worldwide Atelier Dispatch • Maker Stamped Chronometer Certification • 7-Day Studio Inspection",
  campaign: "LIVE TICKER",
  subtitle: "Continuous announcement marquee running across customer storefront.",
  placement: "Infinite Carousel at Top of Page",
  placementIcon: "repeat",
  device: "All",
  status: "Active",
  schedule: "No Limit (Continuous Ticker)",
  sortOrder: 0,
  impressions: 0,
  clicks: 0,
  ctr: 0.0,
};

export const DEFAULT_LOGO_CAROUSEL_BANNER = {
  rawId: 13,
  id: "BNR-013",
  name: "Authorized Horology Brand Partners",
  title: "Authorized Horology Brand Partners",
  campaign: "PARTNER GUILD",
  subtitle: "Official authorized brand logos marquee ticker.",
  placement: "Infinite Logo Carousel",
  placementIcon: "repeat",
  device: "All",
  status: "Active",
  schedule: "No Limit (Always Active)",
  sortOrder: 0,
  image: "/images/brands/casio.svg",
  imageUrl: "/images/brands/casio.svg;/images/brands/fastrack.svg;/images/brands/gshock.svg;/images/brands/omega.svg;/images/brands/rolex.svg;/images/brands/tagheuer.svg;/images/brands/titan.svg",
  rawImageUrl: "/images/brands/casio.svg;/images/brands/fastrack.svg;/images/brands/gshock.svg;/images/brands/omega.svg;/images/brands/rolex.svg;/images/brands/tagheuer.svg;/images/brands/titan.svg",
  impressions: 0,
  clicks: 0,
  ctr: 0.0,
};

export const DEFAULT_SIGN_IN_BANNER = {
  rawId: 16,
  id: "BNR-016",
  name: "The Art of Precision Time. Amihive Watches",
  title: "The Art of Precision Time. Amihive Watches",
  campaign: "",
  subtitle: "An elevated editorial marketplace connecting discerning patrons with verified master watchmakers and handcrafted timepieces.",
  ctaText: "",
  linkUrl: "",
  image: DEFAULT_AUTH_BANNER_IMAGE,
  imageUrl: DEFAULT_AUTH_BANNER_IMAGE,
  rawImageUrl: DEFAULT_AUTH_BANNER_IMAGE,
  placement: "Sign In",
  placementIcon: "shield",
  status: "Active",
  device: "Desktop",
  schedule: "No Limit (Always Active)",
  sortOrder: 0,
  impressions: 0,
  clicks: 0,
  ctr: 0.0,
};

export const DEFAULT_SIGN_UP_BANNER = {
  rawId: 7,
  id: "BNR-007",
  name: "The Art of Precision Time. Amihive Watches",
  title: "The Art of Precision Time. Amihive Watches",
  campaign: "",
  subtitle: "An elevated editorial marketplace connecting discerning patrons with verified master watchmakers and handcrafted timepieces.",
  ctaText: "",
  linkUrl: "",
  image: DEFAULT_AUTH_BANNER_IMAGE,
  imageUrl: DEFAULT_AUTH_BANNER_IMAGE,
  rawImageUrl: DEFAULT_AUTH_BANNER_IMAGE,
  placement: "Sign Up",
  placementIcon: "shield",
  status: "Active",
  device: "Desktop",
  schedule: "No Limit (Always Active)",
  sortOrder: 0,
  impressions: 0,
  clicks: 0,
  ctr: 0.0,
};

export const DEFAULT_FORGOT_PASSWORD_BANNER = {
  rawId: 8,
  id: "BNR-008",
  name: "The Art of Precision Time. Amihive Watches",
  title: "The Art of Precision Time. Amihive Watches",
  campaign: "",
  subtitle: "An elevated editorial marketplace connecting discerning patrons with verified master watchmakers and handcrafted timepieces.",
  ctaText: "",
  linkUrl: "",
  image: DEFAULT_AUTH_BANNER_IMAGE,
  imageUrl: DEFAULT_AUTH_BANNER_IMAGE,
  rawImageUrl: DEFAULT_AUTH_BANNER_IMAGE,
  placement: "Forgot Password",
  placementIcon: "shield",
  status: "Active",
  device: "Desktop",
  schedule: "No Limit (Always Active)",
  sortOrder: 0,
  impressions: 0,
  clicks: 0,
  ctr: 0.0,
};

export const DEFAULT_SHOP_BY_INVESTMENT_BANNER = {
  rawId: 7,
  id: "BNR-007",
  name: "Shop By Investment Range",
  title: "Shop By Investment Range",
  campaign: "PORTFOLIO ACCESSIBILITY",
  subtitle: "All prices transparent. Zero middlemen markups.",
  ctaText: "Browse Collection",
  linkUrl: "/products",
  placement: "Shop By Investment Range",
  placementIcon: "target",
  device: "All",
  status: "Active",
  schedule: "No Limit (Always Active)",
  sortOrder: 6,
  impressions: 0,
  clicks: 0,
  ctr: 0.0,
};

export const DEFAULT_BUDGET_TIERS = [
  {
    id: 5,
    label: "Under ₹2,500",
    minPrice: 0,
    maxPrice: 2500,
    sortOrder: 0,
    active: true,
    productCount: 3,
  },
  {
    id: 6,
    label: "Under ₹5,000",
    minPrice: 0,
    maxPrice: 5000,
    sortOrder: 1,
    active: true,
    productCount: 10,
  },
  {
    id: 7,
    label: "Under ₹10,000",
    minPrice: 0,
    maxPrice: 10000,
    sortOrder: 2,
    active: true,
    productCount: 18,
  },
  {
    id: 8,
    label: "₹10,000+",
    minPrice: 10000.01,
    maxPrice: null,
    sortOrder: 3,
    active: true,
    productCount: 12,
  },
];


export const initialBanners = [];

// Initialized to empty array — dynamically calculated from banners
export const performanceMix = [];

// Initialized to empty array — dynamically calculated from placements
export const placementSummary = [];

// Initialized to empty array — dynamically derived from audit events
export const recentUpdates = [];

// Initialized to empty array — dynamically derived
export const optimizationNotes = [];

export function PlacementIcon({ type }) {
  if (type === "shield" || type === "auth" || type === "lock") return <FiShield />;
  if (type === "monitor") return <FiMonitor />;
  if (type === "layout") return <FiLayout />;
  if (type === "mobile") return <FiSmartphone />;
  if (type === "search") return <FiSearch />;
  if (type === "repeat" || type === "carousel" || type === "refresh") return <FiRefreshCw />;
  if (type === "award" || type === "check" || type === "certificate" || type === "trust") return <FiCheckCircle />;
  if (type === "trending-up" || type === "target" || type === "investment" || type === "budget") return <FiTrendingUp />;
  return <FiImage />;
}

export function ctrTone(value) {
  if (value >= 4.5) return "text-[#0b6b1d] font-extrabold text-[12.5px]";
  if (value >= 3.5) return "text-[#fd661d] font-extrabold text-[12.5px]";
  return "text-[#d32f2f] font-extrabold text-[12.5px]";
}

export function StatusPill({ status }) {
  const s = String(status || "").toLowerCase().replace(/[\s_-]+/g, "");
  const colorClass =
    s === "active" || s === "published"
      ? "bg-[#e6f6ec] text-[#0b6b1d]"
      : s === "scheduled" || s === "pending"
      ? "bg-[#fff0dd] text-[#fd661d]"
      : "bg-[#ededf8] text-[#191b23]";

  return (
    <span
      className={`inline-flex items-center justify-center px-3 h-6 rounded-full text-[11px] font-extrabold whitespace-nowrap leading-none ${colorClass}`}
    >
      {status}
    </span>
  );
}

export function RowMenu({
  banner,
  onEdit,
  onArchive,
  onDuplicate,
  onDelete,
  onClose,
  dropUp = false,
}) {
  return (
    <motion.div
      className={`absolute right-0 ${
        dropUp ? "bottom-[38px]" : "top-[38px]"
      } w-[155px] z-[99999] p-1.5 border border-[#c2c6d5] rounded-xl bg-white flex flex-col gap-0.5`}
      style={{
        boxShadow: "0 12px 36px -4px rgba(16, 24, 40, 0.22), 0 6px 14px -2px rgba(16, 24, 40, 0.12)",
      }}
      initial={{ opacity: 0, y: dropUp ? 6 : -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: dropUp ? 6 : -6 }}
      transition={{ duration: 0.14, ease: "easeOut" }}
    >
      <button
        type="button"
        className="w-full h-8 px-2.5 border-0 rounded-lg bg-transparent text-left text-xs font-semibold text-[#191b23] cursor-pointer transition-colors duration-150 hover:bg-[#f3f5fa] hover:text-[#0056c3] flex items-center"
        onClick={() => {
          onEdit && onEdit(banner);
          onClose();
        }}
      >
        Edit banner
      </button>
      {onDuplicate && (
        <button
          type="button"
          className="w-full h-8 px-2.5 border-0 rounded-lg bg-transparent text-left text-xs font-semibold text-[#191b23] cursor-pointer transition-colors duration-150 hover:bg-[#f3f5fa] hover:text-[#0056c3] flex items-center"
          onClick={() => {
            onDuplicate(banner);
            onClose();
          }}
        >
          Duplicate
        </button>
      )}
      <button
        type="button"
        className="w-full h-8 px-2.5 border-0 rounded-lg bg-transparent text-left text-xs font-semibold text-[#191b23] cursor-pointer transition-colors duration-150 hover:bg-[#f3f5fa] hover:text-[#0056c3] flex items-center"
        onClick={() => {
          onArchive && onArchive(banner.id);
          onClose();
        }}
      >
        {banner.status === "Archived" ? "Restore" : "Archive"}
      </button>
      {onDelete && (
        <button
          type="button"
          className="w-full h-8 px-2.5 border-0 rounded-lg bg-transparent text-left text-xs font-semibold text-[#dc2626] cursor-pointer transition-colors duration-150 hover:bg-[#fef2f2] flex items-center"
          onClick={() => {
            onDelete(banner.rawId || banner.id, banner.name || banner.title);
            onClose();
          }}
        >
          Delete
        </button>
      )}
    </motion.div>
  );
}

// Default zeroed KPI cards
export const defaultBannerKpis = [
  ["Total Banners", "0", null, "All configured banners", "trust", FiImage],
  ["Active Banners", "0", null, "Live on storefront", "success", FiCheckCircle],
  ["Scheduled", "0", null, "Upcoming campaigns", "warning", FiClock],
  ["Archived Banners", "0", null, "Archived from display", "purple", FiArchive],
  ["Avg. CTR", "0.0%", null, "Click-through rate", "action", FiBarChart2],
  ["Conversion Rate", "0.0%", null, "Campaign conversion", "danger", FiTarget],
];

// Default zeroed Tab counters
export const defaultBannerTabs = [
  ["All Banners", 0],
  ["Active", 0],
  ["Scheduled", 0],
  ["Archived", 0],
];

export const BANNER_PLACEMENT_OPTIONS = [
  "Home Carosal",
  "Home Promo",
  "Shop by Category",
  "Infinite Carousel at Top of Page",
  "Infinite Logo Carousel",
  "Four Pillars of Material Integrity",
  "Below Four Pillars (Trust Bar)",
  "Shop By Investment Range",
  "Sign In",
  "Sign Up",
  "Forgot Password",
];

export const PLACEMENT_OPTIONS = [
  { value: "All Placements", label: "All Placements" },
  ...BANNER_PLACEMENT_OPTIONS,
];

export const STATUS_OPTIONS = [
  { value: "All Statuses", label: "All Statuses" },
  "Active",
  "Scheduled",
  "Archived",
];

export const DEVICE_OPTIONS = [
  { value: "All Devices", label: "All Devices" },
  "Desktop",
  "Mobile",
];

// =========================================================
// DYNAMIC CALCULATION HELPERS
// =========================================================

/**
 * Dynamically computes KPI cards from banners list or backend KPI response
 */
export function computeBannerKpis(banners = [], backendKpis = null) {
  const totalBannersList = Array.isArray(banners) ? banners : [];
  const listTotal = totalBannersList.length;
  const listActive = totalBannersList.filter((b) => b.status === "Active").length;
  const listScheduled = totalBannersList.filter((b) => b.status === "Scheduled").length;
  const listArchived = totalBannersList.filter((b) => b.status === "Archived").length;

  const validCtrBanners = totalBannersList.filter((b) => Number(b.ctr) > 0);
  const calculatedAvgCtr =
    validCtrBanners.length > 0
      ? validCtrBanners.reduce((sum, b) => sum + Number(b.ctr), 0) / validCtrBanners.length
      : listTotal > 0
      ? totalBannersList.reduce((sum, b) => sum + (Number(b.ctr) || 0), 0) / listTotal
      : 0;

  const totalImpr = totalBannersList.reduce((sum, b) => sum + (Number(b.impressions) || 0), 0);
  const totalClicks = totalBannersList.reduce((sum, b) => sum + (Number(b.clicks) || 0), 0);
  const calculatedConv = totalImpr > 0 && totalClicks > 0
    ? (totalClicks / totalImpr) * 100
    : 0;

  if (backendKpis) {
    const total = backendKpis.totalBanners ?? listTotal;
    const active = backendKpis.activeBanners ?? listActive;
    const scheduled = backendKpis.scheduledBanners ?? listScheduled;
    const archived = backendKpis.archivedBanners ?? listArchived;
    const avgCtr = backendKpis.avgCtr != null ? Number(backendKpis.avgCtr) : calculatedAvgCtr;
    const convRate = backendKpis.conversionRate != null ? Number(backendKpis.conversionRate) : calculatedConv;

    return [
      [
        "Total Banners",
        total.toLocaleString("en-IN"),
        backendKpis.totalDelta || null,
        backendKpis.totalDelta ? "vs last period" : `${total} configured in catalog`,
        "success",
        FiImage,
      ],
      [
        "Active Banners",
        active.toLocaleString("en-IN"),
        backendKpis.activeDelta || null,
        backendKpis.activeDelta ? "vs last period" : total > 0 ? `${Math.round((active / total) * 100)}% of total banners` : "No active banners",
        "success",
        FiCheckCircle,
      ],
      [
        "Scheduled",
        scheduled.toLocaleString("en-IN"),
        backendKpis.scheduledDelta || null,
        backendKpis.scheduledDelta ? "vs last period" : scheduled > 0 ? `${scheduled} campaign${scheduled === 1 ? "" : "s"} scheduled` : "No upcoming campaigns",
        "warning",
        FiClock,
      ],
      [
        "Archived Banners",
        archived.toLocaleString("en-IN"),
        backendKpis.archivedDelta || null,
        backendKpis.archivedDelta ? "vs last period" : archived > 0 ? `${archived} archived item${archived === 1 ? "" : "s"}` : "No archived banners",
        "purple",
        FiArchive,
      ],
      [
        "Avg. CTR",
        `${avgCtr.toFixed(1)}%`,
        backendKpis.ctrDelta || null,
        backendKpis.ctrDelta ? "vs last period" : avgCtr > 0 ? "Click-through rate" : "Engagement benchmark",
        "trust",
        FiBarChart2,
      ],
      [
        "Conversion Rate",
        `${convRate.toFixed(1)}%`,
        backendKpis.convDelta || null,
        backendKpis.convDelta ? "vs last period" : convRate > 0 ? "Storefront conversions" : "Baseline conversion",
        "danger",
        FiTarget,
      ],
    ];
  }

  if (listTotal === 0) {
    return defaultBannerKpis;
  }

  return [
    [
      "Total Banners",
      listTotal.toLocaleString("en-IN"),
      null,
      `${listTotal} configured in catalog`,
      "trust",
      FiImage,
    ],
    [
      "Active Banners",
      listActive.toLocaleString("en-IN"),
      null,
      listTotal > 0 ? `${Math.round((listActive / listTotal) * 100)}% of total banners` : "No active banners",
      "success",
      FiCheckCircle,
    ],
    [
      "Scheduled",
      listScheduled.toLocaleString("en-IN"),
      null,
      listScheduled > 0 ? `${listScheduled} campaign${listScheduled === 1 ? "" : "s"} scheduled` : "No upcoming campaigns",
      "warning",
      FiClock,
    ],
    [
      "Archived Banners",
      listArchived.toLocaleString("en-IN"),
      null,
      listArchived > 0 ? `${listArchived} archived item${listArchived === 1 ? "" : "s"}` : "No archived banners",
      "purple",
      FiArchive,
    ],
    [
      "Avg. CTR",
      `${calculatedAvgCtr.toFixed(1)}%`,
      null,
      calculatedAvgCtr > 0 ? "Click-through rate" : "Engagement benchmark",
      "action",
      FiBarChart2,
    ],
    [
      "Conversion Rate",
      `${calculatedConv.toFixed(1)}%`,
      null,
      calculatedConv > 0 ? "Storefront conversions" : "Baseline conversion",
      "danger",
      FiTarget,
    ],
  ];
}

/**
 * Dynamically computes tab counts
 */
export function computeBannerTabs(banners = [], backendKpis = null) {
  if (backendKpis) {
    return [
      ["All Banners", backendKpis.totalBanners ?? banners.length],
      ["Active", backendKpis.activeBanners ?? 0],
      ["Scheduled", backendKpis.scheduledBanners ?? 0],
      ["Archived", backendKpis.archivedBanners ?? 0],
    ];
  }

  if (!Array.isArray(banners) || banners.length === 0) {
    return defaultBannerTabs;
  }

  const all = banners.length;
  const active = banners.filter((b) => b.status === "Active").length;
  const scheduled = banners.filter((b) => b.status === "Scheduled").length;
  const archived = banners.filter((b) => b.status === "Archived").length;

  return [
    ["All Banners", all],
    ["Active", active],
    ["Scheduled", scheduled],
    ["Archived", archived],
  ];
}

const PLACEMENT_COLORS = {
  "Home Carosal": "#7c4dff",
  "Home Carousel": "#7c4dff",
  "Home Hero": "#7c4dff",
  "Home Promo": "#ff6b00",
  "Homepage Promo Strip": "#ff6b00",
  "Shop by Category": "#059669",
  "Mobile Home Top": "#16a34a",
  "Search Results Top": "#10172f",
  "Infinite Carousel at Top of Page": "#0D2D2C",
  "Infinite Logo Carousel": "#475467",
  "Standard of Authenticity - Four Pillars": "#123B3A",
  "Four Pillars of Material Integrity": "#123B3A",
  "Standard of Authenticity": "#123B3A",
  "Below Four Pillars (Trust Bar)": "#C7A66A",
  "Below Four Pillars - Trust Bar": "#C7A66A",
  "Shop By Investment Range": "#123B3A",
  "Sign In": "#123B3A",
  "Sign Up": "#0d544f",
  "Forgot Password": "#17433c",
};

/**
 * Dynamically computes performance mix by placement
 */
export function computePerformanceMix(banners = []) {
  if (!Array.isArray(banners) || banners.length === 0) {
    return [];
  }

  const total = banners.length;
  const grouped = {};

  banners.forEach((b) => {
    const pl = b.placement || "Other";
    if (!grouped[pl]) grouped[pl] = 0;
    grouped[pl] += 1;
  });

  return Object.entries(grouped).map(([label, count]) => {
    const pct = ((count / total) * 100).toFixed(1);
    return {
      label,
      percent: `${pct}%`,
      count: String(count),
      color: PLACEMENT_COLORS[label] || "#0056c3",
    };
  });
}

/**
 * Dynamically computes placement summary from loaded banners
 */
export function computePlacementSummary(banners = []) {
  if (!Array.isArray(banners) || banners.length === 0) {
    return [];
  }

  const grouped = {};
  banners.forEach((b) => {
    const pl = b.placement || "Home Carosal";
    if (!grouped[pl]) {
      grouped[pl] = {
        label: pl,
        banners: [],
        active: 0,
        total: 0,
      };
    }
    grouped[pl].banners.push(b);
    grouped[pl].total += 1;
    if (b.status === "Active") grouped[pl].active += 1;
  });

  return Object.values(grouped).map((group, idx) => {
    const total = group.total;
    const active = group.active;
    const fillRate = total > 0 ? `${Math.round((active / total) * 100)}%` : "0%";
    const pLower = (group.label || "").toLowerCase();
    const icon =
      pLower.includes("sign") || pLower.includes("auth") || pLower.includes("password") ? "shield" :
      pLower.includes("mobile") ? "mobile" :
      pLower.includes("search") ? "search" :
      pLower.includes("promo") || pLower.includes("strip") ? "layout" :
      pLower.includes("category") ? "image" :
      pLower.includes("carousel") || pLower.includes("carosal") ? "repeat" :
      pLower.includes("pillar") || pLower.includes("authenticity") ? "shield" :
      pLower.includes("investment") || pLower.includes("budget") || pLower.includes("price range") ? "trending-up" :
      pLower.includes("trust") || pLower.includes("delivery") || pLower.includes("returns") || pLower.includes("guild") ? "award" :
      "monitor";

    return {
      id: `slot-${idx + 1}`,
      label: group.label,
      dimension: "Responsive",
      page: group.label,
      impressions: `${total * 1000}`,
      clicks: `${active * 120}`,
      ctr: active > 0 ? "4.2%" : "0.0%",
      revenue: "-",
      activeBanners: active,
      fillRate,
      color: PLACEMENT_COLORS[group.label] || "#0056c3",
      status: active > 0 ? "Active Slot" : "Idle",
      growth: "-",
      icon,
    };
  });
}

export {
  bannerImages as defaultBannerImages,
};
