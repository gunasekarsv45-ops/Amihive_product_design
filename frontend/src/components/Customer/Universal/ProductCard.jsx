import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiHeart,
  FiShoppingBag,
  FiChevronLeft,
  FiChevronRight,
  FiEye,
  FiClock,
  FiMapPin,
} from "react-icons/fi";
import { BsStarFill, BsStarHalf, BsStar } from "react-icons/bs";
import { RiTimerFlashLine } from "react-icons/ri";
import AddToCartButton from "./AddToCartButton.jsx";
import NotifyMeButton from "./NotifyMeButton.jsx";
import { getAverageRating, getReviewCount } from "../../../services/Customer/reviewService";
import { notifyMeService } from "../../../services/Customer/notifyMeService";

export default function ProductCard({
  product,
  id: propId,
  name: propName,
  title: propTitle,
  brand: propBrand,
  subtitle: propSubtitle,
  ref: productRef,
  guild: propGuild,
  spec: propSpec,
  price: propPrice,
  priceFormatted,
  originalPrice: propOriginalPrice,
  originalPriceFormatted,
  mrp: propMrp,
  discount: propDiscount,
  badge: propBadge,
  badgeColor: propBadgeColor,
  tag: propTag,
  city: propCity,
  showCity = false,
  showDeal = false,
  stock,
  inStock: propInStock,
  stockLeft,
  savings,
  rating: propRating,
  reviews: propReviews,
  dealEnds: propDealEnds,
  image: propImage,
  img: propImg,
  images: propImages,
  alt: propAlt,
  isTeaser = false,
  teaserActionText = "Join Priority Registry",
  isWishlisted: controlledWishlisted,
  onWishlistToggle,
  onAddToCart,
  onBuyNow,
  onQuickView,
  showQuickView = false,
  actionLabel = "Add to Cart",
  showAction = true,
  onClick,
  onProductClick,
  compact = false,
  className = "",
}) {
  const navigate = useNavigate();
  const [internalWishlisted, setInternalWishlisted] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [liveRating, setLiveRating] = useState(null);
  const [liveReviews, setLiveReviews] = useState(null);
  const [notifySubscribed, setNotifySubscribed] = useState(false);
  const [notifyLoading, setNotifyLoading] = useState(false);
  const [notifyFeedback, setNotifyFeedback] = useState("");
  const [inStockOverride, setInStockOverride] = useState(null);

  const p = product || {};
  const id = propId ?? p.id;

  const computedInStock =
    propInStock !== undefined
      ? Boolean(propInStock)
      : p.inStock !== undefined
      ? Boolean(p.inStock)
      : typeof stock === "number"
      ? stock > 0
      : typeof p.stock === "number"
      ? p.stock > 0
      : typeof stock === "string" && stock.toLowerCase().includes("out of stock")
      ? false
      : p.availableStock !== undefined && p.availableStock !== null
      ? Number(p.availableStock) > 0
      : true;

  const isInStock = inStockOverride !== null ? inStockOverride : computedInStock;

  // Sync Notify Me subscription state when out of stock and logged in
  useEffect(() => {
    if (!id || isInStock) return;
    let isMounted = true;

    if (notifyMeService.isAuthenticated()) {
      notifyMeService.getMyAlertIdsCached().then((ids) => {
        if (isMounted) {
          setNotifySubscribed(ids.has(Number(id)));
        }
      });
    }

    const onNotifyChanged = (e) => {
      if (e?.detail && String(e.detail.productId) === String(id)) {
        setNotifySubscribed(Boolean(e.detail.subscribed));
        if (typeof e.detail.inStock === "boolean") {
          setInStockOverride(e.detail.inStock);
        }
      }
    };
    window.addEventListener("amihive:notify-me-changed", onNotifyChanged);

    return () => {
      isMounted = false;
      window.removeEventListener("amihive:notify-me-changed", onNotifyChanged);
    };
  }, [id, isInStock]);

  // Fetch rating and review count from backend API / database if not passed
  useEffect(() => {
    if (id && propRating === undefined && p.rating === undefined) {
      let isMounted = true;
      getAverageRating(id)
        .then((res) => {
          if (isMounted) {
            const avg = typeof res?.data === "number" ? res.data : res?.data?.data ?? 0;
            setLiveRating(Number(avg) || 0);
          }
        })
        .catch(() => {});

      getReviewCount(id)
        .then((res) => {
          if (isMounted) {
            const cnt = typeof res?.data === "number" ? res.data : res?.data?.data ?? 0;
            setLiveReviews(Number(cnt) || 0);
          }
        })
        .catch(() => {});

      return () => {
        isMounted = false;
      };
    }
  }, [id, propRating, p.rating]);

  const name = propName ?? p.name;
  const title = propTitle ?? p.title;
  const brand = propBrand ?? p.brand;
  const subtitle = propSubtitle ?? p.subtitle;
  const guild = propGuild ?? p.guild;
  const spec = propSpec ?? p.spec;
  const price = propPrice ?? p.price;
  const originalPrice = propOriginalPrice ?? p.originalPrice;
  const mrp = propMrp ?? p.mrp;
  const discount = propDiscount ?? p.discount;
  const badge = propBadge ?? p.badge;
  const badgeColor = propBadgeColor ?? p.badgeColor;
  const tag = propTag ?? p.tag;
  const city = propCity ?? (showCity || p.city ? p.city : null);
  const rating = liveRating !== null ? liveRating : (propRating ?? p.rating ?? 0);
  const reviews = liveReviews !== null ? liveReviews : (propReviews ?? p.reviews ?? p.reviewCount ?? 0);
  const dealEnds = propDealEnds ?? (showDeal || p.dealEnds ? p.dealEnds : null);
  const image = propImage ?? p.image;
  const img = propImg ?? p.img;
  const images = propImages ?? p.images;
  const alt = propAlt ?? p.alt;

  const productName = name || title || "Luxury Timepiece";
  const brandSubtitle = brand || subtitle || productRef || guild || "";

  // Normalize images (transparent 1x1 placeholder when a product has no image)
  const rawImages = images || (image ? [image] : img ? [img] : []);
  const imageList =
    Array.isArray(rawImages) && rawImages.length > 0
      ? rawImages
      : [
          "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
        ];
  const totalImages = imageList.length;
  const currentImg = imageList[activeImageIndex] || imageList[0];

  // Rating & review parsing (default to 0 when no reviews have been given)
  let ratingVal = 0;
  let reviewCount = reviews;
  if (typeof rating === "number") {
    ratingVal = rating;
  } else if (typeof rating === "string") {
    const match = rating.match(/([\d.]+)(?:\s*\(([\d]+)\))?/);
    if (match) {
      ratingVal = parseFloat(match[1]) || 0;
      if (match[2] && !reviewCount) reviewCount = match[2];
    }
  }

  const numReviews = Number(reviewCount) || 0;
  const hasReviews =
    numReviews > 0 ||
    (typeof reviewCount === "string" && reviewCount.trim() !== "" && reviewCount.trim() !== "0");

  // Price formatting
  const formatPriceVal = (val) => {
    if (!val && val !== 0) return null;
    if (typeof val === "string") return val;
    return `₹${val.toLocaleString("en-IN")}`;
  };

  const displayPrice =
    priceFormatted || formatPriceVal(price) || "—";
  const displayOriginalPrice =
    originalPriceFormatted ||
    formatPriceVal(originalPrice) ||
    formatPriceVal(mrp) ||
    null;

  // Badge resolution
  const badgeText = !isInStock
    ? "Out of Stock"
    : badge || (stockLeft ? `${stockLeft} Left` : null) || discount;
  const resolvedBadgeColor =
    !isInStock
      ? "bg-[#C95F50] text-white"
      : badgeColor ||
        (discount || (badge && (String(badge).toLowerCase().includes("save") || String(badge).toLowerCase().includes("deal") || String(badge).toLowerCase().includes("flash") || String(badge).toLowerCase().includes("left") || String(badge).toLowerCase().includes("rare") || String(badge).toLowerCase().includes("limited")))
          ? "bg-[#C95F50] text-white"
          : badge && (String(badge).toLowerCase().includes("artisan") || String(badge).toLowerCase().includes("pick") || String(badge).toLowerCase().includes("trending"))
          ? "bg-[#C7A66A] text-[#171B1B]"
          : badge && (String(badge).toLowerCase().includes("top") || String(badge).toLowerCase().includes("bestseller") || String(badge).toLowerCase().includes("atelier") || String(badge).toLowerCase().includes("special"))
          ? "bg-[#34745F] text-white"
          : "bg-[#123B3A] text-white");

  // Discount percentage above original strikethrough price
  let percentText = null;
  if (discount) {
    const match = String(discount).match(/(\d+)%/);
    if (match) {
      percentText = `${match[1]}% OFF`;
    } else {
      percentText = String(discount).toUpperCase();
    }
  }

  if (!percentText && (displayOriginalPrice || mrp || originalPrice) && (displayPrice || price)) {
    const numPrice = Number(String(price || displayPrice).replace(/[^\d.]/g, ""));
    const numMrp = Number(String(originalPrice || mrp || displayOriginalPrice).replace(/[^\d.]/g, ""));
    if (numMrp > numPrice && numPrice > 0) {
      const pct = Math.round(((numMrp - numPrice) / numMrp) * 100);
      if (pct > 0) {
        percentText = `${pct}% OFF`;
      }
    }
  }

  // Wishlist state
  const isWish =
    controlledWishlisted !== undefined
      ? controlledWishlisted
      : internalWishlisted;

  const handleWishlistClick = (e) => {
    e.stopPropagation();
    const next = !isWish;
    setInternalWishlisted(next);
    if (onWishlistToggle) {
      onWishlistToggle(id, next);
    }
  };

  const prevImage = (e) => {
    e.stopPropagation();
    setActiveImageIndex((prev) => (prev - 1 + totalImages) % totalImages);
  };

  const nextImage = (e) => {
    e.stopPropagation();
    setActiveImageIndex((prev) => (prev + 1) % totalImages);
  };

  const handleCardClick = () => {
    if (onClick) {
      onClick({ id, name: productName });
    } else if (onProductClick) {
      onProductClick({ id, title: productName, name: productName });
    } else if (id) {
      navigate(`/product/${id}`);
    } else {
      navigate("/product/1");
    }
  };

  const handleActionClick = (e) => {
    e.stopPropagation();
    if (isTeaser) {
      if (onAddToCart) onAddToCart(productName);
      return;
    }
    if (onAddToCart) {
      onAddToCart({ id, name: productName, price: displayPrice, image: currentImg });
    }
  };

  const handleQuickViewClick = (e) => {
    e.stopPropagation();
    if (onQuickView) {
      onQuickView({ id, title: productName, name: productName, price: displayPrice });
    }
  };

  const showCardFeedback = (msg) => {
    setNotifyFeedback(msg);
    setTimeout(() => {
      setNotifyFeedback("");
    }, 3500);
  };

  const handleNotifyClick = (e) => {
    if (e?.stopPropagation) e.stopPropagation();
    if (!id || notifyLoading) return Promise.resolve(false);

    if (!notifyMeService.isAuthenticated()) {
      navigate(
        "/login?redirect=" +
          encodeURIComponent(window.location.pathname + window.location.search),
        {
          state: {
            message: "Please sign in to get notified when this product is back in stock.",
          },
        }
      );
      return Promise.resolve(false);
    }

    setNotifyLoading(true);
    const request = notifySubscribed
      ? notifyMeService.unsubscribe(id).then((data) => {
          setNotifySubscribed(Boolean(data?.subscribed ?? false));
          showCardFeedback("Notify Me turned off.");
          return true;
        })
      : notifyMeService.subscribe(id).then((data) => {
          setNotifySubscribed(Boolean(data?.subscribed ?? true));
          showCardFeedback("We will notify you when back in stock.");
          return true;
        });

    return request
      .catch((err) => {
        if (err?.status === 401) {
          navigate(
            "/login?redirect=" +
              encodeURIComponent(window.location.pathname + window.location.search)
          );
          return false;
        }
        if (err?.status === 409) {
          setInStockOverride(true);
          setNotifySubscribed(false);
        }
        showCardFeedback(err?.message || "Could not update Notify Me alert.");
        return false;
      })
      .finally(() => {
        setNotifyLoading(false);
      });
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      onClick={handleCardClick}
      className={`rounded-2xl bg-white border border-[#DDE9E4] shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col group overflow-hidden cursor-pointer h-full ${className}`}
      role="link"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && e.key === "Enter") handleCardClick();
      }}
    >
      {/* Visual Asset Container */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#F7F6F2] select-none group flex-shrink-0">
        <AnimatePresence mode="wait">
          <motion.img
            key={activeImageIndex}
            src={currentImg}
            alt={alt || productName}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.2 }}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </AnimatePresence>

        {/* Manual Arrow Controls (Visible when multi-image) */}
        {totalImages > 1 && (
          <>
            <button
              type="button"
              onClick={prevImage}
              aria-label="Previous image"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center transition-all z-20 shadow-md cursor-pointer opacity-90 md:opacity-0 md:group-hover:opacity-100"
            >
              <FiChevronLeft className="text-base" />
            </button>
            <button
              type="button"
              onClick={nextImage}
              aria-label="Next image"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center transition-all z-20 shadow-md cursor-pointer opacity-90 md:opacity-0 md:group-hover:opacity-100"
            >
              <FiChevronRight className="text-base" />
            </button>
          </>
        )}

        {/* Dot Indicators */}
        {totalImages > 1 && (
          <div className="absolute bottom-2.5 left-0 right-0 flex justify-center gap-1.5 z-20 pointer-events-none">
            {imageList.map((_, i) => (
              <span
                key={i}
                className={`rounded-full transition-all ${
                  i === activeImageIndex
                    ? "w-4 h-1.5 bg-white shadow-xs"
                    : "w-1.5 h-1.5 bg-white/50"
                }`}
              />
            ))}
          </div>
        )}

        {/* Top Badges / Tag Pill Container (side-by-side flex to prevent overlap) */}
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 max-w-[calc(100%-52px)] flex-wrap">
          {badgeText && (
            <span
              className={`rounded-full px-2.5 py-1 font-label-caps text-[10px] uppercase font-bold tracking-wider shadow-xs ${resolvedBadgeColor}`}
            >
              {badgeText}
            </span>
          )}
          {tag && tag !== badgeText && (
            <span className="font-label-caps text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#123B3A] text-white shadow-xs pointer-events-none">
              {tag}
            </span>
          )}
        </div>

        {/* Top-Right Wishlist Heart Button */}
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={handleWishlistClick}
          aria-label="Wishlist"
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center transition-colors hover:bg-white text-[#123B3A] shadow-xs cursor-pointer"
        >
          <FiHeart
            className={`text-base transition-colors ${
              isWish ? "fill-[#C95F50] text-[#C95F50]" : "text-[#123B3A]"
            }`}
          />
        </motion.button>
      </div>

      {/* Content Area */}
      <div className={`${compact ? "p-3" : "p-4"} flex flex-col flex-1 justify-between`}>
        {/* Top Product Information */}
        <div className="flex flex-col">
          {/* Title */}
          <h3 className="font-title-editorial text-sm sm:text-base font-bold text-[#171B1B] truncate group-hover:text-[#123B3A] transition-colors mb-1" title={productName}>
            {productName}
          </h3>

          {/* Subtitle / Brand & Rating Row (below title, rating at right side) */}
          <div className="flex items-center justify-between gap-2 mb-1 min-h-[16px]">
            <p className="font-body-sm text-xs text-[#707776] truncate m-0 flex-1 min-w-0" title={brandSubtitle || ""}>
              {brandSubtitle}
            </p>
            {/* Rating Stars: Shows outline of stars when there are no reviews, filled/half when reviewed */}
            <div className="flex items-center gap-1 flex-shrink-0 ml-auto">
              <div className="flex text-[#C7A66A]">
                {[1, 2, 3, 4, 5].map((s) =>
                  ratingVal >= s ? (
                    <BsStarFill key={s} className="text-[11px]" />
                  ) : ratingVal >= s - 0.5 ? (
                    <BsStarHalf key={s} className="text-[11px]" />
                  ) : (
                    <BsStar key={s} className="text-[11px]" />
                  )
                )}
              </div>
              <span className="font-label-caps text-[10px] text-[#707776]">
                {hasReviews ? `(${reviewCount})` : ratingVal > 0 ? `(${ratingVal.toFixed(1)})` : "(0)"}
              </span>
            </div>
          </div>

          {/* City tag for trending */}
          {city && (
            <div className="flex items-center gap-1 mb-1">
              <FiMapPin className="text-[11px] text-[#123B3A]" />
              <span className="font-label-caps text-[10px] uppercase text-[#123B3A] font-bold">
                Trending in {city}
              </span>
            </div>
          )}

          {/* Technical Specs Callout */}
          {spec && (
            <p className="font-body-sm text-[11px] text-[#707776]/90 truncate mb-1">
              {spec}
            </p>
          )}

          {/* Deal Timer */}
          {dealEnds && (
            <div className="flex items-center gap-1 mt-1 mb-2">
              <RiTimerFlashLine className="text-[#C95F50] text-xs animate-pulse" />
              <span className="font-label-caps text-[10px] text-[#C95F50] uppercase font-bold">
                Ends in {dealEnds}
              </span>
            </div>
          )}
        </div>

        {/* Bottom Section: Price & Action */}
        <div className="mt-auto pt-2 flex flex-col">
          {/* Pricing Row with min-height to ensure consistent baseline */}
          <div className="min-h-[40px] flex items-end justify-between gap-2">
            <div className="flex items-end gap-2.5">
              {displayOriginalPrice && (
                <div className="flex flex-col">
                  {percentText && (
                    <span className="font-label-caps text-[9px] sm:text-[9.5px] font-extrabold text-[#C95F50] bg-[#C95F50]/10 border border-[#C95F50]/20 px-1.5 py-0.5 rounded w-fit leading-none mb-1">
                      {percentText}
                    </span>
                  )}
                  <span className="font-body-sm text-xs text-[#707776] line-through leading-none">
                    {displayOriginalPrice}
                  </span>
                </div>
              )}
              <span className="font-numeric-price text-numeric-price text-[#123B3A] font-bold leading-none">
                {displayPrice}
              </span>
            </div>
            {(stock || !isInStock) && (
              <span
                className={`text-[10px] font-label-caps uppercase font-bold ${
                  !isInStock ? "text-[#C95F50]" : "text-[#34745F]"
                }`}
              >
                {!isInStock ? "Out of Stock" : stock}
              </span>
            )}
            {savings && (
              <span className="text-[10px] font-label-caps uppercase font-bold text-[#34745F]">
                {savings}
              </span>
            )}
          </div>
        </div>

        {/* Action Button(s) */}
        {showAction && (
          isTeaser ? (
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleActionClick}
              className="mt-3 w-full h-10 flex items-center justify-center gap-2 rounded-lg font-label-caps text-label-caps uppercase tracking-wider font-bold transition-all bg-[#123B3A] hover:bg-[#0D2D2C] text-white shadow-xs cursor-pointer"
            >
              <FiClock className="text-sm" />
              <span>{teaserActionText}</span>
            </motion.button>
          ) : !isInStock ? (
            <div className="mt-3 flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <NotifyMeButton
                  subscribed={notifySubscribed}
                  onToggle={handleNotifyClick}
                  disabled={notifyLoading}
                  className="flex-1 h-10"
                />
                {(showQuickView || onQuickView) && (
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleQuickViewClick}
                    title="Quick View"
                    aria-label="Quick View"
                    className="w-10 h-10 rounded-xl bg-[#F7F6F2] hover:bg-[#DDE9E4] text-[#123B3A] border border-[#DDE9E4] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <FiEye className="text-base" />
                  </motion.button>
                )}
              </div>
              {notifyFeedback && (
                <p className="text-[10px] font-body-sm text-[#123B3A] text-center leading-tight">
                  {notifyFeedback}
                </p>
              )}
            </div>
          ) : showQuickView || onQuickView ? (
            <div className="mt-3 flex items-center gap-2">
              <AddToCartButton
                onAdd={handleActionClick}
                className="flex-1 h-10"
                labels={{ idle: actionLabel || "Add to Cart", loading: "Adding...", done: "Added!" }}
              />
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleQuickViewClick}
                title="Quick View"
                aria-label="Quick View"
                className="w-10 h-10 rounded-xl bg-[#F7F6F2] hover:bg-[#DDE9E4] text-[#123B3A] border border-[#DDE9E4] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <FiEye className="text-base" />
              </motion.button>
            </div>
          ) : (
            <AddToCartButton
              onAdd={handleActionClick}
              className="mt-3 w-full h-10"
              labels={{ idle: actionLabel || "Add to Cart", loading: "Adding...", done: "Added!" }}
            />
          )
        )}
      </div>
    </motion.div>
  );
}