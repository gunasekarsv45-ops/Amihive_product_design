import React, { useRef, useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiX,
  FiSave,
  FiImage,
  FiPlus,
  FiTrash2,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiArrowRight,
  FiShield,
  FiCheck,
  FiSmartphone,
  FiSearch,
  FiTruck,
  FiRotateCcw,
  FiAward,
  FiZap,
  FiRefreshCw,
  FiCheckCircle,
  FiLayout,
  FiArrowUp,
  FiArrowDown,
  FiEdit2,
  FiAlertCircle,
} from "react-icons/fi";
import { HiSparkles } from "react-icons/hi2";
import MasterDropdown from "../Universal/MasterDropdown";
import MasterDatePicker from "../Universal/MasterDatePicker";
import { BANNER_PLACEMENT_OPTIONS, INITIAL_CATEGORY_OPTIONS, INITIAL_HOME_CAROSAL_BANNERS, DEFAULT_HOME_PROMO_BANNER, DEFAULT_FOUR_PILLARS, DEFAULT_TRUST_ITEMS, DEFAULT_AUTH_BANNER_IMAGE, DEFAULT_BUDGET_TIERS } from "./BannersShared";
import adminBannerService, { mapUiToBannerRequest, mapBannerResponseToUi, parseNumericId, getBudgetTiers, saveBudgetTiers } from "../../../services/Admin/adminBannerService";
import { uploadImage } from "../../../services/Admin/adminUploadService";
import { imgUrl } from "../../../services/auth/api";
import { useAdminBanners } from "../../../context/AdminBannersContext";
import homeService from "../../../services/Customer/homeService";
import homeContentService from "../../../services/Customer/homeContentService";
import { saveHomeContentSection } from "../../../services/Admin/adminHomeContentService";

const MAX_LOGOS = 20;
const MAX_IMAGE_URL_LENGTH = 10000;
const IMAGE_EXT_REGEX = /\.(png|jpe?g|webp|gif|svg|avif|bmp|jfif|ico|tiff?)$/i;

const isSupportedImage = (url = "") => {
  const clean = String(url).trim().split("#")[0].split("?")[0];
  return IMAGE_EXT_REGEX.test(clean) || clean.includes("/image/upload/");
};

export const PLACEMENT_DEFAULTS = {
  "Infinite Carousel at Top of Page": {
    name: "FREE DELIVERY ABOVE ₹1,499 • EASY 7-DAY RETURNS • VERIFIED AUTHENTIC CRAFT • ATELIER CERTIFIED • 48H EXPRESS DISPATCH",
    campaign: "Header Announcement",
    subtitle: "Storefront announcement ticker running continuously across customer pages.",
    ctaText: "Shop Now",
    linkUrl: "/products",
  },
  "Infinite Logo Carousel": {
    name: "Authorized Horology Brand Partners",
    campaign: "Brand Marquee",
    subtitle: "Curated roster of Swiss ateliers and independent master watchmakers.",
    ctaText: "Explore Brands",
    linkUrl: "/products",
  },
  "Four Pillars of Material Integrity": {
    name: "Four Pillars of Material Integrity",
    campaign: "STANDARD OF AUTHENTICITY",
    subtitle: "Every timepiece is authenticated and inspected across four horological benchmarks.",
    ctaText: "Our Standards",
    linkUrl: "/about",
  },
  "Below Four Pillars (Trust Bar)": {
    name: "Below the Four Pillars — Trust Guarantees",
    campaign: "STOREFRONT GUARANTEES",
    subtitle: "Guaranteed dispatch assurance and artisan guild promises.",
    ctaText: "",
    linkUrl: "",
  },
  "Home Carosal": {
    name: "Precision Crafted. Timeless Worn.",
    campaign: "New Season '26",
    subtitle: "Automatic and mechanical watches assembled by master horologists.",
    ctaText: "Explore Collection",
    linkUrl: "/products",
  },
  "Home Carousel": {
    name: "Precision Crafted. Timeless Worn.",
    campaign: "New Season '26",
    subtitle: "Automatic and mechanical watches assembled by master horologists.",
    ctaText: "Explore Collection",
    linkUrl: "/products",
  },
  "Home Hero": {
    name: "Precision Crafted. Timeless Worn.",
    campaign: "New Season '26",
    subtitle: "Automatic and mechanical watches assembled by master horologists.",
    ctaText: "Explore Collection",
    linkUrl: "/products",
  },
  "Home Promo": {
    name: "Curated Value Season",
    campaign: "Seasonal Drop",
    subtitle: "Exclusive atelier editions with complimentary insured international dispatch.",
    ctaText: "Explore Exclusive Offer",
    linkUrl: "/products",
  },
  "Shop by Category": {
    name: "Shop by Category",
    campaign: "CURATED HOROLOGICAL DISCIPLINES",
    subtitle: "Explore artisanal luxury timepieces categorized by horological discipline, movement caliber, and master craft.",
    ctaText: "Explore full roster →",
    linkUrl: "/products#categories",
  },
  "Shop By Investment Range": {
    name: "Shop By Investment Range",
    campaign: "PORTFOLIO ACCESSIBILITY",
    subtitle: "All prices transparent. Zero middlemen markups.",
    ctaText: "Browse Collection",
    linkUrl: "/products",
  },
  "Mobile Home Top": {
    name: "Mobile Announcement Header",
    campaign: "Mobile Exclusive",
    subtitle: "Curated timepieces optimized for mobile collectors.",
    ctaText: "View Collection",
    linkUrl: "",
  },
  "Search Results Top": {
    name: "Featured Result Collection",
    campaign: "Curated Search",
    subtitle: "Curated selection matching search terms.",
    ctaText: "Explore Results",
    linkUrl: "/products",
  },
  "Sign In": {
    name: "The Art of Precision Time. Amihive Watches",
    campaign: "Amihive Ateliers",
    subtitle: "An elevated editorial marketplace connecting discerning patrons with verified master watchmakers and handcrafted timepieces.",
    ctaText: "",
    linkUrl: "",
    image: DEFAULT_AUTH_BANNER_IMAGE,
  },
  "Sign Up": {
    name: "Begin Your Horological Journey",
    campaign: "Patron Privilege",
    subtitle: "Join an exclusive community of collectors, master horologists, and verified independent ateliers.",
    ctaText: "",
    linkUrl: "",
    image: DEFAULT_AUTH_BANNER_IMAGE,
  },
  "Forgot Password": {
    name: "Secure Vault Access Recovery",
    campaign: "Security Ledger",
    subtitle: "Encrypted account restoration protocol verified by atelier security keys.",
    ctaText: "",
    linkUrl: "",
    image: DEFAULT_AUTH_BANNER_IMAGE,
  },
};

export function resolvePlacementDefaults(placement) {
  if (PLACEMENT_DEFAULTS[placement]) return PLACEMENT_DEFAULTS[placement];
  const p = String(placement || "").toLowerCase();
  if (p.includes("top") && (p.includes("caros") || p.includes("carousel"))) {
    return PLACEMENT_DEFAULTS["Infinite Carousel at Top of Page"];
  }
  if (p.includes("logo")) {
    return PLACEMENT_DEFAULTS["Infinite Logo Carousel"];
  }
  if (p.includes("below") || p.includes("trust") || p.includes("express delivery")) {
    return PLACEMENT_DEFAULTS["Below Four Pillars (Trust Bar)"];
  }
  if (p.includes("pillar") || p.includes("authenticity")) {
    return PLACEMENT_DEFAULTS["Four Pillars of Material Integrity"];
  }
  if (p.includes("sign in")) return PLACEMENT_DEFAULTS["Sign In"];
  if (p.includes("sign up")) return PLACEMENT_DEFAULTS["Sign Up"];
  if (p.includes("forgot") || p.includes("password")) return PLACEMENT_DEFAULTS["Forgot Password"];
  if (p.includes("promo") || p.includes("strip")) return PLACEMENT_DEFAULTS["Home Promo"];
  if (p.includes("shop by category")) return PLACEMENT_DEFAULTS["Shop by Category"];
  if (p.includes("investment") || p.includes("budget") || p.includes("price range")) {
    return PLACEMENT_DEFAULTS["Shop By Investment Range"];
  }
  if (p.includes("mobile")) return PLACEMENT_DEFAULTS["Mobile Home Top"];
  if (p.includes("search")) return PLACEMENT_DEFAULTS["Search Results Top"];
  return PLACEMENT_DEFAULTS["Home Carosal"];
}

export function BannerModalInner({ initial, existingBanners = [], onClose, onSave, isPage = false }) {
  const fileRef = useRef(null);
  const multiFileRef = useRef(null);

  // Parse initial images into array (supports semicolon-separated string or array)
  // Keeps raw backend paths in state, avoiding saving domain-prefixed URLs back to DB
  const parseInitialImages = () => {
    if (Array.isArray(initial?.images) && initial.images.length > 0) {
      return initial.images.filter(Boolean);
    }
    const raw = typeof initial?.rawImageUrl === "string"
      ? initial.rawImageUrl
      : (typeof initial?.imageUrl === "string"
          ? initial.imageUrl
          : (typeof initial?.image === "string" ? initial.image : ""));
    if (raw) {
      const parts = raw.split(";").map((s) => s.trim()).filter(Boolean);
      if (parts.length > 0) return parts;
    }
    return [];
  };

  const [currentInitial, setCurrentInitial] = useState(initial);
  const [images, setImages] = useState(parseInitialImages);
  const [activeSlide, setActiveSlide] = useState(0);
  const [newUrlInput, setNewUrlInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingLogos, setUploadingLogos] = useState(false);
  const [noLimit, setNoLimit] = useState(
    initial ? (!initial.startDate && !initial.endDate) : true
  );

  const bannerContext = useAdminBanners();
  const contextBanners = (existingBanners && existingBanners.length > 0)
    ? existingBanners
    : (bannerContext?.banners || []);

  const initialPlacement = initial?.placement || "Home Carosal";
  const initialDefaults = resolvePlacementDefaults(initialPlacement);
  const isPromoInit = ["promo", "ribbon"].some((k) =>
    (initialPlacement || "").toLowerCase().includes(k)
  );

  const [form, setForm] = useState({
    name: initial?.name || initial?.title || "",
    subtitle: initial?.subtitle !== undefined && initial?.subtitle !== null && initial?.subtitle !== ""
      ? initial.subtitle
      : (initial ? initialDefaults.subtitle : ""),
    ctaText: initial?.ctaText !== undefined && initial?.ctaText !== null && initial?.ctaText !== ""
      ? initial.ctaText
      : (initial ? initialDefaults.ctaText : "Explore Collection"),
    linkUrl: initial?.linkUrl !== undefined && initial?.linkUrl !== null && initial?.linkUrl !== ""
      ? initial.linkUrl
      : (initial ? initialDefaults.linkUrl : "/products"),
    campaign: initial?.campaign !== undefined && initial?.campaign !== null && initial?.campaign !== ""
      ? initial.campaign
      : (initial ? initialDefaults.campaign : ""),
    dispatchText: initial?.dispatchText || "Complimentary Atelier Dispatch",
    conciergeText: initial?.conciergeText || "24/7 Dedicated Concierge Support",
    placement: initialPlacement,
    status: initial?.status && initial.status !== "Draft" ? initial.status : "Active",
    device: initial?.device || "All",
    scheduleStart: initial?.startDate || "",
    scheduleEnd: initial?.endDate || "",
    sortOrder: typeof initial?.sortOrder === "number" ? initial.sortOrder : 0,
    showCountdown: Boolean(initial?.showCountdown),
    countdownEndsAt: initial?.countdownEndsAt || "",
    imageUrl: initial?.rawImageUrl || initial?.imageUrl || initial?.image || "",
  });

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const isAuthPlacement = ["sign in", "sign up", "forgot password", "auth"].some((k) =>
    (form.placement || "").toLowerCase().includes(k)
  );

  const isPromoPlacement = ["promo", "ribbon"].some((k) =>
    (form.placement || "").toLowerCase().includes(k)
  );

  const isShopByCategoryPlacement = false;

  const isTopCarouselPlacement = [
    "top of the page",
    "top of page",
    "top carousel",
    "infinite carousel at top",
    "top announcement",
  ].some((k) => (form.placement || "").toLowerCase().includes(k));

  const isLogoCarouselPlacement = [
    "logo caros",
    "logo carous",
    "brand carous",
    "brand caros",
    "brands carousel",
  ].some((k) => (form.placement || "").toLowerCase().includes(k));

  const isTrustBarPlacement = [
    "below the four pillars",
    "below four pillars",
    "trust bar",
    "express delivery",
    "four pillars - trust",
  ].some((k) => (form.placement || "").toLowerCase().includes(k));

  const isIntegrityPlacement =
    !isTrustBarPlacement &&
    ["four pillars", "material integrity", "standard of authenticity"].some((k) =>
      (form.placement || "").toLowerCase().includes(k)
    );

  const isHomeCarosalPlacement =
    !["top", "logo"].some((k) => (form.placement || "").toLowerCase().includes(k)) &&
    !isShopByCategoryPlacement &&
    ["carosal", "carousel", "hero"].some((k) => (form.placement || "").toLowerCase().includes(k));

  const isMobilePlacement = ["mobile"].some((k) =>
    (form.placement || "").toLowerCase().includes(k)
  );

  const isSearchPlacement = ["search"].some((k) =>
    (form.placement || "").toLowerCase().includes(k)
  );

  const isInvestmentPlacement = [
    "investment",
    "budget",
    "price range",
    "tier",
  ].some((k) => (form.placement || "").toLowerCase().includes(k));

  const isHeroPlacement =
    !isAuthPlacement &&
    !isPromoPlacement &&
    !isShopByCategoryPlacement &&
    !isInvestmentPlacement &&
    !isMobilePlacement &&
    !isSearchPlacement &&
    !isTopCarouselPlacement &&
    !isLogoCarouselPlacement &&
    !isIntegrityPlacement &&
    !isTrustBarPlacement;

  // Detect if a banner already exists with the current non-empty title or unique placement
  const existingMatch = useMemo(() => {
    if (currentInitial || initial) return null; // already in edit mode
    const t = (form.name || form.title || "").trim().toLowerCase();
    const p = (form.placement || "").trim().toLowerCase();
    if (!t) return null; // Only match once user types a title

    // Check direct title match
    const match = contextBanners.find((b) => {
      const bTitle = (b.name || b.title || "").trim().toLowerCase();
      return bTitle && bTitle === t;
    });
    if (match) return match;

    // Check unique singleton placement match
    const isSingleton = [
      "infinite carousel at top of page",
      "infinite logo carousel",
      "four pillars of material integrity",
      "below four pillars (trust bar)",
    ].includes(p);

    if (isSingleton && p) {
      const placementMatch = contextBanners.find((b) => (b.placement || "").trim().toLowerCase() === p);
      if (placementMatch) return placementMatch;
    }

    return null;
  }, [currentInitial, initial, form.name, form.title, form.placement, contextBanners]);

  const switchToEdit = useCallback((existing) => {
    if (!existing) return;
    setCurrentInitial(existing);
    const pLower = (existing.placement || "").toLowerCase();
    const raw = typeof existing.rawImageUrl === "string"
      ? existing.rawImageUrl
      : (typeof existing.imageUrl === "string"
          ? existing.imageUrl
          : (typeof existing.image === "string" ? existing.image : ""));
    let parsedImgs = raw
      ? raw.split(";").map((s) => s.trim()).filter(Boolean)
      : [];
    setImages(parsedImgs);
    setNoLimit(!existing.startDate && !existing.endDate);
    setForm({
      name: existing.name || existing.title || "",
      subtitle: existing.subtitle || "",
      ctaText: existing.ctaText || "",
      linkUrl: existing.linkUrl || "",
      campaign: existing.campaign || "",
      dispatchText: existing.dispatchText || "Complimentary Atelier Dispatch",
      conciergeText: existing.conciergeText || "24/7 Dedicated Concierge Support",
      placement: existing.placement || "Home Carosal",
      status: existing.status || "Active",
      device: existing.device || "All",
      scheduleStart: existing.startDate || "",
      scheduleEnd: existing.endDate || "",
      sortOrder: typeof existing.sortOrder === "number" ? existing.sortOrder : 0,
      showCountdown: Boolean(existing.showCountdown),
      countdownEndsAt: existing.countdownEndsAt || "",
      imageUrl: raw,
    });

    // Hydrate carousel slides for Home Carosal
    if (pLower.includes("caros") || pLower.includes("hero")) {
      if (parsedImgs.length > 0) {
        setCarosalBanners(
          parsedImgs.map((url, idx) => ({
            id: `carosal-${existing.id || existing.rawId || "slide"}-${idx + 1}`,
            title: idx === 0 ? (existing.title || existing.name || "Curated Timepiece Edition") : `Slide ${idx + 1}`,
            campaign: idx === 0 ? (existing.campaign || "Curated Edition") : "Curated Edition",
            subtitle: idx === 0 ? (existing.subtitle || "") : "",
            ctaText: idx === 0 ? (existing.ctaText || "Explore Collection") : "Explore Collection",
            linkUrl: idx === 0 ? (existing.linkUrl || "/products") : "/products",
            imageUrl: url,
            active: true,
          }))
        );
      }
    }

    // Hydrate brand logos for Logo Carousel
    if (pLower.includes("logo") && parsedImgs.length > 0) {
      setLogoItems(parsedImgs.slice(0, MAX_LOGOS).map((u) => ({ url: u })));
    }

    // Sync ticker words for top marquee/carousel placements
    if (pLower.includes("top") || pLower.includes("marquee") || pLower.includes("ticker")) {
      const rawName = String(existing.name || existing.title || "");
      if (rawName && (rawName.includes("•") || rawName.includes("|"))) {
        const parsed = rawName.split(/•|\|/).map((s) => s.trim()).filter(Boolean);
        if (parsed.length > 0) setTickerWords(parsed);
      } else if (rawName.trim()) {
        setTickerWords([rawName.trim()]);
      }
    }

    setSubmitError("");
  }, []);

  const [loadingRecord, setLoadingRecord] = useState(false);

  useEffect(() => {
    if (initial) {
      const numericId = initial.rawId || parseNumericId(initial.id);
      if (numericId) {
        setLoadingRecord(true);
        adminBannerService
          .getBannerById(numericId)
          .then((dto) => {
            if (dto) {
              const mapped = mapBannerResponseToUi(dto);
              switchToEdit(mapped);
            } else {
              switchToEdit(initial);
            }
          })
          .catch((err) => {
            console.warn("[BannerModal] Could not fetch banner by ID, using initial:", err);
            switchToEdit(initial);
          })
          .finally(() => {
            setLoadingRecord(false);
          });
      } else {
        switchToEdit(initial);
      }
    }
  }, [initial, switchToEdit]);

  const parseTickerWordsFromBanner = (banner) => {
    const raw = String(banner?.name || banner?.title || "");
    if (raw) {
      if (raw.includes("•") || raw.includes("|")) {
        const parsed = raw.split(/•|\|/).map((s) => s.trim()).filter(Boolean);
        if (parsed.length > 0) return parsed;
      }
      return [raw.trim()];
    }
    return [];
  };

  const [tickerWords, setTickerWords] = useState(() => parseTickerWordsFromBanner(initial));
  const [newWordInput, setNewWordInput] = useState("");
  const [editingWordIndex, setEditingWordIndex] = useState(-1);
  const [editingWordText, setEditingWordText] = useState("");

  const getTickerIcon = (text = "") => {
    const t = String(text || "").toLowerCase();
    if (t.includes("deliver") || t.includes("ship")) return FiTruck;
    if (t.includes("return")) return FiRotateCcw;
    if (t.includes("craft") || t.includes("authentic") || t.includes("ledger")) return FiShield;
    if (t.includes("atelier") || t.includes("certified")) return FiAward;
    if (t.includes("dispatch") || t.includes("hour") || t.includes("48h") || t.includes("express")) return FiClock;
    return FiCheckCircle;
  };

  const handleAddWord = (word) => {
    const textToAdd = (typeof word === "string" ? word : newWordInput).trim();
    if (!textToAdd) return;
    const next = [...tickerWords, textToAdd];
    setTickerWords(next);
    update("name", next.join(" • "));
    setNewWordInput("");
  };

  const handleRemoveWord = (index) => {
    const next = tickerWords.filter((_, i) => i !== index);
    setTickerWords(next);
    update("name", next.join(" • "));
    if (editingWordIndex === index) {
      setEditingWordIndex(-1);
      setEditingWordText("");
    }
  };

  const handleMoveWord = (from, to) => {
    if (to < 0 || to >= tickerWords.length) return;
    const next = [...tickerWords];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setTickerWords(next);
    update("name", next.join(" • "));
  };

  const handleStartEditWord = (index) => {
    setEditingWordIndex(index);
    setEditingWordText(tickerWords[index] || "");
  };

  const handleSaveEditWord = (index) => {
    const trimmed = editingWordText.trim();
    if (trimmed) {
      const next = [...tickerWords];
      next[index] = trimmed;
      setTickerWords(next);
      update("name", next.join(" • "));
    }
    setEditingWordIndex(-1);
    setEditingWordText("");
  };

  const [logoItems, setLogoItems] = useState(() => {
    const existingImages = parseInitialImages();
    if (existingImages.length > 0) {
      return existingImages.slice(0, MAX_LOGOS).map((imgUrl) => ({ url: imgUrl }));
    }
    return [];
  });
  const [newLogoUrl, setNewLogoUrl] = useState("");

  const handleAddLogo = (logoToAdd) => {
    let url = "";
    if (typeof logoToAdd === "string") {
      url = logoToAdd.trim();
    } else if (logoToAdd && typeof logoToAdd === "object" && logoToAdd.url) {
      url = logoToAdd.url.trim();
    } else {
      url = newLogoUrl.trim();
    }
    if (!url) {
        alert("Please upload an image file or enter a valid logo URL.");
      return;
    }
    if (logoItems.length >= MAX_LOGOS) {
      alert(`Maximum ${MAX_LOGOS} logos are allowed in the Infinite Logo Carousel. Remove one to add another.`);
      return;
    }
    if (!isSupportedImage(url)) {
      alert("Please enter a valid image URL (png, jpg, jpeg, webp, gif, svg, avif).");
      return;
    }
    if (logoItems.some((l) => l.url === url)) {
      alert("This logo is already added.");
      return;
    }
    const nextLogos = [...logoItems, { url }];
    setLogoItems(nextLogos);
    const nextUrls = nextLogos.map((l) => l.url);
    syncImages(nextUrls);
    setNewLogoUrl("");
  };

  const handleRemoveLogo = (index) => {
    const nextLogos = logoItems.filter((_, i) => i !== index);
    setLogoItems(nextLogos);
    const nextUrls = nextLogos.map((l) => l.url);
    syncImages(nextUrls);
  };

  const handleMoveLogo = (from, to) => {
    if (to < 0 || to >= logoItems.length) return;
    const nextLogos = [...logoItems];
    const [moved] = nextLogos.splice(from, 1);
    nextLogos.splice(to, 0, moved);
    setLogoItems(nextLogos);
    const nextUrls = nextLogos.map((l) => l.url);
    syncImages(nextUrls);
  };

    // Upload logo image files to the backend (Cloudinary), max MAX_LOGOS
  const handleLogoFiles = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    const valid = files.filter(
      (f) => (f.type && f.type.startsWith("image/")) || IMAGE_EXT_REGEX.test(f.name)
    );
    if (valid.length === 0) {
      alert("Invalid format: please select image files (PNG, JPG, JPEG, WebP, GIF, SVG, AVIF).");
      return;
    }
    const slots = MAX_LOGOS - logoItems.length;
    if (slots <= 0) {
      alert(`Maximum ${MAX_LOGOS} logos are allowed. Remove one to add another.`);
      return;
    }
    if (valid.length > slots) {
      alert(`Only ${slots} more logo(s) can be added (max ${MAX_LOGOS}). Extra files were skipped.`);
    }

    setUploadingLogos(true);
    setSubmitError("");

    Promise.all(valid.slice(0, slots).map((f) => uploadImage(f, "brands")))
      .then((urls) => {
        const nextLogos = [...logoItems, ...urls.map((url) => ({ url }))];
        setLogoItems(nextLogos);
        syncImages(nextLogos.map((l) => l.url));
      })
      .catch((err) => {
        setSubmitError(err?.message || "Logo upload failed.");
      })
      .finally(() => {
        setUploadingLogos(false);
      });
  };

  const handlePlacementChange = (newPlacement) => {
    const defaults = resolvePlacementDefaults(newPlacement);
    setForm((prev) => ({
      ...prev,
      placement: newPlacement,
      name: defaults.name,
      campaign: defaults.campaign,
      subtitle: defaults.subtitle,
      ctaText: defaults.ctaText,
      linkUrl: defaults.linkUrl,
    }));
    const pLower = (newPlacement || "").toLowerCase();
    if (pLower.includes("top of") || pLower.includes("top carousel") || pLower.includes("infinite carousel at top")) {
      if (defaults.name) {
        setTickerWords(defaults.name.split(/•|\|/).map((s) => s.trim()).filter(Boolean));
      }
    } else if (pLower.includes("logo caros") || pLower.includes("logo carous") || pLower.includes("brand carous")) {
      setLogoItems([]);
      syncImages([]);
      update("name", defaults.name || "");
    } else if (pLower.includes("promo") || pLower.includes("ribbon")) {
      syncImages([DEFAULT_HOME_PROMO_BANNER.image]);
    } else if (pLower.includes("sign in") || pLower.includes("sign up") || pLower.includes("forgot") || pLower.includes("password") || pLower.includes("auth")) {
      const storageKey = pLower.includes("sign up")
        ? "amihive_auth_banner_signup"
        : pLower.includes("forgot")
        ? "amihive_auth_banner_forgot"
        : "amihive_auth_banner_signin";
      let authImg = DEFAULT_AUTH_BANNER_IMAGE;
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          const raw = parsed.imageUrl || parsed.image || "";
          if (raw && !raw.includes("brands/") && !raw.includes(".svg") && !raw.includes("fastrack") && !raw.includes("photo-1522335789203")) {
            authImg = raw;
          }
        }
      } catch {}
      syncImages([authImg]);
    }
  };

  // Helper to sync images array with form.imageUrl
  const syncImages = (newImagesList) => {
    setImages(newImagesList);
    const serialized = newImagesList.join(";");
    update("imageUrl", serialized);
    if (activeSlide >= newImagesList.length) {
      setActiveSlide(Math.max(0, newImagesList.length - 1));
    }
  };

  // Upload multiple files (file picker or drag-drop) to the backend, then store their URLs
  const receiveFiles = (fileList) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).filter((f) => f.type && f.type.startsWith("image/"));
    if (files.length === 0) return;

    setUploadingImage(true);
    setSubmitError("");

    Promise.all(files.map((f) => uploadImage(f, "banners")))
      .then((urls) => {
        syncImages([...images, ...urls]);
      })
      .catch((err) => {
        setSubmitError(err?.message || "Image upload failed.");
      })
      .finally(() => {
        setUploadingImage(false);
      });
  };

  // Category options state for "Shop by Category" placement
  const [categoryOptions, setCategoryOptions] = useState(() => {
    try {
      const stored = localStorage.getItem("amihive_shop_by_category_options");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_CATEGORY_OPTIONS;
  });

  const [storeCategories, setStoreCategories] = useState([]);

  const handleUpdateCategoryOption = (index, field, value) => {
    setCategoryOptions((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleCategoryNameChange = (index, newName) => {
    setCategoryOptions((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const currentLink = item.linkUrl || "";
        const expectedOldLink = `/products?category=${encodeURIComponent(item.name || "")}`;
        const shouldUpdateLink =
          !currentLink ||
          currentLink === expectedOldLink ||
          currentLink.startsWith("/products?category=");
        return {
          ...item,
          name: newName,
          ...(shouldUpdateLink
            ? { linkUrl: `/products?category=${encodeURIComponent(newName.trim())}` }
            : {}),
        };
      })
    );
  };

  const handleAddCategoryOption = (templateCat = null) => {
    const nextIdx = categoryOptions.length + 1;
    const catName = templateCat?.name || `New Category ${nextIdx}`;
    const newCategory = {
      id: templateCat?.id ? `cat-${templateCat.id}` : `cat-${Date.now()}-${nextIdx}`,
      name: catName,
      description:
        templateCat?.description ||
        "Curated horological discipline and master craftsmanship",
      count: templateCat?.productCount ? `${templateCat.productCount} Pieces` : "0 Pieces",
      imageUrl: templateCat?.imageUrl || templateCat?.image || "",
      linkUrl: `/products?category=${encodeURIComponent(catName)}`,
      active: true,
    };
    setCategoryOptions((prev) => [...prev, newCategory]);
  };

  const handleRemoveCategoryOption = (index) => {
    setCategoryOptions((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleResetCategoryOptions = () => {
    setCategoryOptions(INITIAL_CATEGORY_OPTIONS);
    try {
      localStorage.removeItem("amihive_shop_by_category_options");
      window.dispatchEvent(new Event("amihive_shop_by_category_updated"));
    } catch {}
  };

  const [uploadingCategoryIdx, setUploadingCategoryIdx] = useState(null);

  const handleCategoryOptionUpload = (idx, file) => {
    if (!file) return;
    setUploadingCategoryIdx(idx);
    uploadImage(file, "categories")
      .then((url) => {
        handleUpdateCategoryOption(idx, "imageUrl", url);
      })
      .catch(() => {
        const reader = new FileReader();
        reader.onload = (e) => {
          handleUpdateCategoryOption(idx, "imageUrl", e.target?.result);
        };
        reader.readAsDataURL(file);
      })
      .finally(() => {
        setUploadingCategoryIdx(null);
      });
  };

  // Dedicated Four Pillars state
  const [fourPillars, setFourPillars] = useState(() => {
    try {
      const stored = localStorage.getItem("amihive_four_pillars");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_FOUR_PILLARS;
  });

  const handleUpdatePillar = (index, field, value) => {
    setFourPillars((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleTogglePillar = (index) => {
    setFourPillars((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, active: item.active === false ? true : false } : item
      )
    );
  };

  const handleAddPillar = (templatePillar = null) => {
    const nextIdx = fourPillars.length + 1;
    const icons = ["shield", "award", "zap", "check-circle", "check", "truck"];
    const newPillar = {
      id: templatePillar?.id || Date.now(),
      title: templatePillar?.title || `Hallmark Pillar ${nextIdx}`,
      tag: templatePillar?.tag || "Horology Standard",
      description:
        templatePillar?.description ||
        "Engineered with distinguished precision and artisan craftsmanship.",
      icon: templatePillar?.icon || icons[(nextIdx - 1) % icons.length],
      active: true,
    };
    setFourPillars((prev) => [...prev, newPillar]);
  };

  const handleRemovePillar = (index) => {
    setFourPillars((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleResetPillars = () => {
    setFourPillars(DEFAULT_FOUR_PILLARS);
    try {
      localStorage.removeItem("amihive_four_pillars");
      localStorage.removeItem("amihive_four_pillars_heading");
      window.dispatchEvent(new Event("amihive_four_pillars_updated"));
    } catch {}
  };

    // Dedicated Trust Bar items state
  const [trustItems, setTrustItems] = useState(() => {
    try {
      const stored = localStorage.getItem("amihive_trust_bar");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_TRUST_ITEMS;
  });

  const handleUpdateTrustItem = (index, field, value) => {
    setTrustItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleResetTrustItems = () => {
    setTrustItems(DEFAULT_TRUST_ITEMS);
    try {
      localStorage.removeItem("amihive_trust_bar");
      localStorage.removeItem("amihive_trust_bar_heading");
      window.dispatchEvent(new Event("amihive_trust_bar_updated"));
    } catch {}
  };

  // Dedicated Price Tiers state for "Shop By Investment Range"
  const [budgetTiers, setBudgetTiers] = useState(DEFAULT_BUDGET_TIERS);

  const handleUpdateBudgetTier = (index, field, value) => {
    setBudgetTiers((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleToggleBudgetTier = (index) => {
    setBudgetTiers((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, active: item.active === false ? true : false } : item
      )
    );
  };

  const handleAddBudgetTier = (template = null) => {
    const nextIdx = budgetTiers.length + 1;
    const newTier = {
      id: template?.id || Date.now(),
      label: template?.label || `Tier ${nextIdx}`,
      minPrice: template?.minPrice !== undefined ? template.minPrice : 0,
      maxPrice: template?.maxPrice !== undefined ? template.maxPrice : null,
      sortOrder: budgetTiers.length,
      active: true,
      productCount: template?.productCount ?? 0,
    };
    setBudgetTiers((prev) => [...prev, newTier]);
  };

  const handleRemoveBudgetTier = (index) => {
    setBudgetTiers((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleMoveBudgetTier = (index, direction) => {
    setBudgetTiers((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const clone = [...prev];
      const temp = clone[index];
      clone[index] = clone[targetIndex];
      clone[targetIndex] = temp;
      return clone;
    });
  };

  const handleResetBudgetTiers = () => {
    setBudgetTiers(DEFAULT_BUDGET_TIERS);
  };

  // Live API synchronization for Shop by Category, Four Pillars, and Trust Bar
  useEffect(() => {
    if (isShopByCategoryPlacement) {
      homeService
        .getCategories()
        .then((cats) => {
          if (Array.isArray(cats) && cats.length > 0) {
            setStoreCategories(cats);
            setCategoryOptions((prev) => {
              const hasStored = localStorage.getItem("amihive_shop_by_category_options");
              if (hasStored) return prev;
              return cats.map((c, i) => ({
                id: c.id ? `cat-${c.id}` : `cat-${i + 1}`,
                name: c.name || `Category ${i + 1}`,
                description: c.description || "",
                count: c.productCount ? `${c.productCount} Pieces` : "",
                imageUrl: c.imageUrl || c.image || "",
                linkUrl: `/products?category=${encodeURIComponent(c.name || "")}`,
                active: c.active !== false,
              }));
            });
          }
        })
        .catch(() => {});
    }
  }, [isShopByCategoryPlacement]);

  useEffect(() => {
    if (isIntegrityPlacement) {
      homeContentService
        .getContent("integrity_pillars")
        .then((items) => {
          if (Array.isArray(items) && items.length > 0) {
            setFourPillars(
              items.map((item, idx) => ({
                id: item.id || idx + 1,
                title: item.title || "",
                tag: item.tag || "",
                description: item.description || "",
                icon: item.icon || "shield",
                active: true,
              }))
            );
          }
        })
        .catch(() => {});
    }
  }, [isIntegrityPlacement]);

  useEffect(() => {
    if (isTrustBarPlacement) {
      homeContentService
        .getContent("trust_bar")
        .then((items) => {
          if (Array.isArray(items) && items.length > 0) {
            setTrustItems(
              items.map((item, idx) => ({
                id: item.id || idx + 1,
                title: item.title || "",
                description: item.description || "",
                icon: item.icon || "award",
              }))
            );
          }
        })
        .catch(() => {});
    }
  }, [isTrustBarPlacement]);

  useEffect(() => {
    if (isInvestmentPlacement) {
      getBudgetTiers()
        .then((items) => {
          if (Array.isArray(items) && items.length > 0) {
            setBudgetTiers(items);
          }
        })
        .catch(() => {});
    }
  }, [isInvestmentPlacement]);

    // Dedicated Carousel Banners state for "Home Carosal" (all slides in one)
  const [carosalBanners, setCarosalBanners] = useState(() => {
    const p = (initial?.placement || "").toLowerCase();
    const isCaros = p.includes("caros") || p.includes("hero");
    if (initial && isCaros) {
      const raw = typeof initial.rawImageUrl === "string"
        ? initial.rawImageUrl
        : (typeof initial.imageUrl === "string"
            ? initial.imageUrl
            : (typeof initial.image === "string" ? initial.image : ""));
      const urls = raw ? raw.split(";").map((s) => s.trim()).filter(Boolean) : [];
      if (urls.length > 0) {
        return urls.map((url, idx) => ({
          id: `carosal-${initial.id || initial.rawId || "slide"}-${idx + 1}`,
          title: idx === 0 ? (initial.title || initial.name || "Curated Timepiece Edition") : `Slide ${idx + 1}`,
          campaign: idx === 0 ? (initial.campaign || "Curated Edition") : "Curated Edition",
          subtitle: idx === 0 ? (initial.subtitle || "") : "",
          ctaText: idx === 0 ? (initial.ctaText || "Explore Collection") : "Explore Collection",
          linkUrl: idx === 0 ? (initial.linkUrl || "/products") : "/products",
          imageUrl: url,
          active: true,
        }));
      }
    }
    try {
      const stored = localStorage.getItem("amihive_home_carosal_banners");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_HOME_CAROSAL_BANNERS;
  });

  const [uploadingCarosalIdx, setUploadingCarosalIdx] = useState(null);

  const handleUpdateCarosalBanner = (index, field, value) => {
    setCarosalBanners((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleToggleCarosalBanner = (index) => {
    setCarosalBanners((prev) =>
      prev.map((item, i) => (i === index ? { ...item, active: item.active === false ? true : false } : item))
    );
  };

  const handleRemoveCarosalBanner = (index) => {
    setCarosalBanners((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleAddCarosalBanner = () => {
    const nextIdx = carosalBanners.length + 1;
    const newSlide = {
      id: `carosal-${Date.now()}`,
      title: `Curated Timepiece Edition #${nextIdx}`,
      campaign: "Featured Edition",
      subtitle: "Masterpiece assembly calibrated for enduring precision and distinguished aesthetics.",
      ctaText: "Explore Collection",
      linkUrl: "/products",
      imageUrl: "",
      active: true,
    };
    setCarosalBanners((prev) => [...prev, newSlide]);
    setActiveSlide(carosalBanners.length);
  };

  const handleCarosalBannerUpload = (idx, file) => {
    if (!file) return;
    setUploadingCarosalIdx(idx);
    uploadImage(file, "banners")
      .then((url) => {
        handleUpdateCarosalBanner(idx, "imageUrl", url);
      })
      .catch((err) => {
        setSubmitError(err?.message || "Failed to upload banner image");
      })
      .finally(() => {
        setUploadingCarosalIdx(null);
      });
  };



  // Upload a single image file (non-hero placements) and store its URL
  const handleSingleImageFile = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;

    setUploadingImage(true);
    setSubmitError("");

    uploadImage(file, "banners")
      .then((url) => {
        syncImages([url]);
      })
      .catch((err) => {
        setSubmitError(err?.message || "Image upload failed.");
      })
      .finally(() => {
        setUploadingImage(false);
      });
  };

  // Add single URL from text input
  const addUrlSlide = () => {
    const trimmed = newUrlInput.trim();
    if (!trimmed) return;
    syncImages([...images, trimmed]);
    setNewUrlInput("");
  };

  // Remove slide by index
  const removeSlide = (idxToRemove) => {
    const updated = images.filter((_, idx) => idx !== idxToRemove);
    syncImages(updated);
  };

  // Quick navigation in carousel preview
  const nextSlide = (e) => {
    e?.preventDefault();
    const count = isHomeCarosalPlacement ? carosalBanners.length : images.length;
    if (count === 0) return;
    setActiveSlide((prev) => (prev + 1) % count);
  };

  const prevSlide = (e) => {
    e?.preventDefault();
    const count = isHomeCarosalPlacement ? carosalBanners.length : images.length;
    if (count === 0) return;
    setActiveSlide((prev) => (prev - 1 + count) % count);
  };

  const fieldConfig = useMemo(() => {
    if (isTopCarouselPlacement) {
      return {
        badgeText: "Top Marquee Announcement Ticker",
        badgeColor: "bg-[#0D2D2C] text-[#C7A66A] border-[#C7A66A]/30",
        titleLabel: "Ticker Announcement Message *",
        titlePlaceholder: "e.g. FREE DELIVERY ABOVE ₹1,499 • EASY 7-DAY RETURNS • VERIFIED AUTHENTIC CRAFT • ATELIER CERTIFIED • 48H EXPRESS DISPATCH",
        titleHelp: "Scrolling text displayed continuously in the top announcement bar.",
        campaignLabel: "Ticker Category / Tag",
        campaignPlaceholder: "e.g. Free Shipping, Express Dispatch",
        subtitleLabel: "Secondary Ticker Note (Optional)",
        subtitlePlaceholder: "e.g. Insured dispatch within 48 hours for all domestic and international shipments.",
        ctaLabel: "Action Link Text (Optional)",
        ctaPlaceholder: "e.g. Shop Now",
        linkLabel: "Announcement Click-Through URL",
        linkPlaceholder: "e.g. /products",
        allowCountdown: true,
        imageSectionTitle: "Ticker Icon or Creative (Optional)",
        imageSectionSubtitle: "Standard icons (truck, shield, clock) are rendered automatically. You can add a custom icon or creative.",
        presets: [
          { label: "✨ All 5 Guarantees (Full Strip)", title: "FREE DELIVERY ABOVE ₹1,499 • EASY 7-DAY RETURNS • VERIFIED AUTHENTIC CRAFT • ATELIER CERTIFIED • 48H EXPRESS DISPATCH", campaign: "Header Announcement", subtitle: "Storefront announcement ticker running continuously across customer pages.", cta: "Shop Now", link: "/products" },
          { label: "🚚 Free Delivery Above ₹1,499", title: "FREE DELIVERY ABOVE ₹1,499 • COMPLIMENTARY INSURED SHIPPING", campaign: "Free Shipping", subtitle: "Applied automatically at checkout on all orders above ₹1,499.", cta: "Shop Now", link: "/products" },
          { label: "🕒 48H Express Dispatch", title: "48H EXPRESS DISPATCH • SECURE ARMORED LOGISTICS", campaign: "Express Dispatch", subtitle: "Every watch undergoes a 24-point pre-shipment calibration check.", cta: "View Catalogue", link: "/products" },
          { label: "🔄 Easy 7-Day Returns", title: "EASY 7-DAY RETURNS • ZERO FRICTION INSPECTION GUARANTEE", campaign: "Customer Protection", subtitle: "Complimentary return shipping and full escrow refund guarantee.", cta: "Return Policy", link: "/help" },
          { label: "🛡️ Verified Authentic Craft", title: "VERIFIED AUTHENTIC CRAFT • SERIALIZED LEDGER CERTIFIED", campaign: "Material Integrity", subtitle: "Independent horologist verification stamped with unique serial hash.", cta: "Our Standards", link: "/about" },
          { label: "🏆 Atelier Certified", title: "ATELIER CERTIFIED • VERIFIED MASTER HOROLOGY", campaign: "Authenticity", subtitle: "Serialized ledger certificate included with every timepiece.", cta: "Learn More", link: "/about" },
        ],
      };
    }
    if (isLogoCarouselPlacement) {
      return {
        badgeText: "Partner Watchmaker Logos Marquee",
        badgeColor: "bg-[#f1f5f9] text-[#1e293b] border-[#cbd5e1]",
        titleLabel: "Partner / Brand Name *",
        titlePlaceholder: "e.g. Omega Atelier, Audemars Piguet, Rolex",
        titleHelp: "The brand name displayed in the partner logos marquee.",
        campaignLabel: "Brand Tier / Classification",
        campaignPlaceholder: "e.g. Swiss Manufacture, Independent Atelier",
        subtitleLabel: "Brand Heritage / Origin Note",
        subtitlePlaceholder: "e.g. Biel/Bienne, Switzerland • Master Watchmakers since 1848.",
        ctaLabel: "Collection Link Text",
        ctaPlaceholder: "e.g. View Brand Watches",
        linkLabel: "Brand Catalogue Filter URL",
        linkPlaceholder: "e.g. /products?brand=omega",
        allowCountdown: false,
        imageSectionTitle: "Brand Partner Logo Image (PNG / SVG)",
        imageSectionSubtitle: "Upload a clean transparent logo or monogram image for the brand marquee.",
        presets: [
          { label: "Omega", title: "Omega Atelier", campaign: "Swiss Manufacture", subtitle: "Biel/Bienne, Switzerland • Precision chronometers and speedmasters.", cta: "View Collection", link: "/products?brand=omega" },
          { label: "Rolex", title: "Rolex SA", campaign: "Geneva Manufacture", subtitle: "Oyster Perpetual and professional chronometers assembled in Geneva.", cta: "Explore Models", link: "/products?brand=rolex" },
          { label: "Patek Philippe", title: "Patek Philippe", campaign: "Grand Complications", subtitle: "Geneva's premier independent family-owned horological manufacture.", cta: "Explore Timepieces", link: "/products?brand=patek" },
          { label: "Audemars Piguet", title: "Audemars Piguet", campaign: "High Horology", subtitle: "Le Brassus, Vallée de Joux • Master of complex mechanical movements.", cta: "View Collection", link: "/products?brand=ap" },
        ],
      };
    }

    if (isTrustBarPlacement) {
      return {
        badgeText: "Trust Guarantees (Below Four Pillars)",
        badgeColor: "bg-[#fef9c3] text-[#854d0e] border-[#fde047]",
        titleLabel: "Trust Guarantee Heading *",
        titlePlaceholder: "e.g. Secure Express Delivery or Authenticity Certificate",
        titleHelp: "Prominent trust guarantee card displayed below the Four Pillars section.",
        campaignLabel: "Guarantee Pillar Reference",
        campaignPlaceholder: "e.g. Dispatch Promise, Serial Ledger, Studio Returns, Fair Guild",
        subtitleLabel: "Guarantee Promise / Term Description *",
        subtitlePlaceholder: "e.g. Insured dispatch within 48 hours / Maker stamped serial ledger",
        ctaLabel: "Policy Action Text",
        ctaPlaceholder: "e.g. View Policy, Verify Serial",
        linkLabel: "Policy Verification URL",
        linkPlaceholder: "e.g. /help/shipping, /help/authenticity, /help/returns",
        allowCountdown: false,
        imageSectionTitle: "Trust Badge Hallmark / Seal (Optional)",
        imageSectionSubtitle: "Optional security seal or atelier stamp creative for this guarantee card.",
        presets: [
          { label: "🚚 Secure Express Delivery", title: "Secure Express Delivery", campaign: "Dispatch Promise", subtitle: "Insured dispatch within 48 hours", cta: "Shipping Terms", link: "/help" },
          { label: "🛡️ Authenticity Certificate", title: "Authenticity Certificate", campaign: "Serial Ledger", subtitle: "Maker stamped serial ledger", cta: "Verify Serial", link: "/help" },
          { label: "🔄 7-Day Studio Returns", title: "7-Day Studio Returns", campaign: "Inspection Guarantee", subtitle: "No friction inspection guarantee", cta: "Return Policy", link: "/help" },
          { label: "⚖️ Fair Guild Revenue", title: "Fair Guild Revenue", campaign: "Artisan Guild", subtitle: "Direct profit sharing with artisans", cta: "Guild Charter", link: "/about" },
        ],
      };
    }


        if (isIntegrityPlacement) {
      return {
        badgeText: "Material Integrity Section",
        badgeColor: "bg-[#e6f4f1] text-[#123B3A] border-[#DDE9E4]",
        titleLabel: "Section Headline / Benchmark *",
        titlePlaceholder: "e.g. Four Pillars of Material Integrity",
        titleHelp: "Editorial benchmark title in the Standard of Authenticity section.",
        campaignLabel: "Kicker / Category Tag",
        campaignPlaceholder: "e.g. STANDARD OF AUTHENTICITY",
        subtitleLabel: "Pillars Benchmark Description",
        subtitlePlaceholder: "e.g. Every timepiece is authenticated and inspected across four horological benchmarks.",
        ctaLabel: "Standards CTA Text",
        ctaPlaceholder: "e.g. Our Standards, Inspect Ledger",
        linkLabel: "Standards Documentation URL",
        linkPlaceholder: "e.g. /about, /help/authenticity",
        allowCountdown: false,
        imageSectionTitle: "Material Detail Showcase Photo (Optional)",
        imageSectionSubtitle: "High-resolution macro photo of dial, sapphire crystal, or movement.",
        presets: [
          { label: "Four Pillars Overview", title: "Four Pillars of Material Integrity", campaign: "STANDARD OF AUTHENTICITY", subtitle: "Every timepiece is authenticated and inspected across four horological benchmarks.", cta: "Our Standards", link: "/about" },
          { label: "Sapphire Crystal", title: "Sapphire Crystal Shield", campaign: "MOHS HARDNESS 9", subtitle: "Non-reflective synthetic sapphire crystals engineered to withstand decades of daily wear.", cta: "Material Specs", link: "/about" },
          { label: "316L Surgical Steel", title: "316L Surgical Steel Casing", campaign: "MARINE-GRADE ALLOY", subtitle: "Corrosion-resistant medical grade stainless steel hand-polished to a mirror finish.", cta: "Alloy Specs", link: "/about" },
          { label: "Calibre Movements", title: "Calibre Mechanical Movements", campaign: "CERTIFIED CHRONOMETER", subtitle: "Tested across 5 positions and variations in temperature for unmatched precision.", cta: "Movement Specs", link: "/about" },
        ],
      };
    }
    if (isAuthPlacement) {
      return {
        badgeText: "Authentication Split Panel Creative",
        badgeColor: "bg-[#123B3A] text-[#F2E9D8] border-[#C7A66A]/30",
        titleLabel: "Editorial Headline *",
        titlePlaceholder: "e.g. The Art of Precision Time. Amihive Watches",
        titleHelp: "Editorial title on the left split panel of Sign In and Sign Up pages.",
        campaignLabel: "Editorial Badge / Monogram",
        campaignPlaceholder: "e.g. Amihive Atelier",
        subtitleLabel: "Editorial Brand Narrative",
        subtitlePlaceholder: "e.g. An elevated editorial marketplace connecting discerning patrons with verified master watchmakers.",
        ctaLabel: "Panel Action Note (Optional)",
        ctaPlaceholder: "e.g. Handcrafted In Switzerland",
        linkLabel: "Target URL (Optional)",
        linkPlaceholder: "e.g. /products",
        allowCountdown: false,
        imageSectionTitle: "Auth Split Editorial Cover Photo",
        imageSectionSubtitle: "High-resolution portrait photo for the split authentication panel.",
        presets: [
          { label: "Sign In Preset", title: "The Art of Precision Time. Amihive Watches", campaign: "Amihive Ateliers", subtitle: "An elevated editorial marketplace connecting discerning patrons with verified master watchmakers and handcrafted timepieces.", cta: "Enter Studio", link: "/login" },
          { label: "Sign Up Preset", title: "Begin Your Horological Journey", campaign: "Patron Privilege", subtitle: "Join an exclusive community of collectors, master horologists, and verified independent ateliers.", cta: "Create Vault", link: "/signup" },
        ],
      };
    }
    if (isPromoPlacement) {
      return {
        badgeText: "Storefront Promotional Ribbon Banner",
        badgeColor: "bg-[#fff0dd] text-[#fd661d] border-[#fd661d]/30",
        titleLabel: "Promo Title (Headline) *",
        titlePlaceholder: "Curated Value Season",
        titleHelp: "Headline shown on the promotional banner ribbon.",
        campaignLabel: "Campaign Tag",
        campaignPlaceholder: "Seasonal Drop",
        subtitleLabel: "Offer Details / Subtitle",
        subtitlePlaceholder: "Exclusive atelier editions with complimentary insured international dispatch.",
        ctaLabel: "CTA Button Text",
        ctaPlaceholder: "Explore Exclusive Offer",
        linkLabel: "Offer Target URL",
        linkPlaceholder: "/products",
        allowCountdown: true,
        imageSectionTitle: "Promo Background / Feature Image",
        imageSectionSubtitle: "Banner image used as background or side feature on the promo ribbon.",
        presets: [
          { label: "Seasonal Drop", title: "Curated Value Season", campaign: "Seasonal Drop", subtitle: "Exclusive atelier editions with complimentary insured international dispatch.", cta: "Explore Exclusive Offer", link: "/products" },
          { label: "Festive Privilege", title: "Festive Collector Privilege · Up to 25% Savings", campaign: "Collector Edition", subtitle: "Serialized master timepieces bundled with complimentary handcrafted leather travel roll.", cta: "Explore Exclusive Offer", link: "/products" },
        ],
      };
    }
    if (isShopByCategoryPlacement) {
      return {
        badgeText: "Shop by Category · Horological Disciplines",
        badgeColor: "bg-[#ecfdf5] text-[#059669] border-[#a7f3d0]",
        titleLabel: "Section Headline *",
        titlePlaceholder: "e.g. Shop by Category",
        titleHelp: "Headline displayed above the curated category options on the storefront.",
        campaignLabel: "Eyebrow Tag / Campaign",
        campaignPlaceholder: "e.g. CURATED HOROLOGICAL DISCIPLINES",
        subtitleLabel: "Section Narrative / Subtitle",
        subtitlePlaceholder: "e.g. Explore artisanal luxury timepieces categorized by horological discipline, movement caliber, and master craft.",
        ctaLabel: "Action Button Text",
        ctaPlaceholder: "e.g. Explore full roster →",
        linkLabel: "Action Target Link",
        linkPlaceholder: "e.g. /products#categories",
        allowCountdown: false,
        imageSectionTitle: "Category Showcase Images",
        imageSectionSubtitle: "Curated category images displayed across the horological discipline options.",
        presets: [
          { label: "Horological Disciplines", title: "Shop by Category", campaign: "CURATED HOROLOGICAL DISCIPLINES", subtitle: "Explore artisanal luxury timepieces categorized by horological discipline, movement caliber, and master craft.", cta: "Explore full roster →", link: "/products#categories" },
          { label: "Men's Luxury Edition", title: "Men's Luxury Chronometers", campaign: "MEN'S COLLECTION", subtitle: "Artisanal dials and certified chronometer calibres for gentlemen.", cta: "Shop Men's Collection →", link: "/products?category=Mens%20Watches" },
          { label: "Women's Haute Horology", title: "Women's Haute Horology", campaign: "WOMEN'S COLLECTION", subtitle: "Ultra-thin profiles crafted with mother of pearl and guilloché dials.", cta: "Shop Women's Collection →", link: "/products?category=Womens%20Watches" },
        ],
      };
    }
    if (isInvestmentPlacement) {
      return {
        badgeText: "Shop By Investment Range · Portfolio Accessibility",
        badgeColor: "bg-[#f1f5f4] text-[#123B3A] border-[#dde9e4]",
        titleLabel: "Section Headline *",
        titlePlaceholder: "e.g. Shop By Investment Range",
        titleHelp: "Headline displayed above the investment tiers on the storefront home page.",
        campaignLabel: "Eyebrow Tag / Campaign",
        campaignPlaceholder: "e.g. PORTFOLIO ACCESSIBILITY",
        subtitleLabel: "Section Narrative / Subtitle",
        subtitlePlaceholder: "e.g. All prices transparent. Zero middlemen markups.",
        ctaLabel: "Action Button Text",
        ctaPlaceholder: "e.g. Browse Collection",
        linkLabel: "Action Target Link",
        linkPlaceholder: "e.g. /products",
        allowCountdown: false,
        imageSectionTitle: "Section Thumbnail / Cover (Optional)",
        imageSectionSubtitle: "Optional image creative associated with the investment tiers banner.",
        presets: [
          { label: "Portfolio Accessibility", title: "Shop By Investment Range", campaign: "PORTFOLIO ACCESSIBILITY", subtitle: "All prices transparent. Zero middlemen markups.", cta: "Browse Collection", link: "/products" },
          { label: "Transparent Value", title: "Transparent Horological Tiers", campaign: "TRANSPARENT VALUE", subtitle: "Handcrafted movements structured across transparent price brackets.", cta: "Explore All Tiers", link: "/products" },
          { label: "Collector Brackets", title: "Curated Price Spectrum", campaign: "ACCESSIBLE LUXURY", subtitle: "From everyday quartz to numbered haute horology vault pieces.", cta: "View Vault", link: "/products" },
        ],
      };
    }
    if (isMobilePlacement) {
      return {
        badgeText: "Mobile Home Top Announcement",
        badgeColor: "bg-[#f0fdf4] text-[#16a34a] border-[#bbf7d0]",
        titleLabel: "Mobile Announcement Headline *",
        titlePlaceholder: "e.g. Mobile Collector Privilege · Complimentary Dispatch",
        titleHelp: "Compact top banner optimized for mobile storefront displays.",
        campaignLabel: "Badge Tag",
        campaignPlaceholder: "e.g. App Exclusive, Mobile First",
        subtitleLabel: "",
        subtitlePlaceholder: "",
        ctaLabel: "Action Text",
        ctaPlaceholder: "e.g. View Now",
        linkLabel: "",
        linkPlaceholder: "",
        allowCountdown: false,
        imageSectionTitle: "Mobile Thumbnail / Creative (Optional)",
        imageSectionSubtitle: "Optional square or compact image for the mobile banner.",
        presets: [
          { label: "Mobile Privilege", title: "Mobile Collector Privilege · Complimentary Dispatch", campaign: "App Exclusive", subtitle: "", cta: "Claim Now" },
          { label: "48H Flash Window", title: "Weekend Atelier Release · Limited Batches", campaign: "48H Window", subtitle: "", cta: "View Watches" },
        ],
      };
    }
    if (isSearchPlacement) {
      return {
        badgeText: "Search Results Featured Header",
        badgeColor: "bg-[#f8faff] text-[#10172f] border-[#c2c6d5]",
        titleLabel: "Featured Collection Title *",
        titlePlaceholder: "e.g. Curated Automatic Chronographs",
        titleHelp: "Headline shown on top of search results pages.",
        campaignLabel: "Search Query / Keyword Tag",
        campaignPlaceholder: "e.g. Chronograph, Swiss Calibre",
        subtitleLabel: "Curator Summary Note",
        subtitlePlaceholder: "e.g. Curated selection matching search terms.",
        ctaLabel: "",
        ctaPlaceholder: "",
        linkLabel: "Results URL",
        linkPlaceholder: "e.g. /products?search=chronograph",
        allowCountdown: false,
        imageSectionTitle: "Search Header Thumbnail",
        imageSectionSubtitle: "Thumbnail photo displayed alongside search header text.",
        presets: [
          { label: "Curated Chronographs", title: "Curated Chronograph Collection", campaign: "Chronograph", subtitle: "Top curated timepieces matching chronograph search terms.", cta: "", link: "/products?search=chronograph" },
          { label: "Swiss Automatic", title: "Swiss Automatic Calibre Matches", campaign: "Automatic", subtitle: "Certified chronometers and self-winding movements.", cta: "", link: "/products?search=automatic" },
        ],
      };
    }
    return {
      badgeText: "Home Carosal Main Banner Slider",
      badgeColor: "bg-[#ecfdf3] text-[#16a34a] border-[#bbf7d0]",
      titleLabel: "Banner Title (Headline) *",
      titlePlaceholder: "e.g. Precision Crafted. Timeless Worn.",
      titleHelp: "Primary sweeping headline displayed prominently on the hero carousel.",
      campaignLabel: "Campaign Tag",
      campaignPlaceholder: "e.g. New Season, Festive '26",
      subtitleLabel: "Subtitle (Paragraph description, max 500)",
      subtitlePlaceholder: "e.g. Automatic and mechanical watches assembled by master horologists.",
      ctaLabel: "CTA Button Text",
      ctaPlaceholder: "e.g. Explore Collection",
      linkLabel: "CTA Button Link URL",
      linkPlaceholder: "e.g. /products",
      allowCountdown: true,
      imageSectionTitle: "Carousel Images & Slides",
      imageSectionSubtitle: "Upload or add URLs for sweeping multi-slide hero carousel rotation.",
      presets: [
        { label: "Hero Season 26", title: "Precision Crafted. Timeless Worn.", campaign: "New Season '26", subtitle: "Automatic and mechanical watches assembled by master horologists.", cta: "Explore Collection", link: "/products" },
        { label: "Atelier Chronometer", title: "Master Chronometer Certified Editions", campaign: "Master Series", subtitle: "Calibre movements regulated to ±2 seconds per day.", cta: "Inspect Calibres", link: "/products" },
      ],
    };
  }, [
    isTopCarouselPlacement,
    isLogoCarouselPlacement,
    isTrustBarPlacement,
    isIntegrityPlacement,
    isAuthPlacement,
    isPromoPlacement,
    isShopByCategoryPlacement,
  ]);

  const activeCarosalSlide = carosalBanners[activeSlide] || carosalBanners[0] || {};
  const currentPreviewImage = isHomeCarosalPlacement
    ? (activeCarosalSlide.imageUrl || "")
    : isAuthPlacement
    ? ((images[0] && !images[0].includes("brands/") && !images[0].includes(".svg") && !images[0].includes("fastrack") && !images[0].includes("photo-1522335789203"))
        ? images[0]
        : (form.imageUrl && !form.imageUrl.includes("brands/") && !form.imageUrl.includes(".svg") && !form.imageUrl.includes("fastrack") && !form.imageUrl.includes("photo-1522335789203"))
        ? form.imageUrl
        : DEFAULT_AUTH_BANNER_IMAGE)
    : (images[activeSlide] || images[0] || form.imageUrl || (isPromoPlacement ? DEFAULT_HOME_PROMO_BANNER.image : ""));

  const applyAuthPreset = (pageName) => {
    update("placement", pageName || "Sign In");
    update("name", "The Art of Precision Time. Amihive Watches");
    update(
      "subtitle",
      "An elevated editorial marketplace connecting discerning patrons with verified master watchmakers and handcrafted timepieces."
    );
    update("campaign", ""); // No "100% Certified Horology"
    const authImg = DEFAULT_AUTH_BANNER_IMAGE;
    syncImages([authImg]);
    setActiveSlide(0);
  };

  const submit = (e) => {
    e.preventDefault();
    if (uploadingImage || uploadingLogos) {
      alert("Please wait for the image upload to finish.");
      return;
    }
    if (isTopCarouselPlacement) {
      if (tickerWords.length === 0) {
        alert("Please add at least one announcement word or phrase to the top marquee.");
        return;
      }
      form.name = tickerWords.join(" • ");
    } else if (isLogoCarouselPlacement) {
      if (logoItems.length === 0) {
        alert("Please add at least one logo to the marquee.");
        return;
      }
      form.name = form.name?.trim() || "Brand Partner Logos Marquee";
    } else if (isShopByCategoryPlacement) {
      form.name = form.name?.trim() || "Shop by Category";
      form.campaign = form.campaign?.trim() || "CURATED HOROLOGICAL DISCIPLINES";
      form.subtitle = form.subtitle?.trim() || "Explore artisanal luxury timepieces categorized by horological discipline, movement caliber, and master craft.";
      form.ctaText = form.ctaText?.trim() || "Explore full roster →";
      form.linkUrl = form.linkUrl?.trim() || "/products#categories";
    } else if (isHomeCarosalPlacement) {
      form.name = carosalBanners[0]?.title || form.name?.trim() || "Home Carosal";
      form.campaign = carosalBanners[0]?.campaign || form.campaign?.trim() || "New Season '26";
      form.subtitle = carosalBanners[0]?.subtitle || form.subtitle?.trim() || "";
      form.ctaText = carosalBanners[0]?.ctaText || form.ctaText?.trim() || "Explore Collection";
      form.linkUrl = carosalBanners[0]?.linkUrl || form.linkUrl?.trim() || "/products";
    } else if (isIntegrityPlacement) {
      form.name = form.name?.trim() || "Four Pillars of Material Integrity";
      form.campaign = form.campaign?.trim() || "STANDARD OF AUTHENTICITY";
      form.subtitle = form.subtitle?.trim() || "Every timepiece is authenticated and inspected across four horological benchmarks.";
    } else if (isTrustBarPlacement) {
      form.name = form.name?.trim() || "Below the Four Pillars — Trust Guarantees";
      form.campaign = form.campaign?.trim() || "STOREFRONT GUARANTEES";
      form.subtitle = form.subtitle?.trim() || "Guaranteed dispatch assurance and artisan guild promises.";
    } else if (isPromoPlacement) {
      if (!form.name?.trim()) {
        form.name = "Curated Value Season";
      }
    } else if (!form.name.trim()) {
      setSubmitError("Banner title/name is required.");
      return;
    }

    if (form.showCountdown && !form.countdownEndsAt) {
      alert("Please specify a countdown end date and time.");
      return;
    }

    const finalImages = images.length > 0 ? images : (form.imageUrl ? [form.imageUrl] : []);
    
    // Prevent oversized base64 data URI submission
    const hasOversizedBase64 = finalImages.some(
      (img) => typeof img === "string" && img.startsWith("data:") && img.length > MAX_IMAGE_URL_LENGTH - 50
    );
    if (hasOversizedBase64) {
      alert(
        `Uploaded local image file is too large to store directly in the database. Please provide an image URL or image path under ${MAX_IMAGE_URL_LENGTH} characters.`
      );
      return;
    }

    const serializedImageUrl = finalImages.join(";");
    if (serializedImageUrl.length > MAX_IMAGE_URL_LENGTH - 50) {
      alert(
        `The combined image URLs length (${serializedImageUrl.length} characters) exceeds the maximum database limit of ${MAX_IMAGE_URL_LENGTH} characters. Please reduce the number of slides or use shorter image URLs.`
      );
      return;
    }

    const primaryImage = finalImages[0] || "";

    const isAuth =
      form.placement.includes("Sign") ||
      form.placement.includes("Forgot") ||
      form.placement.includes("Auth");

    const activeInitial = currentInitial || initial;

    // If user is trying to create, but the banner already exists -> switch to edit mode!
    if (!activeInitial && existingMatch) {
      switchToEdit(existingMatch);
      setSubmitError(
        `Banner "${existingMatch.name || existingMatch.title}" already exists (${existingMatch.id}). Switched to Edit mode so you can modify and save changes.`
      );
      return;
    }

    if (isShopByCategoryPlacement) {
      try {
        localStorage.setItem(
          "amihive_shop_by_category_options",
          JSON.stringify(categoryOptions)
        );
        window.dispatchEvent(new Event("amihive_shop_by_category_updated"));
      } catch {}
    }

    if (isHomeCarosalPlacement) {
      try {
        localStorage.setItem(
          "amihive_home_carosal_banners",
          JSON.stringify(carosalBanners)
        );
        window.dispatchEvent(new Event("amihive_home_carosal_updated"));
      } catch {}
    }

    if (isPromoPlacement) {
      try {
        const promoItem = {
          id: activeInitial?.id || (activeInitial?.rawId ? `BNR-${String(activeInitial.rawId).padStart(3, "0")}` : undefined),
          rawId: activeInitial?.rawId,
          title: form.name?.trim() || "Curated Value Season",
          name: form.name?.trim() || "Curated Value Season",
          campaign: form.campaign?.trim() || "Seasonal Drop",
          subtitle: form.subtitle?.trim() || "",
          ctaText: form.ctaText?.trim() || "Explore Exclusive Offer",
          linkUrl: form.linkUrl?.trim() || "/products",
          dispatchText: form.dispatchText?.trim() || "Complimentary Atelier Dispatch",
          conciergeText: form.conciergeText?.trim() || "24/7 Dedicated Concierge Support",
          imageUrl: primaryImage,
          showCountdown: Boolean(form.showCountdown),
          countdownEndsAt: form.countdownEndsAt || "",
          active: form.status === "Active",
        };
        localStorage.setItem(
          "amihive_home_promo_banners",
          JSON.stringify([promoItem])
        );
        window.dispatchEvent(new Event("amihive_home_promo_updated"));
      } catch {}
    }

    if (isIntegrityPlacement) {
      try {
        localStorage.setItem("amihive_four_pillars", JSON.stringify(fourPillars));
        localStorage.setItem(
          "amihive_four_pillars_heading",
          JSON.stringify({
            title: form.name?.trim() || "Four Pillars of Material Integrity",
            tag: form.campaign?.trim() || "STANDARD OF AUTHENTICITY",
            description: form.subtitle?.trim() || "Every timepiece is authenticated and inspected across four horological benchmarks.",
          })
        );
        window.dispatchEvent(new Event("amihive_four_pillars_updated"));
      } catch {}
    }

        const finalStartDate = isShopByCategoryPlacement || isHomeCarosalPlacement || isPromoPlacement || isLogoCarouselPlacement || isTopCarouselPlacement || isIntegrityPlacement || isTrustBarPlacement || noLimit ? null : (form.scheduleStart || null);
    const finalEndDate = isShopByCategoryPlacement || isHomeCarosalPlacement || isPromoPlacement || isLogoCarouselPlacement || isTopCarouselPlacement || isIntegrityPlacement || isTrustBarPlacement || noLimit ? null : (form.scheduleEnd || null);

    const scheduleDisplay =
      isShopByCategoryPlacement || isHomeCarosalPlacement || isPromoPlacement || isLogoCarouselPlacement || isTopCarouselPlacement || isIntegrityPlacement || isTrustBarPlacement || noLimit || (!finalStartDate && !finalEndDate)
        ? "No Limit (Always Active)"
        : finalStartDate && finalEndDate
        ? `${finalStartDate} – ${finalEndDate}`
        : finalStartDate
        ? `From ${finalStartDate}`
        : `Until ${finalEndDate}`;

    const bannerPayload = {
      ...(activeInitial || {}),
      id: activeInitial?.id,
      rawId: activeInitial?.rawId,
      name:
        isTopCarouselPlacement ? tickerWords.join(" • ") :
        isLogoCarouselPlacement ? (form.name?.trim() || "Brand Partner Logos Marquee") :
        isShopByCategoryPlacement ? (form.name?.trim() || "Shop by Category") :
        isHomeCarosalPlacement ? (carosalBanners[0]?.title || "Home Carosal") :
        form.name.trim(),
      title:
        isTopCarouselPlacement ? tickerWords.join(" • ") :
        isLogoCarouselPlacement ? (form.name?.trim() || "Brand Partner Logos Marquee") :
        isShopByCategoryPlacement ? (form.name?.trim() || "Shop by Category") :
        isHomeCarosalPlacement ? (carosalBanners[0]?.title || "Home Carosal") :
        form.name.trim(),
      campaign:
        isTopCarouselPlacement || isLogoCarouselPlacement || isAuthPlacement ? "" :
        isShopByCategoryPlacement ? (form.campaign?.trim() || "CURATED HOROLOGICAL DISCIPLINES") :
        isHomeCarosalPlacement ? (carosalBanners[0]?.campaign || "New Season '26") :
        form.campaign.trim(),
      subtitle:
        isTopCarouselPlacement || isLogoCarouselPlacement || isMobilePlacement ? "" :
        isShopByCategoryPlacement ? (form.subtitle?.trim() || "Explore artisanal luxury timepieces categorized by horological discipline, movement caliber, and master craft.") :
        isHomeCarosalPlacement ? (carosalBanners[0]?.subtitle || "") :
        form.subtitle.trim(),
      ctaText:
        isTopCarouselPlacement || isLogoCarouselPlacement || isAuthPlacement || isIntegrityPlacement || isTrustBarPlacement || isSearchPlacement ? "" :
        isShopByCategoryPlacement ? (form.ctaText?.trim() || "Explore full roster →") :
        isHomeCarosalPlacement ? (carosalBanners[0]?.ctaText || "Explore Collection") :
        form.ctaText.trim(),
      linkUrl:
        isTopCarouselPlacement || isLogoCarouselPlacement || isAuthPlacement || isIntegrityPlacement || isMobilePlacement ? "" :
        isShopByCategoryPlacement ? (form.linkUrl?.trim() || "/products#categories") :
        isHomeCarosalPlacement ? (carosalBanners[0]?.linkUrl || "/products") :
        form.linkUrl.trim(),
      image:
        isTopCarouselPlacement ? "" :
        isLogoCarouselPlacement ? (logoItems[0]?.url || "") :
        isShopByCategoryPlacement ? (categoryOptions[0]?.imageUrl || "") :
        isHomeCarosalPlacement ? (carosalBanners[0]?.imageUrl || "") :
        isIntegrityPlacement || isTrustBarPlacement ? "" :
        primaryImage,
      imageUrl:
        isTopCarouselPlacement ? "" :
        isLogoCarouselPlacement ? logoItems.map((l) => l.url).join(";") :
        isShopByCategoryPlacement ? categoryOptions.map((c) => c.imageUrl).filter(Boolean).join(";") :
        isHomeCarosalPlacement ? carosalBanners.map((b) => b.imageUrl).filter(Boolean).join(";") :
        isIntegrityPlacement || isTrustBarPlacement ? "" :
        serializedImageUrl,
      images:
        isTopCarouselPlacement ? [] :
        isLogoCarouselPlacement ? logoItems.map((l) => l.url) :
        isShopByCategoryPlacement ? categoryOptions.map((c) => c.imageUrl).filter(Boolean) :
        isHomeCarosalPlacement ? carosalBanners.map((b) => b.imageUrl).filter(Boolean) :
        isIntegrityPlacement || isTrustBarPlacement ? [] :
        finalImages,
      rawImageUrl:
        isTopCarouselPlacement ? "" :
        isLogoCarouselPlacement ? logoItems.map((l) => l.url).join(";") :
        isShopByCategoryPlacement ? categoryOptions.map((c) => c.imageUrl).filter(Boolean).join(";") :
        isHomeCarosalPlacement ? carosalBanners.map((b) => b.imageUrl).filter(Boolean).join(";") :
        serializedImageUrl,
      customPreview:
        isTopCarouselPlacement ? "" :
        isLogoCarouselPlacement ? (logoItems[0]?.url || "") :
        isShopByCategoryPlacement ? (categoryOptions[0]?.imageUrl || "") :
        isHomeCarosalPlacement ? (carosalBanners[0]?.imageUrl || "") :
        isIntegrityPlacement || isTrustBarPlacement ? "" :
        primaryImage,
      placement: form.placement,
      placementIcon:
        isAuth ? "shield" :
        form.placement.includes("Mobile") ? "mobile" :
        form.placement.includes("Search") ? "search" :
        form.placement.includes("Promo") ? "layout" :
        form.placement.includes("Category") ? "image" :
        isTopCarouselPlacement || isLogoCarouselPlacement ? "repeat" :
        isIntegrityPlacement ? "shield" :
        isTrustBarPlacement ? "award" :
        "monitor",
      startDate: finalStartDate,
      endDate: finalEndDate,
      schedule: scheduleDisplay,
      impressions: activeInitial?.impressions || 0,
      clicks: activeInitial?.clicks || 0,
      ctr: activeInitial?.ctr || 0,
      status: form.status,
      device: form.device,
      sortOrder: isTopCarouselPlacement || isHomeCarosalPlacement || isPromoPlacement || isIntegrityPlacement || isTrustBarPlacement ? 0 : (Number(form.sortOrder) || 0),
      showCountdown: Boolean(form.showCountdown),
      countdownEndsAt: form.showCountdown ? form.countdownEndsAt : null,
    };

    setIsSubmitting(true);
    setSubmitError("");

    const apiPromise = onSave
      ? Promise.resolve(onSave(bannerPayload))
      : activeInitial?.id
      ? adminBannerService.updateBanner(activeInitial.id, mapUiToBannerRequest(bannerPayload))
      : adminBannerService.createBanner(mapUiToBannerRequest(bannerPayload));

    apiPromise
      .then((res) => {
        if (isIntegrityPlacement) {
          return saveHomeContentSection(
            "integrity_pillars",
            fourPillars.map((p) => ({
              icon: p.icon || "shield",
              title: p.title,
              description: p.description,
              tag: p.tag,
              active: p.active !== false,
            }))
          ).then(() => res);
        }
        if (isTrustBarPlacement) {
          return saveHomeContentSection(
            "trust_bar",
            trustItems.map((t, i) => ({
              icon: t.icon || ["truck", "shield", "rotate-ccw", "check"][i % 4],
              title: t.title,
              description: t.description,
              active: true,
            }))
          ).then(() => res);
        }
        if (isInvestmentPlacement) {
          return saveBudgetTiers(
            budgetTiers.map((t, i) => ({
              id: typeof t.id === "number" ? t.id : null,
              label: (t.label || t.title || `Tier ${i + 1}`).trim(),
              minPrice: t.minPrice !== undefined && t.minPrice !== null && t.minPrice !== "" ? Number(t.minPrice) : 0,
              maxPrice: t.maxPrice !== undefined && t.maxPrice !== null && t.maxPrice !== "" ? Number(t.maxPrice) : null,
              sortOrder: i,
              active: t.active !== false,
            }))
          ).then(() => res);
        }
        return res;
      })
      .then((res) => {
        if (onClose) onClose();
        return res;
      })
      .catch((err) => {
        console.error("[BannerModal] API call failed:", err);
        const errMsg =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to save banner. Please check required fields and try again.";
        setSubmitError(errMsg);
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const formContent = (
    <>
      {/* Loading Overlay when fetching full record by ID */}
        {loadingRecord && (
          <div className="absolute inset-0 z-50 bg-white/70 backdrop-blur-[1px] grid place-items-center rounded-xl">
            <div className="flex flex-col items-center gap-2">
              <FiRefreshCw className="animate-spin text-[#0056c3]" size={24} />
              <span className="text-xs font-bold text-[#191b23]">Loading banner details from database...</span>
            </div>
          </div>
        )}
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#ededf8] gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="m-0 text-lg font-extrabold text-[#191b23]">
                {currentInitial || initial ? "Edit Banner" : "Create Banner"}
              </h2>
              {currentInitial && !initial && (
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#eff8ff] text-[#0056c3] border border-[#b2ddff]">
                  Existing Match
                </span>
              )}
            </div>
            <div className="text-[11px] text-[#667085] mt-0.5">
              Configured for storefront placement: <strong>{form.placement}</strong>
              {images.length > 1 && (
                <span className="ml-2 font-bold text-[#0056c3] bg-[#eff6ff] px-2 py-0.5 rounded-full">
                  🎠 {images.length} Slides Carousel
                </span>
              )}
            </div>
          </div>
          <button
            className="w-8 h-8 border border-[#c2c6d5] rounded-lg bg-white grid place-items-center cursor-pointer text-[#191b23] p-0 shrink-0 transition-all duration-200 hover:bg-[#eff6ff] hover:border-[#93c5fd] hover:text-[#0056c3] hover:scale-105 active:scale-105"
            type="button"
            onClick={onClose}
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Banner Already Exists Alert / Quick Switcher */}
        {!currentInitial && !initial && existingMatch && (
          <div className="mt-3.5 p-3 rounded-xl border border-[#fedf89] bg-[#fffaeb] text-[#b54708] flex items-center justify-between gap-3 text-xs shadow-xs animate-in fade-in">
            <div className="flex items-center gap-2.5 min-w-0">
              <FiAlertCircle size={18} className="shrink-0 text-[#f79009]" />
              <div className="flex flex-col min-w-0">
                <span className="font-extrabold truncate">
                  Banner already exists: "{existingMatch.name || existingMatch.title}" ({existingMatch.id})
                </span>
                <span className="text-[11px] text-[#b54708]/85">
                  A banner with this title/placement already exists. Click below to edit it instead of creating a duplicate.
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => switchToEdit(existingMatch)}
              className="px-3 py-1.5 rounded-lg bg-[#b54708] text-white text-xs font-bold hover:bg-[#93370d] cursor-pointer whitespace-nowrap transition-colors shadow-xs"
            >
              Go to Edit Banner →
            </button>
          </div>
        )}

        {/* Existing Banner Loaded Notice */}
        {currentInitial && !initial && (
          <div className="mt-3.5 p-2.5 rounded-xl border border-[#b2ddff] bg-[#eff8ff] text-[#175cd3] flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <FiCheckCircle size={15} className="text-[#0056c3] shrink-0" />
              <span>
                Existing banner <strong>"{currentInitial.name || currentInitial.title}"</strong> ({currentInitial.id}) loaded into edit mode.
              </span>
            </div>
          </div>
        )}

        {/* 1. Placement Selector - Moved to the FRONT / TOP of the modal */}
        <div className="mt-3.5 p-3.5 rounded-xl border border-[#c2c6d5] bg-[#f8faff] flex flex-col gap-2.5 relative z-50 shadow-xs">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-extrabold text-[#191b23] flex items-center gap-1.5">
              <FiLayout size={14} className="text-[#0056c3]" />
              Storefront Placement Option *
            </span>
            <span className={`text-[10.5px] font-extrabold px-2.5 py-0.5 rounded-full border ${fieldConfig.badgeColor}`}>
              {fieldConfig.badgeText}
            </span>
          </div>

          <MasterDropdown
            options={BANNER_PLACEMENT_OPTIONS}
            value={form.placement}
            onChange={handlePlacementChange}
            className="w-full block box-border"
          />

          {/* Placement Quick Fill Presets Bar (Hidden for Top Carousel, Logo Carousel, and Shop by Category) */}
          {Array.isArray(fieldConfig?.presets) && fieldConfig.presets.length > 0 && !isTopCarouselPlacement && !isLogoCarouselPlacement && !isShopByCategoryPlacement && !isHomeCarosalPlacement && (
            <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-[#ededf8] mt-0.5">
              <span className="text-[10px] font-extrabold text-[#667085] uppercase tracking-wider">
                Quick Fill:
              </span>
              {fieldConfig.presets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    update("name", preset.title);
                    if (preset.campaign !== undefined) update("campaign", preset.campaign);
                    if (preset.subtitle !== undefined) update("subtitle", preset.subtitle);
                    if (preset.cta !== undefined) update("ctaText", preset.cta);
                    if (preset.link !== undefined) update("linkUrl", preset.link);
                  }}
                  className="text-[10.5px] font-extrabold text-[#0056c3] bg-white hover:bg-[#eff6ff] hover:border-[#0056c3] border border-[#bfdbfe] px-2.5 py-1 rounded-md cursor-pointer transition-colors shadow-2xs"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ============================================================== */}
        {/* DYNAMIC STOREFRONT MOCKUP PREVIEW SWITCHER                     */}
        {/* Matches Customer side layout for each specific placement       */}
        {/* ============================================================== */}

        {/* 1. AUTH PAGES FORMAT (Sign In, Sign Up, Forgot Password) */}
        {isAuthPlacement && (
          <div className="mt-3.5 mb-2 rounded-[20px] overflow-hidden border border-[#DDE9E4] bg-[#123B3A] text-white p-5 md:p-6 relative shadow-lg">
            <div className="absolute right-3 top-3 text-[9.5px] font-extrabold tracking-wider uppercase text-[#F2E9D8] bg-white/10 border border-[#C7A66A]/30 px-2 py-0.5 rounded backdrop-blur-[2px] flex items-center gap-1">
              <FiShield size={11} className="text-[#C7A66A]" />
              Auth Split Panel · {form.placement}
            </div>

            <div className="flex flex-col gap-2 max-w-full">
              {form.campaign ? (
                <div className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 bg-white/10 border border-[#C7A66A]/40 text-[#C7A66A] text-[10px] font-bold uppercase tracking-wider w-fit">
                  <HiSparkles size={11} />
                  <span>{form.campaign}</span>
                </div>
              ) : null}

              <h3 className="m-0 text-[18px] md:text-[21px] font-extrabold leading-[1.2] text-white whitespace-pre-line tracking-tight">
                {form.name || "The Art of Precision Time. Amihive Watches"}
              </h3>
              <p className="m-0 text-[12px] md:text-[13px] leading-[1.55] text-white/80 font-normal">
                {form.subtitle ||
                  "An elevated editorial marketplace connecting discerning patrons with verified master watchmakers and handcrafted timepieces."}
              </p>

              {/* Inset Creative Image matching Login/Signup */}
              <div className="mt-2.5 w-full h-[150px] md:h-[165px] rounded-[16px] overflow-hidden relative shadow-[0_6px_20px_rgba(0,0,0,0.25)] border border-white/10 bg-[#0c2726]">
                {currentPreviewImage ? (
                  <img
                    src={imgUrl(currentPreviewImage)}
                    alt=""
                    className="w-full h-full object-cover object-center block"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/40 text-xs">
                    Promotional banner image appears here
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. HOME HERO FORMAT (Interactive Sweeping Carousel) */}
        {isHeroPlacement && (
          <div className="mt-3.5 mb-2 rounded-2xl overflow-hidden border border-[#232d42] bg-[#0c1222] text-white relative shadow-xl min-h-[200px] flex flex-col justify-end p-5 select-none">
            {/* Background Carousel Image */}
            {currentPreviewImage ? (
              <img
                src={imgUrl(currentPreviewImage)}
                alt=""
                className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300 pointer-events-none"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-tr from-[#0c1222] via-[#10172f] to-[#1e293b]" />
            )}

            {/* Sweeping Scrim Gradient matching HEROWITHSWEEPINGSTRAPRIBBON */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0c1222]/95 via-[#0c1222]/70 to-[#0c1222]/20 pointer-events-none" />

            {/* Placement Tag Badge */}
            <div className="absolute right-3 top-3 z-20 text-[9.5px] font-extrabold uppercase tracking-wider text-[#d4af37] bg-black/60 border border-[#d4af37]/30 px-2.5 py-0.5 rounded-full backdrop-blur-sm flex items-center gap-1.5">
              <span>Home Carosal Slider</span>
              {images.length > 1 && (
                <span className="text-white/80">· Slide {activeSlide + 1} of {images.length}</span>
              )}
            </div>

            {/* Interactive Carousel Slide Arrows (when multiple images) */}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevSlide}
                  title="Previous slide"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-black/50 hover:bg-black/85 text-white flex items-center justify-center backdrop-blur-sm cursor-pointer transition-all border border-white/20 hover:scale-105"
                >
                  <FiChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  title="Next slide"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-black/50 hover:bg-black/85 text-white flex items-center justify-center backdrop-blur-sm cursor-pointer transition-all border border-white/20 hover:scale-105"
                >
                  <FiChevronRight size={16} />
                </button>
              </>
            )}

            {/* Content Overlay */}
            <div className="relative z-10 flex flex-col items-start gap-1.5 max-w-[85%]">
              {form.campaign ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-extrabold uppercase tracking-widest text-[#d4af37] bg-white/10 border border-[#d4af37]/40 backdrop-blur-sm">
                  <HiSparkles size={11} className="text-[#d4af37]" />
                  {form.campaign}
                </span>
              ) : null}

              <h3 className="m-0 text-base md:text-[20px] font-black text-white leading-tight tracking-tight">
                {form.name || "Precision Crafted. Timelessly Worn."}
              </h3>

              <p className="m-0 text-[11.5px] text-white/80 line-clamp-2 max-w-md font-normal leading-relaxed">
                {form.subtitle || "Automatic and mechanical timepieces assembled by master horologists."}
              </p>

              <div className="flex items-center gap-2 mt-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold bg-white text-[#10172f] px-3.5 py-1 rounded-full shadow">
                  {form.ctaText || "Explore collection"}
                  <FiArrowRight size={12} />
                </span>
                {form.showCountdown && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-[#f59e0b]/20 text-[#fbbf24] border border-[#f59e0b]/40 px-2.5 py-0.5 rounded-full">
                    <FiClock size={11} />
                    Ends: {form.countdownEndsAt ? String(form.countdownEndsAt).split("T")[0] : "Active"}
                  </span>
                )}
              </div>
            </div>

            {/* Interactive Slide Indicator Dots */}
            {images.length > 1 && (
              <div className="relative z-10 flex items-center justify-center gap-1.5 mt-3 pt-2 border-t border-white/10">
                {images.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveSlide(idx);
                    }}
                    className={`h-1.5 rounded-full transition-all cursor-pointer border-0 p-0 ${
                      idx === activeSlide
                        ? "w-6 bg-white shadow-sm"
                        : "w-1.5 bg-white/40 hover:bg-white/70"
                    }`}
                    title={`Slide ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* 3. HOME PROMO FORMAT (Exact Match to Customer-Side HomePromoBanner.jsx) */}
        {isPromoPlacement && (
          <div className="w-full mt-3.5 mb-2">
            <div
              style={{ background: "linear-gradient(135deg, #123B3A 0%, #0D2D2C 50%, #171B1B 100%)" }}
              className="relative rounded-3xl text-white p-6 sm:p-8 md:p-10 shadow-xl overflow-hidden min-h-[220px] flex flex-col justify-between"
            >
              {/* Background image overlay with subtle opacity & dark scrim */}
              {currentPreviewImage && (
                <>
                  <img
                    src={imgUrl(currentPreviewImage)}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover opacity-15 mix-blend-luminosity pointer-events-none transition-opacity duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#123B3A]/90 via-[#0D2D2C]/60 to-[#171B1B]/80 pointer-events-none" />
                </>
              )}
              {/* Glow Orbs */}
              <div className="absolute -right-16 -top-16 w-80 h-80 bg-[#C7A66A]/15 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -left-16 -bottom-16 w-80 h-80 bg-[#34745F]/15 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="max-w-xl">
                  {/* Eyebrow & Countdown Timer Row */}
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 bg-[#F2E9D8]/15 backdrop-blur-md text-[10px] uppercase tracking-widest text-[#C7A66A] font-bold border border-[#C7A66A]/40">
                      <HiSparkles className="text-sm text-[#C7A66A]" />
                      <span>{(form.campaign || "SEASONAL DROP").toUpperCase()}</span>
                    </div>
                    {form.showCountdown && (
                      <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 bg-[#C95F50]/90 text-[11px] font-bold text-white shadow-xs">
                        <FiClock className="text-xs" />
                        Ends: {form.countdownEndsAt ? String(form.countdownEndsAt).split("T")[0] : "Active"}
                      </span>
                    )}
                  </div>

                  {/* Headline */}
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight leading-tight mb-2.5">
                    {form.name || "Curated Value Season"}
                  </h2>

                  {/* Subtitle / Paragraph narrative */}
                  <p className="text-xs sm:text-sm text-white/85 leading-relaxed mb-4 max-w-lg font-normal">
                    {form.subtitle || "Exclusive atelier editions with complimentary insured international dispatch."}
                  </p>

                  {/* Store trust guarantees footer */}
                  <div className="flex flex-wrap items-center gap-4 text-[11px] sm:text-xs text-white/80 font-medium">
                    <span className="flex items-center gap-1.5">
                      <FiTruck className="text-[#C7A66A]" />
                      {form.dispatchText || "Complimentary Atelier Dispatch"}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <FiAward className="text-[#C7A66A]" />
                      {form.conciergeText || "24/7 Dedicated Concierge Support"}
                    </span>
                  </div>
                </div>

                {/* Right side CTA Button */}
                <div className="flex-shrink-0 flex items-center">
                  <div className="inline-flex items-center gap-2.5 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-[#C7A66A] text-[#171B1B] text-xs sm:text-sm uppercase tracking-wider font-bold shadow-xl whitespace-nowrap cursor-pointer transition-transform hover:scale-102">
                    <span>{form.ctaText || "Explore Exclusive Offer"}</span>
                    <FiArrowRight className="text-base sm:text-lg" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4a. SHOP BY CATEGORY (Curated Horological Disciplines Options Grid) */}
        {isShopByCategoryPlacement && (
          <div className="mt-3.5 mb-2 rounded-2xl overflow-hidden border border-[#DDE9E4] bg-[#F7F6F2] text-[#171B1B] p-4 sm:p-5 relative shadow-sm">
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#DDE9E4] flex-wrap gap-2">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#123B3A] block">
                  {form.campaign || "CURATED HOROLOGICAL DISCIPLINES"}
                </span>
                <h3 className="m-0 text-base md:text-xl font-black text-[#171B1B]">
                  {form.name || form.title || "Shop by Category"}
                </h3>
                {form.subtitle && (
                  <p className="m-0 text-[11px] text-[#707776] mt-0.5 max-w-xl">
                    {form.subtitle}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#123B3A] hover:underline cursor-pointer">
                  {form.ctaText || "Explore full roster →"}
                </span>
                <span className="text-[9.5px] font-bold text-[#059669] bg-[#ecfdf5] border border-[#a7f3d0] px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Category Showcase
                </span>
              </div>
            </div>

            {/* Horizontal Scroll Category Disciplines Preview */}
            <div className="flex items-stretch gap-3 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pb-2 pt-1 scroll-smooth">
              {categoryOptions.filter((c) => c.active !== false).map((cat, cIdx) => (
                <div
                  key={cat.id || cIdx}
                  className="min-w-[125px] sm:min-w-[140px] max-w-[160px] shrink-0 flex flex-col items-center text-center p-2.5 rounded-xl bg-white border border-[#DDE9E4] shadow-xs"
                >
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden mb-2 border-2 border-[#DDE9E4] shadow-xs relative bg-white flex-shrink-0">
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                  <h5 className="text-[11.5px] font-bold text-[#171B1B] leading-tight line-clamp-1 m-0">
                    {cat.name}
                  </h5>
                  {cat.description && (
                    <p className="text-[9.5px] text-[#707776] mt-0.5 line-clamp-1 m-0">
                      {cat.description}
                    </p>
                  )}
                  <span className="text-[9px] font-semibold text-[#123B3A] bg-[#123B3A]/10 px-2 py-0.5 rounded-full mt-1.5 inline-block">
                    {cat.count || "Available"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4e. SHOP BY INVESTMENT RANGE (Portfolio Accessibility Tiers Preview) */}
        {isInvestmentPlacement && (
          <div className="mt-3.5 mb-2 rounded-2xl overflow-hidden border border-[#DDE9E4] bg-[#F7F6F2] text-[#171B1B] p-4 sm:p-5 relative shadow-sm">
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#DDE9E4] flex-wrap gap-2">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#123B3A] block">
                  {form.campaign || "PORTFOLIO ACCESSIBILITY"}
                </span>
                <h3 className="m-0 text-base md:text-xl font-black text-[#171B1B]">
                  {form.name || form.title || "Shop By Investment Range"}
                </h3>
                {form.subtitle && (
                  <p className="m-0 text-[11px] text-[#707776] mt-0.5 max-w-xl">
                    {form.subtitle}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#123B3A] hover:underline cursor-pointer">
                  {form.ctaText || "Browse Collection"}
                </span>
                <span className="text-[9.5px] font-bold text-[#123B3A] bg-[#dde9e4] border border-[#b8d1c7] px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Investment Tiers
                </span>
              </div>
            </div>

            {/* Live Tiers Preview */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(budgetTiers.length > 0 ? budgetTiers : DEFAULT_BUDGET_TIERS)
                .filter((t) => t.active !== false)
                .map((tier, tIdx) => {
                  const min = tier.minPrice != null ? tier.minPrice : 0;
                  const max = tier.maxPrice;
                  const kicker = max ? `Tier ${tIdx + 1} (₹${min} – ₹${max})` : `Tier ${tIdx + 1} (₹${min}+)`;
                  const label = tier.label || (max ? `Under ₹${max}` : `₹${min}+`);
                  const count = tier.productCount != null ? `${tier.productCount} pieces` : "Live pieces";
                  return (
                    <div key={tier.id || tIdx} className="bg-white border border-[#DDE9E4] rounded-xl p-3 text-center shadow-xs">
                      <span className="text-[9.5px] font-extrabold uppercase text-[#707776] block mb-0.5">
                        {kicker}
                      </span>
                      <strong className="text-xs sm:text-sm font-bold text-[#171B1B] block">
                        {label}
                      </strong>
                      <span className="text-[10px] text-[#123B3A] font-semibold mt-1 inline-block bg-[#123B3A]/10 px-2 py-0.5 rounded-full">
                        {count} available
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* 5. MOBILE HOME TOP FORMAT (Smartphone Announcement Strip) */}
        {isMobilePlacement && (
          <div className="mt-3.5 mb-2 rounded-2xl overflow-hidden border border-[#10172f]/20 bg-[#f4f5f9] p-4 relative shadow-sm">
            <div className="absolute right-3 top-3 text-[9.5px] font-extrabold uppercase tracking-wider text-[#16a34a] bg-[#f0fdf4] border border-[#16a34a]/30 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <FiSmartphone size={11} className="text-[#16a34a]" />
              Mobile Sticky Strip · Mobile Home Top
            </div>

            <div className="max-w-[340px] mx-auto rounded-[22px] border-4 border-[#10172f] bg-[#10172f] text-white overflow-hidden shadow-md mt-4">
              {/* Phone Status Bar */}
              <div className="flex justify-between items-center px-4 py-1 text-[9px] text-white/70 font-bold border-b border-white/10">
                <span>09:41</span>
                <div className="w-12 h-2.5 rounded-full bg-white/20" />
                <span>5G 100%</span>
              </div>

              {/* Mobile Announcement Strip */}
              <div className="p-3 bg-gradient-to-r from-[#123B3A] to-[#1d2939] flex items-center justify-between gap-2">
                <div className="flex flex-col min-w-0">
                  {form.campaign && (
                    <span className="text-[8.5px] uppercase tracking-wider font-extrabold text-[#d4af37]">
                      {form.campaign}
                    </span>
                  )}
                  <span className="text-[11px] font-black text-white truncate">
                    {form.name || "Mobile Announcement Header"}
                  </span>
                </div>
                <span className="text-[9.5px] font-extrabold bg-[#C7A66A] text-[#123B3A] px-2 py-0.5 rounded-md shrink-0">
                  {form.ctaText || "View"} →
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 6. SEARCH RESULTS TOP FORMAT (Search Page Banner) */}
        {isSearchPlacement && (
          <div className="mt-3.5 mb-2 rounded-2xl overflow-hidden border border-[#c2c6d5] bg-[#f8faff] text-[#191b23] p-4 relative shadow-sm">
            <div className="absolute right-3 top-3 text-[9.5px] font-extrabold uppercase tracking-wider text-[#10172f] bg-[#ededf8] border border-[#c2c6d5] px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <FiSearch size={11} className="text-[#0056c3]" />
              Search Header Banner · Search Results Top
            </div>

            <div className="flex flex-col gap-2 max-w-[85%] mt-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#475467] bg-white border border-[#c2c6d5] px-3 py-1 rounded-lg w-fit shadow-xs">
                <FiSearch size={12} className="text-[#0056c3]" />
                <span>Query: <strong>"{form.campaign || form.name || 'Chronograph'}"</strong></span>
                <span className="text-[#98a2b3] ml-1">(24 results)</span>
              </div>

              <div className="flex items-center gap-3 mt-1">
                <div className="w-16 h-12 rounded-lg overflow-hidden border border-[#c2c6d5] bg-white shrink-0">
                  {currentPreviewImage ? (
                    <img src={imgUrl(currentPreviewImage)} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full grid place-items-center text-gray-300">
                      <FiImage size={14} />
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="m-0 text-sm font-extrabold text-[#10172f]">
                    {form.name || "Featured Result Collection"}
                  </h4>
                  <p className="m-0 text-xs text-[#667085] line-clamp-1">
                    {form.subtitle || "Curated selection matching search terms."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 7. TOP INFINITE CAROUSEL FORMAT (Announcement Marquee matching CustomerHeader) */}
        {isTopCarouselPlacement && (
          <div className="mt-3.5 mb-2 rounded-2xl overflow-hidden border border-[#123B3A] bg-[#0D2D2C] text-[#F7F6F2] p-4 relative shadow-lg">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#123B3A]/80 flex-wrap gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#C7A66A] flex items-center gap-1.5">
                <FiRefreshCw size={12} className="text-[#C7A66A]" />
                Top Announcement Marquee · Infinite Carousel at Top of Page
              </span>
              <span className="text-[9.5px] font-bold text-[#DDE9E4]/70 bg-white/5 border border-white/10 px-2 py-0.5 rounded">
                Storefront Header Ticker ({tickerWords.length} Words)
              </span>
            </div>

            {/* Visual Ticker Strip matching screenshot */}
            <div className="rounded-lg bg-[#071f1e] border border-[#123B3A] py-2 px-3 overflow-hidden relative">
              <div className="flex items-center gap-4 whitespace-nowrap text-[10.5px] font-extrabold tracking-wider uppercase text-[#F7F6F2] overflow-x-auto [scrollbar-width:none]">
                {tickerWords.length > 0 ? (
                  tickerWords.map((seg, sIdx) => {
                    const Icon = getTickerIcon(seg);
                    return (
                      <React.Fragment key={sIdx}>
                        {sIdx > 0 && <span className="text-[#C7A66A]/60 select-none">•</span>}
                        <span className="inline-flex items-center gap-1.5 text-[#F7F6F2]">
                          <Icon size={13} className="text-[#C7A66A] flex-shrink-0" />
                          <span>{seg}</span>
                        </span>
                      </React.Fragment>
                    );
                  })
                ) : (
                  <span className="text-white/40 italic text-xs">
                    No announcement words added yet. Type a word and click &quot;Add Word&quot; below.
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 8. INFINITE LOGO CAROUSEL FORMAT (Brand Partners Infinite Marquee) */}
        {isLogoCarouselPlacement && (
          <div className="mt-3.5 mb-2 rounded-2xl overflow-hidden border border-[#e9ecef] bg-[#f8f9fa] text-[#191b23] p-4 relative shadow-sm">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#e9ecef] flex-wrap gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#10172f] flex items-center gap-1.5">
                <FiRefreshCw size={12} className="text-[#0056c3]" />
                Brand Partners Marquee · Infinite Logo Carousel
              </span>
              <span className="text-[9.5px] font-bold text-[#667085] bg-white border border-[#dfe4ef] px-2 py-0.5 rounded">
                Home Page Brand Marquee ({logoItems.length} Logos)
              </span>
            </div>

            {/* Marquee Preview - Live Storefront Format without background containers */}
            <div
              className="relative w-full overflow-hidden py-3 bg-transparent rounded-xl border border-[#e2e8f0]"
              style={{
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
                maskImage:
                  "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
              }}
            >
              {logoItems.length > 0 ? (
                <div
                  className="flex items-center gap-6 sm:gap-10 py-1 select-none"
                  style={{
                    width: "max-content",
                    animation: "adminPartnerMarquee 22s linear infinite",
                  }}
                >
                  {(Array.isArray(logoItems) ? [...logoItems, ...logoItems, ...logoItems] : []).map((brand, idx) => (
                    brand?.url ? (
                      <div
                        key={idx}
                        className="flex items-center justify-center px-4 sm:px-6 shrink-0 transition-transform duration-200 hover:scale-105"
                      >
                        <img
                          src={imgUrl(brand.url)}
                          alt={`Logo ${logoItems.length ? (idx % logoItems.length) + 1 : idx + 1}`}
                          className="h-8 sm:h-9 w-auto max-w-[130px] sm:max-w-[150px] object-contain mix-blend-multiply"
                          onError={(e) => {
                            e.currentTarget.style.opacity = "0.3";
                          }}
                        />
                      </div>
                    ) : null
                  ))}
                </div>
              ) : (
                <div className="text-gray-400 italic text-xs py-3 text-center">
                  No logos added yet. Upload or add a PNG / SVG logo below.
                </div>
              )}
            </div>
          </div>
        )}

        {/* 9. FOUR PILLARS OF MATERIAL INTEGRITY (Standard of Authenticity Triptych) */}
        {isIntegrityPlacement && (
          <div className="mt-3.5 mb-2 rounded-2xl overflow-hidden border border-[#DDE9E4] bg-[#F7F6F2] text-[#171B1B] p-4 sm:p-5 relative shadow-sm">
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#DDE9E4] flex-wrap gap-2">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#123B3A] block">
                  {form.campaign || "STANDARD OF AUTHENTICITY"}
                </span>
                <h3 className="m-0 text-base md:text-lg font-black text-[#171B1B]">
                  {form.name || "Four Pillars of Material Integrity"}
                </h3>
              </div>
              <span className="text-[9.5px] font-bold text-[#123B3A] bg-[#DDE9E4] px-2.5 py-1 rounded-full uppercase tracking-wider">
                Home Page Section
              </span>
            </div>

            <p className="m-0 text-[11.5px] text-[#707776] mb-3 leading-relaxed">
              {form.subtitle || "Every timepiece is authenticated and inspected across four horological benchmarks."}
            </p>

            {/* 4 Pillars Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              {fourPillars.filter((p) => p.active !== false).map((p, idx) => {
                const iconMap = {
                  shield: FiShield,
                  award: FiAward,
                  zap: FiZap,
                  "check-circle": FiCheckCircle,
                  check: FiCheck,
                  truck: FiTruck,
                };
                const Icon = iconMap[String(p.icon || "").toLowerCase()] || (idx % 4 === 0 ? FiShield : idx % 4 === 1 ? FiAward : idx % 4 === 2 ? FiZap : FiCheckCircle);
                const bg = idx % 4 === 0 ? "bg-[#DDE9E4] text-[#123B3A]" : idx % 4 === 1 ? "bg-[#F2E9D8] text-[#C7A66A]" : idx % 4 === 2 ? "bg-[#E8E2EE] text-[#123B3A]" : "bg-[#DCE8EE] text-[#123B3A]";
                const tagColor = idx % 4 === 1 ? "text-[#C7A66A]" : "text-[#123B3A]";
                return (
                  <div key={p.id || idx} className="bg-white border border-[#DDE9E4] rounded-xl p-3 shadow-xs flex flex-col justify-between">
                    <div className={`w-8 h-8 rounded-lg ${bg} grid place-items-center mb-2`}>
                      <Icon size={16} />
                    </div>
                    <div>
                      <h5 className="m-0 text-[12px] font-bold text-[#171B1B]">{p.title}</h5>
                      <div className={`text-[9.5px] font-bold uppercase tracking-wider ${tagColor} mt-0.5`}>{p.tag}</div>
                      <p className="m-0 text-[10px] text-[#707776] mt-1 line-clamp-2 leading-tight">{p.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 10. BELOW FOUR PILLARS TRUST BAR (Guarantees Bar matching PRODUCTINTEGRITYTRIPTYCH) */}
        {isTrustBarPlacement && (
          <div className="mt-3.5 mb-2 rounded-2xl overflow-hidden border border-[#DDE9E4] bg-[#F7F6F2] text-[#171B1B] p-4 sm:p-5 relative shadow-sm">
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#DDE9E4] flex-wrap gap-2">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#123B3A] block">
                  BELOW FOUR PILLARS
                </span>
                <h3 className="m-0 text-base md:text-lg font-black text-[#171B1B]">
                  Storefront Trust Guarantees Bar
                </h3>
              </div>
              <span className="text-[9.5px] font-bold text-[#123B3A] bg-[#DDE9E4] px-2.5 py-1 rounded-full uppercase tracking-wider">
                Trust Bar
              </span>
            </div>

            {/* 4 Trust Badges Grid matching the prompt exactly */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-white border border-[#DDE9E4] rounded-xl p-4 shadow-xs">
              {trustItems.map((item, idx) => {
                const Icon = idx === 0 ? FiTruck : idx === 1 ? FiShield : idx === 2 ? FiRotateCcw : FiCheck;
                return (
                  <div key={item.id || idx} className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#123B3A]/10 text-[#123B3A] grid place-items-center shrink-0 mt-0.5">
                      <Icon size={15} />
                    </div>
                    <div>
                      <div className="text-[11.5px] font-bold text-[#171B1B] leading-snug">{item.title}</div>
                      <div className="text-[10px] text-[#707776] mt-0.5 leading-tight">{item.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* BANNER FORM FIELDS - ADAPTIVE TO PLACEMENT TYPE                */}
        {/* ============================================================== */}

        <div className="grid grid-cols-2 max-md:grid-cols-1 gap-3 max-md:gap-2.5 mt-3">
          {isLogoCarouselPlacement ? (
            <>
              {/* Brand Logos / Partners Manager ("remove brand name, keep only png / upload png/svg button") */}
              <div className="col-span-2 max-md:col-span-1 p-4 rounded-xl border-2 border-[#0056c3]/30 bg-[#f8faff] flex flex-col gap-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex flex-col">
                    <span className="text-xs font-extrabold text-[#10172f] flex items-center gap-1.5">
                      <FiRefreshCw size={14} className="text-[#0056c3]" />
                      Partner Logos Marquee ({logoItems.length}) *
                    </span>
                    <span className="text-[11px] text-[#4a5568]">
                      Add individual partner logos (PNG or SVG format) displayed continuously in the infinite logos marquee.
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setLogoItems(DEFAULT_LOGO_ITEMS);
                        syncImages(DEFAULT_LOGO_ITEMS.map((l) => l.url));
                      }}
                      className="text-[10px] font-bold text-[#0056c3] bg-white hover:bg-[#eff6ff] border border-[#bfdbfe] px-2 py-0.5 rounded cursor-pointer transition-colors"
                      title="Reset to 7 standard transparent logos"
                    >
                      Reset 7 Standard Logos
                    </button>
                    {logoItems.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setLogoItems([]);
                          syncImages([]);
                        }}
                        className="text-[10px] font-bold text-[#b42318] bg-white hover:bg-[#fef3f2] border border-[#fecdca] px-2 py-0.5 rounded cursor-pointer transition-colors"
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                </div>

                {/* Add a Logo Input Row (Paste PNG/SVG URL or Upload PNG/SVG Button) */}
                <div className="p-3.5 rounded-lg bg-white border border-[#d0d7e8] flex flex-col gap-2.5 shadow-2xs">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-[11px] font-extrabold text-[#10172f] uppercase tracking-wider flex items-center gap-1.5">
                      <FiPlus size={13} className="text-[#0056c3]" />
                      Add Logo (PNG or SVG Only)
                    </span>
                    <span className="text-[9.5px] font-bold text-[#0056c3] bg-[#eff6ff] px-2 py-0.5 rounded border border-[#bfdbfe]">
                      PNG / SVG Format
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="flex-1 flex gap-1.5">
                      <input
                        value={newLogoUrl}
                        onChange={(e) => setNewLogoUrl(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddLogo();
                          }
                        }}
                        placeholder="Paste PNG or SVG logo URL or path (e.g. /images/brands/omega.png)..."
                        className="flex-1 border border-[#cbd5e1] rounded-lg bg-white outline-none text-[12px] px-3 h-9 font-inherit box-border focus:border-[#0056c3]"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddLogo()}
                        disabled={!newLogoUrl.trim()}
                        className={`h-9 px-3.5 rounded-lg text-xs font-bold border-0 cursor-pointer transition-colors flex items-center gap-1.5 shrink-0 ${
                          newLogoUrl.trim()
                            ? "bg-[#0056c3] hover:bg-[#0047a4] text-white shadow-xs"
                            : "bg-gray-100 text-gray-400 cursor-not-allowed"
                        }`}
                      >
                        <FiPlus size={14} /> Add
                      </button>
                    </div>

                    <input
                      type="file"
                      ref={fileRef}
                      accept="image/*,.png,.jpg,.jpeg,.webp,.gif,.svg,.avif,.bmp"
                      multiple
                      onChange={handleLogoFiles}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileRef.current && fileRef.current.click()}
                      className="h-9 px-4 rounded-lg bg-[#0056c3] hover:bg-[#0047a4] text-white text-xs font-bold border-0 flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-xs shrink-0"
                      title="Upload PNG or SVG logo files from your device"
                    >
                      <FiImage size={14} /> Upload PNG / SVG
                    </button>
                  </div>
                </div>

                {/* Quick Add Logo Presets */}
                <div className="flex flex-col gap-1 mt-0.5">
                  <span className="text-[10px] font-bold text-[#4a5568] uppercase tracking-wider">
                    Quick Add Sample Logos:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: "Rolex", url: "/images/brands/rolex.svg" },
                      { label: "Fastrack", url: "/images/brands/fastrack.svg" },
                      { label: "Omega", url: "/images/brands/omega.svg" },
                      { label: "Casio", url: "/images/brands/casio.svg" },
                      { label: "Titan", url: "/images/brands/titan.svg" },
                      { label: "TAG Heuer", url: "/images/brands/tagheuer.svg" },
                      { label: "G-SHOCK", url: "/images/brands/gshock.svg" },
                    ].map((presetBrand, bIdx) => {
                      const alreadyAdded = logoItems.some((l) => l.url === presetBrand.url);
                      return (
                        <button
                          key={bIdx}
                          type="button"
                          disabled={alreadyAdded}
                          onClick={() => handleAddLogo(presetBrand.url)}
                          className={`text-[10.5px] font-semibold px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                            alreadyAdded
                              ? "bg-[#e2e8f0] text-[#94a3b8] border-[#cbd5e1] cursor-not-allowed opacity-60"
                              : "bg-white text-[#0056c3] border-[#bfdbfe] hover:bg-[#eff6ff] hover:border-[#0056c3]"
                          }`}
                        >
                          {alreadyAdded ? `✓ ${presetBrand.label}` : `+ ${presetBrand.label}`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Active Logos Marquee Sequence List */}
                <div className="flex flex-col gap-2 mt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#10172f]">
                      Active Logos Sequence ({logoItems.length} {logoItems.length === 1 ? "logo" : "logos"}):
                    </span>
                    <span className="text-[10px] text-[#667085]">
                      Use arrows to reorder logos in the infinite carousel
                    </span>
                  </div>

                  {logoItems.length === 0 ? (
                    <div className="p-4 rounded-lg bg-white border border-dashed border-[#cbd5e1] text-center text-[#667085] text-xs">
                      No logos added yet. Click <strong>&quot;Upload PNG / SVG&quot;</strong> or enter a URL above.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      {(Array.isArray(logoItems) ? logoItems : []).map((brand, lIdx) => {
                        const urlStr = String(brand?.url || "");
                        const isSvg = urlStr.toLowerCase().includes(".svg") || urlStr.startsWith("data:image/svg");
                        const extMatch = urlStr.split("#")[0].split("?")[0].match(/\.([a-z0-9]+)$/i);
                        const fileTag = isSvg ? "SVG" : (extMatch ? extMatch[1].toUpperCase() : "IMG");
                        return (
                          <div
                            key={lIdx}
                            className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-white border border-[#dfe4ef] hover:border-[#0056c3]/40 transition-colors shadow-2xs"
                          >
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <span className="w-5 h-5 rounded-full bg-[#eff6ff] text-[#0056c3] text-[10px] font-black grid place-items-center shrink-0">
                                {lIdx + 1}
                              </span>

                              {/* Transparent Checkerboard Thumbnail */}
                              <div
                                className="w-16 h-10 rounded-md border border-[#e2e8f0] grid place-items-center p-1 overflow-hidden shrink-0"
                                style={{
                                  background: "repeating-conic-gradient(#f1f5f9 0% 25%, #ffffff 0% 50%) 50% / 8px 8px",
                                }}
                              >
                                <img
                                  src={imgUrl(brand.url)}
                                  alt={`Logo ${lIdx + 1}`}
                                  className="max-h-full max-w-full object-contain"
                                  onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                  }}
                                />
                              </div>

                              <div className="flex flex-col min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[12px] font-bold text-[#10172f] truncate">
                                    Logo #{lIdx + 1}
                                  </span>
                                  <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded border ${
                                    isSvg
                                      ? "bg-[#fef3c7] text-[#92400e] border-[#fde68a]"
                                      : "bg-[#eff6ff] text-[#0056c3] border-[#bfdbfe]"
                                  }`}>
                                    {isSvg ? "SVG" : "PNG"}
                                  </span>
                                </div>
                                <span className="text-[10px] text-[#667085] truncate font-mono">
                                  {brand.url.startsWith("data:") ? `Uploaded File (${(brand.url.length / 1024).toFixed(1)} KB)` : brand.url}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                disabled={lIdx === 0}
                                onClick={() => handleMoveLogo(lIdx, lIdx - 1)}
                                className={`w-6 h-6 rounded border grid place-items-center transition-colors cursor-pointer ${
                                  lIdx === 0
                                    ? "opacity-30 cursor-not-allowed border-gray-200 text-gray-400"
                                    : "border-gray-200 text-gray-600 hover:bg-[#eff6ff] hover:border-[#0056c3] hover:text-[#0056c3]"
                                }`}
                                title="Move Up"
                              >
                                <FiArrowUp size={11} />
                              </button>
                              <button
                                type="button"
                                disabled={lIdx === logoItems.length - 1}
                                onClick={() => handleMoveLogo(lIdx, lIdx + 1)}
                                className={`w-6 h-6 rounded border grid place-items-center transition-colors cursor-pointer ${
                                  lIdx === logoItems.length - 1
                                    ? "opacity-30 cursor-not-allowed border-gray-200 text-gray-400"
                                    : "border-gray-200 text-gray-600 hover:bg-[#eff6ff] hover:border-[#0056c3] hover:text-[#0056c3]"
                                }`}
                                title="Move Down"
                              >
                                <FiArrowDown size={11} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveLogo(lIdx)}
                                className="w-6 h-6 rounded border border-[#fee2e2] bg-[#fef2f2] text-[#dc2626] hover:bg-[#fee2e2] grid place-items-center cursor-pointer transition-colors"
                                title="Remove Logo"
                              >
                                <FiTrash2 size={11} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Target Device */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-bold text-[#191b23]">Target Device</span>
                <MasterDropdown
                  options={["All", "Desktop", "Mobile"]}
                  value={form.device}
                  onChange={(val) => update("device", val)}
                  className="w-full block box-border"
                />
              </label>

              {/* Publication Status */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-bold text-[#191b23]">Status</span>
                <MasterDropdown
                  options={["Active", "Scheduled", "Archived"]}
                  value={form.status}
                  onChange={(val) => update("status", val)}
                  className="w-full block box-border"
                />
              </label>
            </>
          ) : isTopCarouselPlacement ? (
            <>
              {/* Words / Phrases Manager */}
              <div className="col-span-2 max-md:col-span-1 p-4 rounded-xl border-2 border-[#123B3A]/30 bg-[#f4f8f7] flex flex-col gap-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex flex-col">
                    <span className="text-xs font-extrabold text-[#0D2D2C] flex items-center gap-1.5">
                      <FiRefreshCw size={14} className="text-[#123B3A]" />
                      Top Marquee Words & Guarantee Messages ({tickerWords.length}) *
                    </span>
                    <span className="text-[11px] text-[#4a5568]">
                      Add individual words or guarantee phrases that loop continuously in the storefront announcement marquee.
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setTickerWords(DEFAULT_TICKER_WORDS);
                        update("name", DEFAULT_TICKER_WORDS.join(" • "));
                      }}
                      className="text-[10px] font-bold text-[#123B3A] bg-white hover:bg-[#e6f0ee] border border-[#b8d5cf] px-2 py-0.5 rounded cursor-pointer transition-colors"
                      title="Reset to the 5 standard storefront guarantees"
                    >
                      Reset 5 Standard Words
                    </button>
                    {tickerWords.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setTickerWords([]);
                          update("name", "");
                        }}
                        className="text-[10px] font-bold text-[#b42318] bg-white hover:bg-[#fef3f2] border border-[#fecdca] px-2 py-0.5 rounded cursor-pointer transition-colors"
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                </div>

                {/* Add a Word Input Row */}
                <div className="flex gap-2 max-md:flex-col">
                  <div className="flex-1 flex gap-1.5">
                    <input
                      value={newWordInput}
                      onChange={(e) => setNewWordInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddWord();
                        }
                      }}
                      placeholder="Type a word or message (e.g. FREE DELIVERY ABOVE ₹1,499) and click Add Word..."
                      className="flex-1 border border-[#b8d5cf] rounded-lg bg-white outline-none text-[12.5px] px-3 h-10 font-inherit box-border focus:border-[#123B3A]"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddWord()}
                      className="h-10 px-4 rounded-lg bg-[#123B3A] hover:bg-[#0D2D2C] text-white text-xs font-bold border-0 cursor-pointer transition-colors shrink-0 flex items-center gap-1.5"
                    >
                      <FiPlus size={15} /> Add Word
                    </button>
                  </div>
                </div>

                {/* Quick Add Word Presets */}
                <div className="flex flex-col gap-1 mt-1">
                  <span className="text-[10px] font-bold text-[#4a5568] uppercase tracking-wider">
                    Quick Add Words:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: "🚚 FREE DELIVERY ABOVE ₹1,499", word: "FREE DELIVERY ABOVE ₹1,499" },
                      { label: "🔄 EASY 7-DAY RETURNS", word: "EASY 7-DAY RETURNS" },
                      { label: "🛡️ VERIFIED AUTHENTIC CRAFT", word: "VERIFIED AUTHENTIC CRAFT" },
                      { label: "🏆 ATELIER CERTIFIED", word: "ATELIER CERTIFIED" },
                      { label: "⏱️ 48H EXPRESS DISPATCH", word: "48H EXPRESS DISPATCH" },
                      { label: "🔒 SECURE ENCRYPTED CHECKOUT", word: "SECURE ENCRYPTED CHECKOUT" },
                      { label: "📜 SERIALIZED LEDGER CERTIFICATE", word: "SERIALIZED LEDGER CERTIFICATE" },
                      { label: "📦 COMPLIMENTARY INSURED SHIPPING", word: "COMPLIMENTARY INSURED SHIPPING" },
                    ].map((presetItem, pIdx) => {
                      const alreadyAdded = tickerWords.includes(presetItem.word);
                      return (
                        <button
                          key={pIdx}
                          type="button"
                          disabled={alreadyAdded}
                          onClick={() => handleAddWord(presetItem.word)}
                          className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full border transition-colors cursor-pointer ${
                            alreadyAdded
                              ? "bg-[#e2e8f0] text-[#94a3b8] border-[#cbd5e1] cursor-not-allowed opacity-60"
                              : "bg-white text-[#123B3A] border-[#b8d5cf] hover:bg-[#e6f0ee] hover:border-[#123B3A]"
                          }`}
                        >
                          {alreadyAdded ? `✓ ${presetItem.label}` : `+ ${presetItem.label}`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Words Sequence Cards */}
                <div className="flex flex-col gap-2 mt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#10172f]">
                      Active Marquee Sequence ({tickerWords.length} words):
                    </span>
                    <span className="text-[10px] text-[#667085]">
                      Use arrows to reorder • Double click or click pencil to edit
                    </span>
                  </div>

                  {tickerWords.length === 0 ? (
                    <div className="p-4 rounded-lg bg-white border border-dashed border-[#b8d5cf] text-center text-[#667085] text-xs">
                      No words added yet. Type a word above and click <strong>&quot;Add Word&quot;</strong> or click any of the quick-add buttons.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      {tickerWords.map((word, wIdx) => {
                        const Icon = getTickerIcon(word);
                        const isEditing = editingWordIndex === wIdx;

                        return (
                          <div
                            key={wIdx}
                            className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-white border border-[#dfe7e5] hover:border-[#123B3A]/40 transition-colors shadow-2xs"
                          >
                            <div className="flex items-center gap-2.5 flex-1 min-w-0">
                              <span className="w-5 h-5 rounded-full bg-[#123B3A]/10 text-[#123B3A] text-[10px] font-black grid place-items-center shrink-0">
                                {wIdx + 1}
                              </span>
                              <div className="w-6 h-6 rounded bg-[#071f1e] text-[#C7A66A] grid place-items-center shrink-0">
                                <Icon size={12} />
                              </div>

                              {isEditing ? (
                                <div className="flex items-center gap-1.5 flex-1">
                                  <input
                                    autoFocus
                                    value={editingWordText}
                                    onChange={(e) => setEditingWordText(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") {
                                        e.preventDefault();
                                        handleSaveEditWord(wIdx);
                                      } else if (e.key === "Escape") {
                                        setEditingWordIndex(-1);
                                      }
                                    }}
                                    className="flex-1 border border-[#123B3A] rounded px-2 py-1 text-xs font-bold text-[#10172f] outline-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleSaveEditWord(wIdx)}
                                    className="px-2 py-1 rounded bg-[#123B3A] text-white text-[10.5px] font-bold cursor-pointer"
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingWordIndex(-1)}
                                    className="px-2 py-1 rounded bg-gray-200 text-gray-700 text-[10.5px] font-bold cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <span
                                  onDoubleClick={() => handleStartEditWord(wIdx)}
                                  className="text-[12.5px] font-bold text-[#10172f] truncate cursor-pointer hover:text-[#123B3A]"
                                  title="Double click to edit word"
                                >
                                  {word}
                                </span>
                              )}
                            </div>

                            {!isEditing && (
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  disabled={wIdx === 0}
                                  onClick={() => handleMoveWord(wIdx, wIdx - 1)}
                                  className={`w-6 h-6 rounded border grid place-items-center transition-colors cursor-pointer ${
                                    wIdx === 0
                                      ? "opacity-30 cursor-not-allowed border-gray-200 text-gray-400"
                                      : "border-gray-200 text-gray-600 hover:bg-[#f0fdf9] hover:border-[#123B3A] hover:text-[#123B3A]"
                                  }`}
                                  title="Move Up"
                                >
                                  <FiArrowUp size={11} />
                                </button>
                                <button
                                  type="button"
                                  disabled={wIdx === tickerWords.length - 1}
                                  onClick={() => handleMoveWord(wIdx, wIdx + 1)}
                                  className={`w-6 h-6 rounded border grid place-items-center transition-colors cursor-pointer ${
                                    wIdx === tickerWords.length - 1
                                      ? "opacity-30 cursor-not-allowed border-gray-200 text-gray-400"
                                      : "border-gray-200 text-gray-600 hover:bg-[#f0fdf9] hover:border-[#123B3A] hover:text-[#123B3A]"
                                  }`}
                                  title="Move Down"
                                >
                                  <FiArrowDown size={11} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleStartEditWord(wIdx)}
                                  className="w-6 h-6 rounded border border-gray-200 text-gray-600 hover:bg-[#f0fdf9] hover:border-[#123B3A] hover:text-[#123B3A] grid place-items-center cursor-pointer transition-colors"
                                  title="Edit Word"
                                >
                                  <FiEdit2 size={11} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveWord(wIdx)}
                                  className="w-6 h-6 rounded border border-[#fee2e2] bg-[#fef2f2] text-[#dc2626] hover:bg-[#fee2e2] grid place-items-center cursor-pointer transition-colors"
                                  title="Remove Word"
                                >
                                  <FiTrash2 size={11} />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Target Device */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-bold text-[#191b23]">Target Device</span>
                <MasterDropdown
                  options={["All", "Desktop", "Mobile"]}
                  value={form.device}
                  onChange={(val) => update("device", val)}
                  className="w-full block box-border"
                />
              </label>

              {/* Publication Status */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-bold text-[#191b23]">Status</span>
                <MasterDropdown
                  options={["Active", "Scheduled", "Archived"]}
                  value={form.status}
                  onChange={(val) => update("status", val)}
                  className="w-full block box-border"
                />
              </label>
            </>
          ) : (
            <>
              {/* 2. Banner Title / Headline (for all banners except Shop by Category) */}
              {!isShopByCategoryPlacement && !isHomeCarosalPlacement && !isIntegrityPlacement && !isTrustBarPlacement && (
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-[#191b23] flex items-center justify-between">
                    <span>{fieldConfig.titleLabel}</span>
                  </span>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => update("name", e.target.value)}
                    placeholder={fieldConfig.titlePlaceholder}
                    className="w-full border border-[#c2c6d5] rounded-lg bg-white outline-none text-[12.5px] px-3 h-10 font-inherit box-border transition-colors duration-180 focus:border-[#fd661d]"
                  />
                  {fieldConfig.titleHelp && (
                    <span className="text-[10.5px] text-[#667085] leading-tight">
                      {fieldConfig.titleHelp}
                    </span>
                  )}
                </label>
              )}

              {/* 3. Campaign / Category Tag (Hidden for Auth and Shop by Category) */}
              {!isAuthPlacement && !isShopByCategoryPlacement && !isHomeCarosalPlacement && !isIntegrityPlacement && !isTrustBarPlacement && (
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-[#191b23]">{fieldConfig.campaignLabel}</span>
                  <input
                    value={form.campaign}
                    onChange={(e) => update("campaign", e.target.value)}
                    placeholder={fieldConfig.campaignPlaceholder}
                    className="w-full border border-[#c2c6d5] rounded-lg bg-white outline-none text-[12.5px] px-3 h-10 font-inherit box-border transition-colors duration-180 focus:border-[#fd661d]"
                  />
                </label>
              )}

              {/* 4. Subtitle / Narrative Description (Hidden for Mobile Top and Shop by Category) */}
              {!isMobilePlacement && !isShopByCategoryPlacement && !isHomeCarosalPlacement && !isIntegrityPlacement && !isTrustBarPlacement && (
                <label className="col-span-2 max-md:col-span-1 flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-[#191b23]">{fieldConfig.subtitleLabel}</span>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={form.subtitle}
                    onChange={(e) => update("subtitle", e.target.value)}
                    placeholder={fieldConfig.subtitlePlaceholder}
                    className="w-full border border-[#c2c6d5] rounded-lg bg-white outline-none text-[12.5px] p-2.5 font-inherit box-border transition-colors duration-180 focus:border-[#fd661d] resize-none"
                  />
                </label>
              )}

              {/* 5. CTA Button Text (Only for Hero, Promo, Category, Mobile - Hidden for Shop by Category) */}
              {!isAuthPlacement && !isIntegrityPlacement && !isTrustBarPlacement && !isSearchPlacement && !isShopByCategoryPlacement && !isHomeCarosalPlacement && (
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-[#191b23]">{fieldConfig.ctaLabel}</span>
                  <input
                    maxLength={60}
                    value={form.ctaText}
                    onChange={(e) => update("ctaText", e.target.value)}
                    placeholder={fieldConfig.ctaPlaceholder}
                    className="w-full border border-[#c2c6d5] rounded-lg bg-white outline-none text-[12.5px] px-3 h-10 font-inherit box-border transition-colors duration-180 focus:border-[#fd661d]"
                  />
                </label>
              )}

              {/* 6. Link URL (Only for Hero, Promo, Category, Search, Trust Bar - Hidden for Auth, Integrity, Shop by Category, Mobile) */}
              {!isAuthPlacement && !isIntegrityPlacement && !isShopByCategoryPlacement && !isMobilePlacement && !isHomeCarosalPlacement && (
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-[#191b23]">{fieldConfig.linkLabel}</span>
                  <input
                    value={form.linkUrl}
                    onChange={(e) => update("linkUrl", e.target.value)}
                    placeholder={fieldConfig.linkPlaceholder}
                    className="w-full border border-[#c2c6d5] rounded-lg bg-white outline-none text-[12.5px] px-3 h-10 font-inherit box-border transition-colors duration-180 focus:border-[#fd661d]"
                  />
                </label>
              )}

              {/* Dedicated Trust Footer Fields for Home Promo */}
              {isPromoPlacement && (
                <>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-bold text-[#191b23] flex items-center gap-1.5">
                      <FiTruck className="text-[#fd661d]" size={14} />
                      Free Dispatch Text
                    </span>
                    <input
                      value={form.dispatchText}
                      onChange={(e) => update("dispatchText", e.target.value)}
                      placeholder="e.g. Free Dispatch Above ₹1,499"
                      className="w-full border border-[#c2c6d5] rounded-lg bg-white outline-none text-[12.5px] px-3 h-10 font-inherit box-border transition-colors duration-180 focus:border-[#fd661d]"
                    />
                    <span className="text-[10px] text-[#667085]">
                      Headline shown beside the truck icon in the promo ribbon trust footer.
                    </span>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-bold text-[#191b23] flex items-center gap-1.5">
                      <FiAward className="text-[#fd661d]" size={14} />
                      Concierge Contact Text
                    </span>
                    <input
                      value={form.conciergeText}
                      onChange={(e) => update("conciergeText", e.target.value)}
                      placeholder="e.g. 24/7 Dedicated Concierge Support"
                      className="w-full border border-[#c2c6d5] rounded-lg bg-white outline-none text-[12.5px] px-3 h-10 font-inherit box-border transition-colors duration-180 focus:border-[#fd661d]"
                    />
                    <span className="text-[10px] text-[#667085]">
                      Concierge contact details shown beside the award icon in the ribbon footer.
                    </span>
                  </label>
                </>
              )}

              {/* 7. Target Device */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-bold text-[#191b23]">Target Device</span>
                <MasterDropdown
                  options={["All", "Desktop", "Mobile"]}
                  value={form.device}
                  onChange={(val) => update("device", val)}
                  className="w-full block box-border"
                />
              </label>

              {/* 8. Publication Status */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-bold text-[#191b23]">Status</span>
                <MasterDropdown
                  options={["Active", "Scheduled", "Archived"]}
                  value={form.status}
                  onChange={(val) => update("status", val)}
                  className="w-full block box-border"
                />
              </label>

              {/* 9. Sort Order (Hidden for Auth and Shop by Category) */}
              {!isAuthPlacement && !isShopByCategoryPlacement && !isHomeCarosalPlacement && !isPromoPlacement && !isIntegrityPlacement && !isTrustBarPlacement && (
                <label className="col-span-2 max-md:col-span-1 flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-[#191b23]">Sort Priority Order</span>
                  <input
                    type="number"
                    min={0}
                    value={form.sortOrder}
                    onChange={(e) => update("sortOrder", e.target.value)}
                    placeholder="0"
                    className="w-full border border-[#c2c6d5] rounded-lg bg-white outline-none text-[12.5px] px-3 h-10 font-inherit box-border transition-colors duration-180 focus:border-[#fd661d]"
                  />
                </label>
              )}

              {/* 10. Schedule & Display Duration (Hidden for Auth and Shop by Category) */}
              {!isAuthPlacement && !isShopByCategoryPlacement && !isInvestmentPlacement && !isHomeCarosalPlacement && !isIntegrityPlacement && !isTrustBarPlacement && (
                <div className="col-span-2 max-md:col-span-1 flex flex-col gap-2 p-3 rounded-lg border border-[#ededf8] bg-[#f8faff]">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs font-bold text-[#191b23]">Schedule & Display Duration</span>
                    <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-bold text-[#0056c3] bg-white border border-[#bfdbfe] hover:bg-[#eff6ff] px-2.5 py-1 rounded-md shadow-xs transition-colors">
                      <input
                        type="checkbox"
                        checked={noLimit}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setNoLimit(checked);
                          if (checked) {
                            update("scheduleStart", "");
                            update("scheduleEnd", "");
                          }
                        }}
                        className="accent-[#0056c3] w-3.5 h-3.5 cursor-pointer"
                      />
                      <span>♾️ No Limit (Always Active)</span>
                    </label>
                  </div>

                  {noLimit ? (
                    <div className="flex items-center gap-2 p-2.5 rounded-md bg-white border border-[#d1e9ff] text-[11.5px] text-[#0056c3] font-medium">
                      <span className="font-black text-sm">✓</span>
                      <span>
                        <strong>No time limit:</strong> This banner will run continuously on the storefront without any start or end date restrictions.
                      </span>
                      <button
                        type="button"
                        onClick={() => setNoLimit(false)}
                        className="ml-auto text-[10.5px] font-extrabold text-[#0056c3] hover:underline cursor-pointer border-0 bg-transparent p-0 shrink-0"
                      >
                        Set Schedule Dates
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 max-[440px]:grid-cols-1 gap-2 mt-0.5">
                      <div>
                        <div className="flex items-center justify-between text-[10.5px] text-[#667085] font-semibold mb-1">
                          <span>Start Date</span>
                          {form.scheduleStart && (
                            <button
                              type="button"
                              onClick={() => update("scheduleStart", "")}
                              className="text-[9.5px] text-[#d92d20] hover:underline cursor-pointer bg-transparent border-0 p-0"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        <MasterDatePicker
                          singleDate
                          value={form.scheduleStart}
                          onChange={(v) => update("scheduleStart", v)}
                          placeholder="e.g. 2026-11-01"
                          className="w-full"
                        />
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-[10.5px] text-[#667085] font-semibold mb-1">
                          <span>End Date</span>
                          {form.scheduleEnd && (
                            <button
                              type="button"
                              onClick={() => update("scheduleEnd", "")}
                              className="text-[9.5px] text-[#d92d20] hover:underline cursor-pointer bg-transparent border-0 p-0"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        <MasterDatePicker
                          singleDate
                          value={form.scheduleEnd}
                          onChange={(v) => update("scheduleEnd", v)}
                          placeholder="e.g. 2026-11-30"
                          className="w-full"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Countdown timer toggle (Supported on Home Promo) */}
              {fieldConfig.allowCountdown && (
                <div className="col-span-2 max-md:col-span-1 p-3 rounded-lg border border-[#ededf8] bg-[#f8faff] flex flex-col gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.showCountdown}
                      onChange={(e) => update("showCountdown", e.target.checked)}
                      className="accent-[#0056c3] w-4 h-4 cursor-pointer"
                    />
                    <span className="text-xs font-bold text-[#191b23]">Enable Countdown Timer on storefront</span>
                  </label>
                  {form.showCountdown && (
                    <label className="flex flex-col gap-1 mt-1">
                      <span className="text-[11px] font-semibold text-[#667085]">
                        Countdown Ends At (e.g. 2026-11-30T23:59:59) *
                      </span>
                      <input
                        type="datetime-local"
                        value={form.countdownEndsAt}
                        onChange={(e) => update("countdownEndsAt", e.target.value)}
                        className="w-full border border-[#c2c6d5] rounded-lg bg-white outline-none text-[12px] px-3 h-9 font-inherit box-border transition-colors duration-180 focus:border-[#fd661d]"
                      />
                    </label>
                  )}
                </div>
              )}

              {/* Dedicated Editor for Four Pillars of Material Integrity (Shop by Category Style) */}
              {isIntegrityPlacement && (
                <div className="col-span-2 max-md:col-span-1 p-4 rounded-xl border border-[#DDE9E4] bg-[#F7F6F2] flex flex-col gap-3.5">
                  <div className="flex items-center justify-between pb-2 border-b border-[#DDE9E4] flex-wrap gap-2">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#123B3A] block">
                        {form.campaign || "STANDARD OF AUTHENTICITY"}
                      </span>
                      <h4 className="m-0 text-sm md:text-base font-bold text-[#171B1B]">
                        {form.name || "Four Pillars of Material Integrity"}
                      </h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          update("name", "Four Pillars of Material Integrity");
                          update("campaign", "STANDARD OF AUTHENTICITY");
                          update("subtitle", "Every timepiece is authenticated and inspected across four horological benchmarks.");
                          handleResetPillars();
                        }}
                        className="text-[10.5px] font-bold text-[#123B3A] bg-white border border-[#DDE9E4] hover:bg-[#DDE9E4] px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                      >
                        Reset Defaults
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-[#707776] m-0">
                    Editorial benchmark settings displayed in the "Standard of Authenticity" section on the storefront.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Section Headline / Benchmark * */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-[#191b23] flex items-center justify-between">
                        <span>Section Headline / Benchmark *</span>
                      </label>
                      <input
                        required
                        value={form.name}
                        onChange={(e) => update("name", e.target.value)}
                        placeholder="Four Pillars of Material Integrity"
                        className="w-full h-10 px-3 rounded-lg border border-[#c2c6d5] bg-white text-[12.5px] font-medium text-[#191b23] focus:border-[#123B3A] focus:outline-none transition-colors"
                      />
                      <span className="text-[10.5px] text-[#667085] leading-tight">
                        Editorial benchmark title in the Standard of Authenticity section.
                      </span>
                    </div>

                    {/* Kicker / Category Tag */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-[#191b23]">
                        Kicker / Category Tag
                      </label>
                      <input
                        value={form.campaign}
                        onChange={(e) => update("campaign", e.target.value)}
                        placeholder="STANDARD OF AUTHENTICITY"
                        className="w-full h-10 px-3 rounded-lg border border-[#c2c6d5] bg-white text-[12.5px] font-medium text-[#191b23] focus:border-[#123B3A] focus:outline-none transition-colors"
                      />
                      <span className="text-[10.5px] text-[#667085] leading-tight">
                        Uppercase benchmark kicker tag displayed above the headline.
                      </span>
                    </div>

                    {/* Pillars Benchmark Description */}
                    <div className="col-span-2 max-md:col-span-1 flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-[#191b23]">
                        Pillars Benchmark Description
                      </label>
                      <textarea
                        rows={2}
                        maxLength={500}
                        value={form.subtitle}
                        onChange={(e) => update("subtitle", e.target.value)}
                        placeholder="Every timepiece is authenticated and inspected across four horological benchmarks."
                        className="w-full p-2.5 rounded-lg border border-[#c2c6d5] bg-white text-[12.5px] text-[#191b23] focus:border-[#123B3A] focus:outline-none transition-colors resize-none"
                      />
                    </div>
                  </div>

                  {/* Dedicated 4 Pillars Benchmark Cards Editor (Shop by Category Style) */}
                  <div className="pt-3 border-t border-[#DDE9E4] flex flex-col gap-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[#DDE9E4] flex-wrap gap-2">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#123B3A] block">
                          HOROLOGICAL BENCHMARKS
                        </span>
                        <h5 className="m-0 text-xs sm:text-sm font-bold text-[#171B1B]">
                          Material Integrity Pillars ({fourPillars.filter((p) => p.active !== false).length} Active Benchmarks)
                        </h5>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddPillar()}
                          className="text-[11px] font-bold text-white bg-[#123B3A] hover:bg-[#0D2D2C] px-3 py-1.5 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
                        >
                          <FiPlus size={14} /> Add New Pillar
                        </button>
                        <button
                          type="button"
                          onClick={handleResetPillars}
                          className="text-[10.5px] font-bold text-[#123B3A] bg-white border border-[#DDE9E4] hover:bg-[#DDE9E4] px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          Reset Default Pillars
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-[#707776] m-0">
                      Edit title, specification tag, icon, and narrative description for each hallmark pillar in the storefront authenticity ledger.
                    </p>

                    {/* Quick Add Presets Bar */}
                    <div className="flex items-center flex-wrap gap-1.5 bg-white p-2.5 rounded-lg border border-[#DDE9E4]">
                      <span className="text-[10.5px] font-bold text-[#123B3A] mr-1">
                        Quick Add Preset:
                      </span>
                      {[
                        { title: "Titanium Grade 5", tag: "Aerospace Alloy", description: "Ultra-lightweight corrosion-resistant aerospace alloy.", icon: "shield" },
                        { title: "Ceramic Bezel", tag: "Diamond-Polished Zirconia", description: "Scratch-proof high-tech ceramic polished to mirror sheen.", icon: "award" },
                        { title: "Silicon Escapement", tag: "Anti-Magnetic Precision", description: "Frictionless silicium components immune to magnetic flux.", icon: "zap" },
                        { title: "Grand Feu Enamel", tag: "Artisan Dial Craft", description: "Master kiln-fired enamel dials with timeless depth and luminescence.", icon: "check-circle" },
                      ]
                        .filter((preset) => !fourPillars.some((p) => p.title?.trim().toLowerCase() === preset.title.toLowerCase()))
                        .map((preset, pIdx) => (
                          <button
                            key={pIdx}
                            type="button"
                            onClick={() => handleAddPillar(preset)}
                            className="text-[10.5px] font-semibold text-[#123B3A] bg-[#123B3A]/10 hover:bg-[#123B3A]/20 px-2 py-0.5 rounded-md transition-colors cursor-pointer inline-flex items-center gap-1"
                          >
                            <FiPlus size={11} /> {preset.title}
                          </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {fourPillars.map((pillar, idx) => {
                        const iconMap = {
                          shield: FiShield,
                          award: FiAward,
                          zap: FiZap,
                          "check-circle": FiCheckCircle,
                          check: FiCheck,
                          truck: FiTruck,
                        };
                        const Icon = iconMap[String(pillar.icon || "").toLowerCase()] || (idx % 4 === 0 ? FiShield : idx % 4 === 1 ? FiAward : idx % 4 === 2 ? FiZap : FiCheckCircle);
                        const bg = idx % 4 === 0 ? "bg-[#DDE9E4] text-[#123B3A]" : idx % 4 === 1 ? "bg-[#F2E9D8] text-[#C7A66A]" : idx % 4 === 2 ? "bg-[#E8E2EE] text-[#123B3A]" : "bg-[#DCE8EE] text-[#123B3A]";
                        const defaultNames = ["Sapphire Crystal", "316L Surgical Steel", "Calibre Movements", "Hand Guilloché"];
                        const defaultTags = ["Mohs Hardness 9", "Marine-Grade Alloy", "Certified Chronometer", "Traditional Horology"];
                        const defaultDescs = [
                          "Anti-scratch synthetic sapphire crystals.",
                          "Corrosion-resistant medical grade steel.",
                          "Tested across positions and temperatures.",
                          "Engine-turned dials by master artisans.",
                        ];

                        return (
                          <div
                            key={pillar.id || idx}
                            className={`bg-white border rounded-xl p-3.5 shadow-xs flex flex-col gap-2.5 transition-all ${
                              pillar.active !== false ? "border-[#DDE9E4]" : "border-gray-200 opacity-60 bg-gray-50"
                            }`}
                          >
                            <div className="flex items-center justify-between pb-2 border-b border-[#F0F2F5]">
                              <div className="flex items-center gap-2">
                                <div className={`w-7 h-7 rounded-lg ${bg} grid place-items-center shrink-0`}>
                                  <Icon size={14} />
                                </div>
                                <span className="text-xs font-extrabold text-[#123B3A]">
                                  Pillar #{idx + 1} · {pillar.title || defaultNames[idx % defaultNames.length]}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleTogglePillar(idx)}
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md cursor-pointer border transition-colors ${
                                    pillar.active !== false
                                      ? "bg-[#ecfdf5] text-[#059669] border-[#a7f3d0]"
                                      : "bg-gray-100 text-gray-500 border-gray-300"
                                  }`}
                                >
                                  {pillar.active !== false ? "Active" : "Hidden"}
                                </button>
                                {fourPillars.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemovePillar(idx)}
                                    className="h-6 w-6 rounded-md border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 grid place-items-center cursor-pointer transition-colors"
                                    title="Delete this pillar"
                                  >
                                    <FiTrash2 size={12} />
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Benchmark Title */}
                            <div>
                              <label className="block text-[11px] font-bold text-[#191b23] mb-1">
                                Pillar Title *
                              </label>
                              <input
                                type="text"
                                value={pillar.title}
                                onChange={(e) => handleUpdatePillar(idx, "title", e.target.value)}
                                placeholder={defaultNames[idx % defaultNames.length]}
                                className="w-full h-8 px-2.5 rounded-lg border border-[#c2c6d5] text-xs font-semibold text-[#191b23] focus:border-[#123B3A] focus:outline-none transition-colors"
                              />
                            </div>

                            {/* Specification / Kicker Tag */}
                            <div>
                              <label className="block text-[11px] font-bold text-[#191b23] mb-1">
                                Material Spec / Tag
                              </label>
                              <input
                                type="text"
                                value={pillar.tag}
                                onChange={(e) => handleUpdatePillar(idx, "tag", e.target.value)}
                                placeholder={defaultTags[idx % defaultTags.length]}
                                className="w-full h-8 px-2.5 rounded-lg border border-[#c2c6d5] text-xs font-medium text-[#191b23] focus:border-[#123B3A] focus:outline-none transition-colors"
                              />
                            </div>

                            {/* Pillar Icon Selection */}
                            <div>
                              <label className="block text-[11px] font-bold text-[#191b23] mb-1">
                                Pillar Icon
                              </label>
                              <div className="flex items-center flex-wrap gap-1.5">
                                {[
                                  { key: "shield", label: "Shield", icon: FiShield },
                                  { key: "award", label: "Award", icon: FiAward },
                                  { key: "zap", label: "Calibre", icon: FiZap },
                                  { key: "check-circle", label: "Guilloché", icon: FiCheckCircle },
                                  { key: "check", label: "Check", icon: FiCheck },
                                  { key: "truck", label: "Delivery", icon: FiTruck },
                                ].map((ic) => {
                                  const IcComp = ic.icon;
                                  const isSelected = (pillar.icon || "shield").toLowerCase() === ic.key;
                                  return (
                                    <button
                                      key={ic.key}
                                      type="button"
                                      onClick={() => handleUpdatePillar(idx, "icon", ic.key)}
                                      className={`h-6 px-2 rounded-md border text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                                        isSelected
                                          ? "bg-[#123B3A] text-white border-[#123B3A]"
                                          : "bg-white text-[#707776] border-[#c2c6d5] hover:border-[#123B3A] hover:text-[#123B3A]"
                                      }`}
                                      title={ic.label}
                                    >
                                      <IcComp size={11} />
                                      <span>{ic.label}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Narrative Description */}
                            <div>
                              <label className="block text-[11px] font-bold text-[#191b23] mb-1">
                                Hallmark Description
                              </label>
                              <textarea
                                rows={2}
                                value={pillar.description}
                                onChange={(e) => handleUpdatePillar(idx, "description", e.target.value)}
                                placeholder={defaultDescs[idx % defaultDescs.length]}
                                className="w-full p-2 rounded-lg border border-[#c2c6d5] text-xs text-[#191b23] focus:border-[#123B3A] focus:outline-none resize-none transition-colors"
                              />
                            </div>
                          </div>
                        );
                      })}

                      {/* Add New Pillar Action Card */}
                      <button
                        type="button"
                        onClick={() => handleAddPillar()}
                        className="border-2 border-dashed border-[#123B3A]/30 hover:border-[#123B3A] bg-white/70 hover:bg-[#123B3A]/5 rounded-xl p-4 flex flex-col items-center justify-center gap-2 text-[#123B3A] transition-all cursor-pointer min-h-[220px] group shadow-2xs"
                      >
                        <div className="w-10 h-10 rounded-full bg-[#123B3A]/10 group-hover:bg-[#123B3A] group-hover:text-white flex items-center justify-center transition-colors">
                          <FiPlus size={20} />
                        </div>
                        <span className="text-xs font-bold text-[#171B1B] group-hover:text-[#123B3A]">
                          Add New Benchmark Pillar
                        </span>
                        <span className="text-[10px] text-[#707776] text-center max-w-[170px]">
                          Add another material hallmark to the storefront authenticity ledger
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Dedicated Editor for Below Four Pillars (Trust Bar) (Shop by Category Style) */}
              {isTrustBarPlacement && (
                <div className="col-span-2 max-md:col-span-1 p-4 rounded-xl border border-[#DDE9E4] bg-[#F7F6F2] flex flex-col gap-3.5">
                  <div className="flex items-center justify-between pb-2 border-b border-[#DDE9E4] flex-wrap gap-2">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#123B3A] block">
                        BELOW FOUR PILLARS · TRUST BAR
                      </span>
                      <h4 className="m-0 text-sm md:text-base font-bold text-[#171B1B]">
                        Four Storefront Trust Guarantees ({trustItems.length} Badges)
                      </h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetTrustItems}
                        className="text-[10.5px] font-bold text-[#123B3A] bg-white border border-[#DDE9E4] hover:bg-[#DDE9E4] px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                      >
                        Reset Defaults
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-[#707776] m-0">
                    Customize the 4 trust guarantee titles and promise descriptions displayed directly below the Four Pillars section on the storefront.
                  </p>

                  {/* 4 Trust Guarantee Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-1">
                    {trustItems.map((item, idx) => {
                      const Icon = idx === 0 ? FiTruck : idx === 1 ? FiShield : idx === 2 ? FiRotateCcw : FiCheck;
                      const defaultTitles = [
                        "Secure Express Delivery",
                        "Authenticity Certificate",
                        "7-Day Studio Returns",
                        "Fair Guild Revenue",
                      ];
                      const defaultDescs = [
                        "Insured dispatch within 48 hours",
                        "Maker stamped serial ledger",
                        "No friction inspection guarantee",
                        "Direct profit sharing with artisans",
                      ];

                      return (
                        <div
                          key={item.id || idx}
                          className="bg-white border border-[#DDE9E4] rounded-xl p-3.5 shadow-xs flex flex-col gap-2.5 transition-all"
                        >
                          <div className="flex items-center justify-between pb-2 border-b border-[#F0F2F5]">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-[#123B3A]/10 text-[#123B3A] grid place-items-center shrink-0">
                                <Icon size={14} />
                              </div>
                              <span className="text-xs font-extrabold text-[#123B3A]">
                                Guarantee #{idx + 1} · {item.title || defaultTitles[idx]}
                              </span>
                            </div>
                            <span className="text-[9.5px] font-bold text-[#059669] bg-[#ecfdf5] border border-[#a7f3d0] px-2 py-0.5 rounded-full uppercase tracking-wider">
                              Active Seal
                            </span>
                          </div>

                          {/* Guarantee Title */}
                          <div>
                            <label className="block text-[11px] font-bold text-[#191b23] mb-1">
                              Guarantee Title *
                            </label>
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) => handleUpdateTrustItem(idx, "title", e.target.value)}
                              placeholder={defaultTitles[idx]}
                              className="w-full h-8 px-2.5 rounded-lg border border-[#c2c6d5] text-xs font-semibold text-[#191b23] focus:border-[#123B3A] focus:outline-none transition-colors"
                            />
                          </div>

                          {/* Description / Promise */}
                          <div>
                            <label className="block text-[11px] font-bold text-[#191b23] mb-1">
                              Guarantee Promise / Description *
                            </label>
                            <textarea
                              rows={2}
                              value={item.description}
                              onChange={(e) => handleUpdateTrustItem(idx, "description", e.target.value)}
                              placeholder={defaultDescs[idx]}
                              className="w-full p-2 rounded-lg border border-[#c2c6d5] text-xs text-[#191b23] focus:border-[#123B3A] focus:outline-none resize-none transition-colors"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Dedicated Editor for Shop By Investment Range (Portfolio Accessibility Tiers) */}
              {isInvestmentPlacement && (
                <div className="col-span-2 max-md:col-span-1 p-4 rounded-xl border border-[#DDE9E4] bg-[#F7F6F2] flex flex-col gap-3.5">
                  <div className="flex items-center justify-between pb-2 border-b border-[#DDE9E4] flex-wrap gap-2">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#123B3A] block">
                        {form.campaign || "PORTFOLIO ACCESSIBILITY"}
                      </span>
                      <h4 className="m-0 text-sm md:text-base font-bold text-[#171B1B]">
                        {form.name || form.title || "Shop By Investment Range"}
                      </h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          update("name", "Shop By Investment Range");
                          update("title", "Shop By Investment Range");
                          update("campaign", "PORTFOLIO ACCESSIBILITY");
                          update("subtitle", "All prices transparent. Zero middlemen markups.");
                          update("ctaText", "Browse Collection");
                          update("linkUrl", "/products");
                          handleResetBudgetTiers();
                        }}
                        className="text-[10.5px] font-bold text-[#123B3A] bg-white border border-[#DDE9E4] hover:bg-[#DDE9E4] px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                      >
                        Reset Defaults
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-[#707776] m-0">
                    Configure the horizontal price tiers displayed in the "Shop By Investment Range" section on the storefront home page. Each tier card links customers to products within its configured price bracket.
                  </p>

                  {/* Price Tiers Management Section */}
                  <div className="pt-2 flex flex-col gap-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[#DDE9E4] flex-wrap gap-2">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#123B3A] block">
                          PORTFOLIO TIERS & BRACKETS
                        </span>
                        <h5 className="m-0 text-xs sm:text-sm font-bold text-[#171B1B]">
                          Configured Investment Tiers ({budgetTiers.filter((t) => t.active !== false).length} Active Tiers)
                        </h5>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddBudgetTier()}
                          className="text-[11px] font-bold text-white bg-[#123B3A] hover:bg-[#0D2D2C] px-3 py-1.5 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
                        >
                          <FiPlus size={14} /> Add New Price Tier
                        </button>
                        <button
                          type="button"
                          onClick={handleResetBudgetTiers}
                          className="text-[10.5px] font-bold text-[#123B3A] bg-white border border-[#DDE9E4] hover:bg-[#DDE9E4] px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          Reset Default Tiers
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-[#707776] m-0">
                      Edit each tier card's headline label, minimum price, and maximum price cap. The live piece count is calculated automatically against published catalog products.
                    </p>

                    {/* Quick Add Presets Bar */}
                    <div className="flex items-center flex-wrap gap-1.5 bg-white p-2.5 rounded-lg border border-[#DDE9E4]">
                      <span className="text-[10.5px] font-bold text-[#123B3A] mr-1">
                        Quick Add Preset:
                      </span>
                      {[
                        { label: "Under ₹1,500", minPrice: 0, maxPrice: 1500 },
                        { label: "Under ₹3,500", minPrice: 0, maxPrice: 3500 },
                        { label: "Under ₹7,500", minPrice: 0, maxPrice: 7500 },
                        { label: "₹15,000+", minPrice: 15000.01, maxPrice: null },
                        { label: "₹25,000+", minPrice: 25000.01, maxPrice: null },
                      ]
                        .filter((preset) => !budgetTiers.some((t) => t.label?.trim().toLowerCase() === preset.label.toLowerCase()))
                        .map((preset, pIdx) => (
                          <button
                            key={pIdx}
                            type="button"
                            onClick={() => handleAddBudgetTier(preset)}
                            className="text-[10.5px] font-semibold text-[#123B3A] bg-[#123B3A]/10 hover:bg-[#123B3A]/20 px-2 py-0.5 rounded-md transition-colors cursor-pointer inline-flex items-center gap-1"
                          >
                            <FiPlus size={11} /> {preset.label}
                          </button>
                        ))}
                    </div>

                    {/* Tier Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {budgetTiers.map((tier, idx) => {
                        const min = tier.minPrice != null && tier.minPrice !== "" ? Number(tier.minPrice) : 0;
                        const max = tier.maxPrice != null && tier.maxPrice !== "" ? Number(tier.maxPrice) : null;
                        const bracketSummary = max ? `₹${min.toLocaleString("en-IN")} – ₹${max.toLocaleString("en-IN")}` : `₹${min.toLocaleString("en-IN")}+`;

                        return (
                          <div
                            key={tier.id || idx}
                            className={`bg-white border rounded-xl p-3.5 shadow-xs flex flex-col gap-2.5 transition-all ${
                              tier.active !== false ? "border-[#DDE9E4]" : "border-gray-200 opacity-60 bg-gray-50"
                            }`}
                          >
                            <div className="flex items-center justify-between pb-2 border-b border-[#F0F2F5] flex-wrap gap-1.5">
                              <div className="flex items-center gap-2">
                                <span className="w-6 h-6 rounded-md bg-[#123B3A] text-white text-[11px] font-bold grid place-items-center shrink-0">
                                  {idx + 1}
                                </span>
                                <div>
                                  <span className="text-xs font-extrabold text-[#123B3A] block leading-tight">
                                    TIER {idx + 1} ({bracketSummary})
                                  </span>
                                  <span className="text-[10.5px] text-[#707776]">
                                    {tier.productCount != null ? `${tier.productCount} pieces available` : "0 pieces available"}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1">
                                {idx > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => handleMoveBudgetTier(idx, -1)}
                                    className="h-6 w-6 rounded-md border border-gray-200 text-gray-500 hover:text-[#123B3A] hover:bg-gray-100 grid place-items-center cursor-pointer transition-colors"
                                    title="Move tier up"
                                  >
                                    <FiArrowUp size={12} />
                                  </button>
                                )}
                                {idx < budgetTiers.length - 1 && (
                                  <button
                                    type="button"
                                    onClick={() => handleMoveBudgetTier(idx, 1)}
                                    className="h-6 w-6 rounded-md border border-gray-200 text-gray-500 hover:text-[#123B3A] hover:bg-gray-100 grid place-items-center cursor-pointer transition-colors"
                                    title="Move tier down"
                                  >
                                    <FiArrowDown size={12} />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleToggleBudgetTier(idx)}
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md cursor-pointer border transition-colors ${
                                    tier.active !== false
                                      ? "bg-[#ecfdf5] text-[#059669] border-[#a7f3d0]"
                                      : "bg-gray-100 text-gray-500 border-gray-300"
                                  }`}
                                >
                                  {tier.active !== false ? "Active" : "Hidden"}
                                </button>
                                {budgetTiers.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveBudgetTier(idx)}
                                    className="h-6 w-6 rounded-md border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 grid place-items-center cursor-pointer transition-colors"
                                    title="Delete this price tier"
                                  >
                                    <FiTrash2 size={12} />
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Tier Label Headline */}
                            <div>
                              <label className="block text-[11px] font-bold text-[#191b23] mb-1">
                                Tier Title / Label *
                              </label>
                              <input
                                type="text"
                                value={tier.label || ""}
                                onChange={(e) => handleUpdateBudgetTier(idx, "label", e.target.value)}
                                placeholder="e.g. Under ₹2,500 or ₹10,000+"
                                className="w-full h-8.5 px-2.5 rounded-lg border border-[#c2c6d5] text-xs font-semibold text-[#191b23] focus:border-[#123B3A] focus:outline-none transition-colors"
                              />
                            </div>

                            {/* Price Bracket Inputs */}
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[11px] font-bold text-[#191b23] mb-1">
                                  Min Price (₹) *
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  value={tier.minPrice ?? 0}
                                  onChange={(e) => handleUpdateBudgetTier(idx, "minPrice", e.target.value === "" ? "" : Number(e.target.value))}
                                  placeholder="0"
                                  className="w-full h-8 px-2.5 rounded-lg border border-[#c2c6d5] text-xs text-[#191b23] focus:border-[#123B3A] focus:outline-none transition-colors"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-bold text-[#191b23] mb-1">
                                  Max Price (₹)
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  value={tier.maxPrice ?? ""}
                                  onChange={(e) => handleUpdateBudgetTier(idx, "maxPrice", e.target.value === "" ? null : Number(e.target.value))}
                                  placeholder="No cap (unlimited +)"
                                  className="w-full h-8 px-2.5 rounded-lg border border-[#c2c6d5] text-xs text-[#191b23] focus:border-[#123B3A] focus:outline-none transition-colors"
                                />
                              </div>
                            </div>

                            {/* Live Badge Preview */}
                            <div className="flex items-center justify-between pt-1 border-t border-[#F0F2F5] text-[10px] text-[#707776]">
                              <span>Storefront Pill Preview:</span>
                              <span className="font-bold text-[#123B3A] bg-[#123B3A]/10 px-2 py-0.5 rounded-md">
                                {tier.label || "Tier"} ({bracketSummary})
                              </span>
                            </div>
                          </div>
                        );
                      })}

                      {/* Add New Tier Card */}
                      <button
                        type="button"
                        onClick={() => handleAddBudgetTier()}
                        className="border-2 border-dashed border-[#123B3A]/30 hover:border-[#123B3A] bg-white/70 hover:bg-[#123B3A]/5 rounded-xl p-4 flex flex-col items-center justify-center gap-2 text-[#123B3A] transition-all cursor-pointer min-h-[190px] group shadow-2xs"
                      >
                        <div className="w-10 h-10 rounded-full bg-[#123B3A]/10 group-hover:bg-[#123B3A] group-hover:text-white flex items-center justify-center transition-colors">
                          <FiPlus size={20} />
                        </div>
                        <span className="text-xs font-bold text-[#171B1B] group-hover:text-[#123B3A]">
                          Add New Price Tier Card
                        </span>
                        <span className="text-[10px] text-[#707776] text-center max-w-[200px]">
                          Add another investment tier with custom min and max price ranges
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Dedicated Carousel Banners Editor for Home Carosal */}
              {isHomeCarosalPlacement && (
                <div className="col-span-2 max-md:col-span-1 p-4 rounded-xl border border-[#DDE9E4] bg-[#F7F6F2] flex flex-col gap-3.5">
                  <div className="flex items-center justify-between pb-2 border-b border-[#DDE9E4] flex-wrap gap-2">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#0056c3] block">
                        HOME CAROSAL SLIDES
                      </span>
                      <h4 className="m-0 text-sm md:text-base font-bold text-[#171B1B]">
                        All Carousel Banners ({carosalBanners.filter((b) => b.active !== false).length} Active Banners)
                      </h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleAddCarosalBanner}
                        className="text-xs font-bold text-white bg-[#0056c3] hover:bg-[#004094] px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-sm border-0"
                      >
                        <FiPlus size={14} /> Add Another Banner
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-[#707776] m-0">
                    All banners for the storefront Home Carosal are kept together in this single section. Add new banners, upload custom slide images, and customize each slide's headline, narrative, and button link.
                  </p>

                  <div className="flex flex-col gap-3.5">
                    {carosalBanners.map((slide, idx) => (
                      <div
                        key={slide.id || idx}
                        onClick={() => setActiveSlide(idx)}
                        className={`bg-white border rounded-xl p-3.5 shadow-xs transition-all flex flex-col gap-3 cursor-pointer ${
                          idx === activeSlide ? "ring-2 ring-[#0056c3]/40 border-[#0056c3]" : "border-[#DDE9E4]"
                        } ${slide.active === false ? "opacity-60 bg-gray-50" : ""}`}
                      >
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#F0F2F5]">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold text-[#0056c3] bg-[#0056c3]/10 px-2.5 py-0.5 rounded-full">
                              Banner #{idx + 1} {idx === 0 ? "· Primary Cover" : ""}
                            </span>
                            {slide.imageUrl && (
                              <div className="w-12 h-8 rounded-md overflow-hidden border border-[#DDE9E4] shrink-0 bg-[#10172f]">
                                <img
                                  src={imgUrl(slide.imageUrl)}
                                  alt={slide.title}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => handleToggleCarosalBanner(idx)}
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md cursor-pointer border transition-colors ${
                                slide.active !== false
                                  ? "bg-[#ecfdf5] text-[#059669] border-[#a7f3d0]"
                                  : "bg-gray-100 text-gray-500 border-gray-300"
                              }`}
                            >
                              {slide.active !== false ? "Active" : "Hidden"}
                            </button>
                            {carosalBanners.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveCarosalBanner(idx)}
                                className="text-gray-400 hover:text-red-600 hover:bg-red-50 p-1 rounded-md transition-colors border-0 bg-transparent cursor-pointer"
                                title="Remove this banner"
                              >
                                <FiTrash2 size={14} />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3" onClick={(e) => e.stopPropagation()}>
                          <div>
                            <label className="block text-[11px] font-bold text-[#191b23] mb-1">
                              Banner Title (Headline) *
                            </label>
                            <input
                              type="text"
                              value={slide.title}
                              onChange={(e) => handleUpdateCarosalBanner(idx, "title", e.target.value)}
                              className="w-full h-8.5 px-2.5 rounded-lg border border-[#c2c6d5] text-xs font-semibold text-[#191b23] focus:border-[#0056c3] focus:outline-none"
                              placeholder="e.g. Precision Crafted. Timeless Worn."
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#191b23] mb-1">
                              Campaign / Eyebrow Tag
                            </label>
                            <input
                              type="text"
                              value={slide.campaign}
                              onChange={(e) => handleUpdateCarosalBanner(idx, "campaign", e.target.value)}
                              className="w-full h-8.5 px-2.5 rounded-lg border border-[#c2c6d5] text-xs text-[#191b23] focus:border-[#0056c3] focus:outline-none"
                              placeholder="e.g. New Season '26"
                            />
                          </div>

                          <div className="md:col-span-2">
                            <label className="block text-[11px] font-bold text-[#191b23] mb-1">
                              Subtitle / Description
                            </label>
                            <textarea
                              rows={2}
                              value={slide.subtitle}
                              onChange={(e) => handleUpdateCarosalBanner(idx, "subtitle", e.target.value)}
                              className="w-full p-2 rounded-lg border border-[#c2c6d5] text-xs text-[#191b23] focus:border-[#0056c3] focus:outline-none resize-none"
                              placeholder="e.g. Automatic and mechanical watches assembled by master horologists."
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#191b23] mb-1">
                              Action Button Text
                            </label>
                            <input
                              type="text"
                              value={slide.ctaText}
                              onChange={(e) => handleUpdateCarosalBanner(idx, "ctaText", e.target.value)}
                              className="w-full h-8.5 px-2.5 rounded-lg border border-[#c2c6d5] text-xs font-semibold text-[#191b23] focus:border-[#0056c3] focus:outline-none"
                              placeholder="e.g. Explore Collection"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#191b23] mb-1">
                              Target Link URL
                            </label>
                            <input
                              type="text"
                              value={slide.linkUrl}
                              onChange={(e) => handleUpdateCarosalBanner(idx, "linkUrl", e.target.value)}
                              className="w-full h-8.5 px-2.5 rounded-lg border border-[#c2c6d5] text-xs text-[#191b23] focus:border-[#0056c3] focus:outline-none"
                              placeholder="/products"
                            />
                          </div>

                          <div className="md:col-span-2">
                            <label className="block text-[11px] font-bold text-[#191b23] mb-1">
                              Banner Slide Image
                            </label>
                            <div className="flex items-center gap-2">
                              <input
                                type="file"
                                id={`carosal-upload-${idx}`}
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleCarosalBannerUpload(idx, file);
                                  e.target.value = "";
                                }}
                              />
                              <label
                                htmlFor={`carosal-upload-${idx}`}
                                className="flex-1 h-9 px-3 rounded-lg border border-dashed border-[#0056c3]/50 bg-[#f0f5ff] hover:bg-[#e4edff] hover:border-[#0056c3] text-xs font-bold text-[#0056c3] flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                              >
                                <FiImage size={14} />
                                <span>{uploadingCarosalIdx === idx ? "Uploading Image..." : "Upload Image"}</span>
                              </label>
                              {slide.imageUrl && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateCarosalBanner(idx, "imageUrl", "")}
                                  className="h-9 w-9 rounded-lg border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 bg-white grid place-items-center cursor-pointer text-xs transition-colors shrink-0"
                                  title="Remove Image"
                                >
                                  <FiTrash2 size={13} />
                                </button>
                              )}
                            </div>
                            {slide.imageUrl && (
                              <div className="mt-1 text-[10.5px] text-gray-500 truncate">
                                Current image: <span className="font-mono text-gray-700">{slide.imageUrl}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add Another Banner Option Button */}
                  <div className="pt-2 flex justify-center">
                    <button
                      type="button"
                      onClick={handleAddCarosalBanner}
                      className="w-full sm:w-auto h-9 px-6 rounded-lg bg-[#0056c3] hover:bg-[#004094] text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-2 transition-colors border-0 shadow-sm"
                    >
                      <FiPlus size={15} /> Add Another Banner
                    </button>
                  </div>
                </div>
              )}

              {/* Dedicated Category Options Editor for Shop by Category */}
              {isShopByCategoryPlacement && (
                <div className="col-span-2 max-md:col-span-1 p-4 rounded-xl border border-[#DDE9E4] bg-[#F7F6F2] flex flex-col gap-3.5">
                  <div className="flex items-center justify-between pb-2 border-b border-[#DDE9E4] flex-wrap gap-2">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#123B3A] block">
                        CURATED HOROLOGICAL DISCIPLINES
                      </span>
                      <h4 className="m-0 text-sm md:text-base font-bold text-[#171B1B]">
                        Separate Category Options ({categoryOptions.filter((c) => c.active !== false).length} Active Disciplines)
                      </h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddCategoryOption()}
                        className="text-[11px] font-bold text-white bg-[#123B3A] hover:bg-[#0D2D2C] px-3 py-1.5 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
                      >
                        <FiPlus size={14} /> Add New Category
                      </button>
                      <button
                        type="button"
                        onClick={handleResetCategoryOptions}
                        className="text-[10.5px] font-bold text-[#123B3A] bg-white border border-[#DDE9E4] hover:bg-[#DDE9E4] px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        Reset Default Options
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-[#707776] m-0">
                    Customize each separate category discipline option displayed in the "Shop by Category" section on the storefront.
                  </p>

                  {/* Optional Quick Add from store catalog if available */}
                  {storeCategories.length > 0 && (
                    <div className="flex items-center flex-wrap gap-1.5 bg-white p-2.5 rounded-lg border border-[#DDE9E4]">
                      <span className="text-[10.5px] font-bold text-[#123B3A] mr-1">
                        Quick Add from Catalog:
                      </span>
                      {storeCategories
                        .filter((sc) => !categoryOptions.some((co) => co.name?.trim().toLowerCase() === sc.name?.trim().toLowerCase()))
                        .slice(0, 6)
                        .map((sc, i) => (
                          <button
                            key={sc.id || i}
                            type="button"
                            onClick={() => handleAddCategoryOption(sc)}
                            className="text-[10.5px] font-semibold text-[#123B3A] bg-[#123B3A]/10 hover:bg-[#123B3A]/20 px-2 py-0.5 rounded-md transition-colors cursor-pointer inline-flex items-center gap-1"
                          >
                            <FiPlus size={11} /> {sc.name}
                          </button>
                        ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {categoryOptions.map((cat, idx) => (
                      <div
                        key={cat.id || idx}
                        className={`bg-white border rounded-xl p-3 shadow-xs transition-all flex flex-col gap-2 ${
                          cat.active !== false ? "border-[#DDE9E4]" : "border-gray-200 opacity-60 bg-gray-50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#F0F2F5]">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full overflow-hidden border border-[#DDE9E4] shrink-0 bg-[#F7F6F2]">
                              <img
                                src={cat.imageUrl}
                                alt={cat.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                            </div>
                            <span className="text-[10.5px] font-extrabold text-[#123B3A] bg-[#123B3A]/10 px-2 py-0.5 rounded-full">
                              Option #{idx + 1}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleCategoryOption(idx)}
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md cursor-pointer border transition-colors ${
                                cat.active !== false
                                  ? "bg-[#ecfdf5] text-[#059669] border-[#a7f3d0]"
                                  : "bg-gray-100 text-gray-500 border-gray-300"
                              }`}
                            >
                              {cat.active !== false ? "Active" : "Hidden"}
                            </button>
                            {categoryOptions.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveCategoryOption(idx)}
                                className="h-6 w-6 rounded-md border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 grid place-items-center cursor-pointer transition-colors"
                                title="Delete this category option"
                              >
                                <FiTrash2 size={12} />
                              </button>
                            )}
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10.5px] font-bold text-[#191b23] mb-1">
                            Category Name
                          </label>
                          <input
                            type="text"
                            value={cat.name}
                            onChange={(e) => handleCategoryNameChange(idx, e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-[#c2c6d5] text-xs font-medium text-[#191b23] focus:border-[#123B3A] focus:outline-none"
                            placeholder="e.g. Sports Watches"
                          />
                        </div>

                        <div>
                          <label className="block text-[10.5px] font-bold text-[#191b23] mb-1">
                            Description / Narrative
                          </label>
                          <input
                            type="text"
                            value={cat.description}
                            onChange={(e) => handleUpdateCategoryOption(idx, "description", e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-[#c2c6d5] text-xs text-[#191b23] focus:border-[#123B3A] focus:outline-none"
                            placeholder="e.g. Rugged, water-resistant watches"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10.5px] font-bold text-[#191b23] mb-1">
                              Count Badge
                            </label>
                            <input
                              type="text"
                              value={cat.count}
                              onChange={(e) => handleUpdateCategoryOption(idx, "count", e.target.value)}
                              className="w-full h-8 px-2.5 rounded-lg border border-[#c2c6d5] text-xs font-semibold text-[#191b23] focus:border-[#123B3A] focus:outline-none"
                              placeholder="e.g. 5 Pieces"
                            />
                          </div>
                          <div>
                            <label className="block text-[10.5px] font-bold text-[#191b23] mb-1">
                              Target Link
                            </label>
                            <input
                              type="text"
                              value={cat.linkUrl}
                              onChange={(e) => handleUpdateCategoryOption(idx, "linkUrl", e.target.value)}
                              className="w-full h-8 px-2.5 rounded-lg border border-[#c2c6d5] text-xs text-[#191b23] focus:border-[#123B3A] focus:outline-none"
                              placeholder="/products?category=..."
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10.5px] font-bold text-[#191b23] mb-1">
                            Category Image
                          </label>
                          <input
                            type="text"
                            value={cat.imageUrl || ""}
                            onChange={(e) => handleUpdateCategoryOption(idx, "imageUrl", e.target.value)}
                            className="w-full h-7 px-2 rounded border border-[#c2c6d5] text-[11px] text-[#191b23] focus:border-[#123B3A] focus:outline-none mb-1.5"
                            placeholder="Image URL (or upload file below)"
                          />
                          <div className="flex items-center gap-2">
                            <input
                              type="file"
                              id={`cat-upload-${idx}`}
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleCategoryOptionUpload(idx, file);
                                e.target.value = "";
                              }}
                            />
                            <label
                              htmlFor={`cat-upload-${idx}`}
                              className="flex-1 h-8 px-3 rounded-lg border border-dashed border-[#123B3A]/40 bg-[#f4f7f6] hover:bg-[#eaf1ee] hover:border-[#123B3A] text-xs font-bold text-[#123B3A] flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                            >
                              <FiImage size={13} />
                              <span>{uploadingCategoryIdx === idx ? "Uploading..." : "Upload Image"}</span>
                            </label>
                            {cat.imageUrl && (
                              <button
                                type="button"
                                onClick={() => handleUpdateCategoryOption(idx, "imageUrl", "")}
                                className="h-8 w-8 rounded-lg border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 bg-white grid place-items-center cursor-pointer text-xs transition-colors shrink-0"
                                title="Remove Image"
                              >
                                <FiTrash2 size={13} />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Add New Category Action Card */}
                    <button
                      type="button"
                      onClick={() => handleAddCategoryOption()}
                      className="border-2 border-dashed border-[#123B3A]/30 hover:border-[#123B3A] bg-white/70 hover:bg-[#123B3A]/5 rounded-xl p-4 flex flex-col items-center justify-center gap-2 text-[#123B3A] transition-all cursor-pointer min-h-[220px] group shadow-2xs"
                    >
                      <div className="w-10 h-10 rounded-full bg-[#123B3A]/10 group-hover:bg-[#123B3A] group-hover:text-white flex items-center justify-center transition-colors">
                        <FiPlus size={20} />
                      </div>
                      <span className="text-xs font-bold text-[#171B1B] group-hover:text-[#123B3A]">
                        Add New Category
                      </span>
                      <span className="text-[10px] text-[#707776] text-center max-w-[170px]">
                        Add another category option to the storefront showcase
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* Single Image Creative Uploader for Auth, Promo, Category, Search, Mobile */}
              {!isHeroPlacement && !isIntegrityPlacement && !isTrustBarPlacement && !isShopByCategoryPlacement && !isInvestmentPlacement && !isHomeCarosalPlacement && (
                <div className="col-span-2 max-md:col-span-1 p-3.5 rounded-xl border border-[#dfe4ef] bg-[#fcfdff] flex flex-col gap-2.5">
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs font-bold text-[#191b23]">
                        {fieldConfig.imageSectionTitle}
                      </span>
                      {fieldConfig.imageSectionSubtitle && (
                        <span className="text-[11px] text-[#667085]">
                          {fieldConfig.imageSectionSubtitle}
                        </span>
                      )}
                    </div>

                    {isAuthPlacement && (
                      <button
                        type="button"
                        onClick={() => applyAuthPreset(form.placement)}
                        className="text-[10px] font-extrabold text-[#123B3A] bg-[#dde9e4] hover:bg-[#cde0d9] px-2.5 py-1 rounded border border-[#b2cfc6] cursor-pointer"
                      >
                        Fill Editorial Watch Photo
                      </button>
                    )}
                    {isPromoPlacement && (
                      <button
                        type="button"
                        onClick={() => syncImages([DEFAULT_HOME_PROMO_BANNER.image])}
                        className="text-[10px] font-extrabold text-[#0056c3] bg-[#eff6ff] hover:bg-[#dbeafe] px-2.5 py-1 rounded border border-[#bfdbfe] cursor-pointer"
                      >
                        Reset to Watch Photo
                      </button>
                    )}
                  </div>

                  {/* Upload / URL row */}
                  <div className="flex gap-2 max-md:flex-col">
                    <input
                      type="file"
                      ref={fileRef}
                      accept="image/*"
                      onChange={handleSingleImageFile}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileRef.current && fileRef.current.click()}
                      className="h-10 px-4 rounded-lg bg-white border border-[#c2c6d5] hover:border-[#0056c3] hover:text-[#0056c3] text-[#191b23] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-2xs shrink-0"
                    >
                      <FiImage size={14} /> Upload Image
                    </button>

                    <div className="flex-1 flex gap-1.5">
                      <input
                        value={newUrlInput}
                        onChange={(e) => setNewUrlInput(e.target.value)}
                        placeholder="Paste image URL (https://...) or project path (/images/banners/...)"
                        className="flex-1 border border-[#c2c6d5] rounded-lg bg-white outline-none text-[12px] px-3 h-10 font-inherit box-border focus:border-[#fd661d]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const trimmed = newUrlInput.trim();
                          if (trimmed) {
                            syncImages([trimmed]);
                            setNewUrlInput("");
                          }
                        }}
                        className="h-10 px-4 rounded-lg bg-[#0056c3] text-white text-xs font-bold border-0 cursor-pointer hover:bg-[#0047a4] transition-colors shrink-0"
                      >
                        Set Image
                      </button>
                    </div>
                  </div>

                  {/* Thumbnail preview */}
                  {(images[0] || form.imageUrl) && (
                    <div className="mt-1 p-2.5 rounded-lg bg-white border border-[#dfe4ef] flex items-center justify-between gap-3 shadow-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-18 h-12 rounded-md border border-[#e2e8f0] overflow-hidden shrink-0 bg-[#10172f]">
                          <img
                            src={imgUrl(images[0] || form.imageUrl)}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span className="text-[11px] text-[#475467] font-medium truncate max-w-sm">
                          {images[0] || form.imageUrl}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => syncImages([])}
                        className="w-7 h-7 rounded border border-[#fee2e2] bg-[#fef2f2] text-[#dc2626] grid place-items-center hover:bg-[#fee2e2] cursor-pointer transition-colors shrink-0"
                        title="Remove Image"
                      >
                        <FiTrash2 size={13} />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Multi-Image Carousel Manager (ONLY for Home Hero if not using Dedicated Editor) */}
              {isHeroPlacement && !isHomeCarosalPlacement && (
                <div className="col-span-2 max-md:col-span-1 flex flex-col gap-2.5 p-3.5 rounded-xl border border-[#dfe4ef] bg-[#fcfdff]">
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#191b23]">
                          {fieldConfig.imageSectionTitle} ({images.length})
                        </span>
                        <span className="text-[10px] font-bold text-[#0056c3] bg-[#eff6ff] px-2 py-0.5 rounded-full border border-[#bfdbfe]">
                          Multi-slide Carousel Supported
                        </span>
                      </div>
                      {fieldConfig.imageSectionSubtitle && (
                        <span className="text-[11px] text-[#667085]">
                          {fieldConfig.imageSectionSubtitle}
                        </span>
                      )}
                    </div>

                    {/* Quick Presets */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10.5px] font-bold text-[#667085]">Presets:</span>
                      <button
                        type="button"
                        className="text-[10px] font-extrabold text-[#0056c3] bg-[#f0f4ff] hover:bg-[#e0ecff] px-2 py-0.5 rounded border border-[#c2c6d5] cursor-pointer"
                        onClick={() => {
                          const heroPreset = [
                            "/images/banners/home-hero-1.jpg",
                            "/images/banners/home-hero-2.jpg",
                            "/images/banners/home-hero-3.jpg",
                          ];
                          syncImages(heroPreset);
                          setActiveSlide(0);
                        }}
                        title="Loads 3 high-res watch slides for Hero Carousel"
                      >
                        Hero 3-Slide Set
                      </button>
                    </div>
                  </div>

                  {/* Thumbnail Strip of All Carousel Slides */}
                  {images.length > 0 && (
                    <div className="flex items-center gap-2 overflow-x-auto py-1.5 [scrollbar-width:thin]">
                      {images.map((imgSrc, idx) => {
                        const isActive = idx === activeSlide;
                        return (
                          <div
                            key={idx}
                            onClick={() => setActiveSlide(idx)}
                            className={`relative w-24 h-16 shrink-0 rounded-lg overflow-hidden border-2 cursor-pointer transition-all duration-150 bg-[#10172f] ${
                              isActive
                                ? "border-[#0056c3] ring-2 ring-[#0056c3]/30 shadow-md scale-102"
                                : "border-[#c2c6d5] opacity-75 hover:opacity-100 hover:border-[#93c5fd]"
                            }`}
                            title={`Click to preview Slide ${idx + 1}`}
                          >
                            <img
                              src={imgUrl(imgSrc)}
                              alt={`Slide ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute left-1 bottom-1 text-[8.5px] font-black text-white bg-black/70 px-1 rounded backdrop-blur-[2px]">
                              {idx === 0 ? "Cover (1)" : `Slide ${idx + 1}`}
                            </span>

                            {/* Remove Slide Button */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeSlide(idx);
                              }}
                              title="Remove slide"
                              className="absolute right-1 top-1 w-4 h-4 rounded-full bg-red-600/90 hover:bg-red-700 text-white flex items-center justify-center p-0 border-0 cursor-pointer shadow transition-transform hover:scale-110"
                            >
                              <FiTrash2 size={9} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Direct Upload Slide Image Button & Dropzone */}
                  <div className="flex flex-col gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => multiFileRef.current?.click()}
                      disabled={uploadingImage}
                      className="w-full h-9 px-4 rounded-lg bg-[#0056c3] hover:bg-[#004094] text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-2 transition-colors border-0 shadow-sm disabled:opacity-50"
                    >
                      <FiImage size={15} />
                      <span>{uploadingImage ? "Uploading Slide Image..." : "Upload Slide Image"}</span>
                    </button>

                    {/* Drag & Drop Multi-Image Dropzone */}
                    <div
                      className="border-[1.5px] border-dashed border-[#0056c3] rounded-[10px] p-[14px_12px] text-center bg-[#f8faff] flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all duration-180 box-border hover:bg-[#eff6ff] hover:border-[#004094]"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        receiveFiles(e.dataTransfer.files);
                      }}
                      onClick={() => multiFileRef.current?.click()}
                    >
                      <FiImage size={22} style={{ color: "#0056c3" }} />
                      <div style={{ fontSize: 11.5, fontWeight: 700, color: "#191b23" }}>
                        Drop slide image files here, or click to browse
                      </div>
                      <div style={{ fontSize: 10.5, color: "#667085" }}>
                        Supports adding multiple slides for carousel display (JPG, PNG, WebP)
                      </div>
                      <input
                        ref={multiFileRef}
                        hidden
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={(e) => {
                          receiveFiles(e.target.files);
                          e.target.value = "";
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Error Notification if API fails */}
        {submitError && (
          <div className="mt-3.5 p-3 rounded-lg bg-[#fef2f2] border border-[#fecdca] text-[#b42318] flex items-center gap-2 text-xs font-semibold">
            <FiAlertCircle size={16} className="shrink-0 text-[#d92d20]" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex justify-end max-md:flex-col-reverse gap-2.5 max-md:gap-2 mt-5 max-md:mt-4 w-full">
          <button
            disabled={isSubmitting}
            className="h-10 px-[18px] border border-[#c2c6d5] rounded-lg bg-white text-[#191b23] text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors duration-180 hover:bg-[#f3f3fe] box-border max-md:w-full disabled:opacity-50 disabled:cursor-not-allowed"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            disabled={isSubmitting}
            className="h-10 px-[18px] border-0 rounded-lg bg-[#fd661d] text-white text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors duration-180 hover:bg-[#e25510] box-border max-md:w-full disabled:opacity-60 disabled:cursor-not-allowed"
            type="submit"
          >
            {isSubmitting ? (
              <>
                <FiRefreshCw className="animate-spin" size={14} />
                <span>{initial ? "Saving Changes..." : "Creating Banner..."}</span>
              </>
            ) : (
              <>
                <FiSave />
                <span>{currentInitial || initial ? "Save Changes" : "Create Banner"}</span>
              </>
            )}
          </button>
        </div>
    </>
  );

  if (isPage) {
    return (
      <div className="w-full min-h-[calc(100vh-80px)] bg-[#faf8ff] p-4 sm:p-6 lg:p-8 font-['Manrope',system-ui,sans-serif]">
        <div className="max-w-4xl mx-auto">
          <form
            className="bg-white rounded-[16px] border border-[#c2c6d5]/80 shadow-[0_4px_20px_rgba(17,19,27,0.06)] p-6 sm:p-8 max-md:p-4 relative"
            onSubmit={submit}
          >
            {formContent}
          </form>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="fixed inset-0 z-[110] bg-[#10172f]/50 backdrop-blur-[2px] grid place-items-center p-4 max-md:p-[12px_10px] box-border"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        className="w-[min(720px,100%)] max-h-[92vh] max-md:w-[calc(100vw-20px)] max-md:max-h-[88vh] overflow-y-auto p-5 max-md:p-[18px_14px] rounded-xl bg-white shadow-[0_22px_65px_rgba(16,24,40,0.22)] box-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden m-auto relative"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        {formContent}
      </motion.form>
    </motion.div>
  );
}

class BannerModalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("[BannerModalErrorBoundary] Render crash prevented:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-[110] bg-[#10172f]/50 backdrop-blur-[2px] grid place-items-center p-4">
          <div className="w-[min(500px,100%)] p-6 rounded-xl bg-white shadow-2xl flex flex-col gap-3.5 border border-[#fee4e2]">
            <div className="flex items-center gap-2.5 text-[#b42318]">
              <FiAlertCircle size={22} className="shrink-0" />
              <h3 className="text-base font-extrabold m-0">Unable to load Banner Form</h3>
            </div>
            <p className="text-xs text-[#475467] m-0 leading-relaxed">
              An error occurred while populating this banner record:{" "}
              <strong className="text-[#b42318]">{this.state.error?.message || "Missing banner properties"}</strong>
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#f2f4f7]">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, error: null })}
                className="px-4 py-2 rounded-lg bg-[#0056c3] text-white text-xs font-bold hover:bg-[#0047a4] cursor-pointer"
              >
                Retry Form
              </button>
              <button
                type="button"
                onClick={this.props.onClose}
                className="px-4 py-2 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#191b23] hover:bg-[#f2f4f7] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function BannerModal(props) {
  return (
    <BannerModalErrorBoundary onClose={props.onClose}>
      <BannerModalInner {...props} />
    </BannerModalErrorBoundary>
  );
}