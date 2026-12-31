
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  FiShield,
  FiTruck,
  FiRotateCcw,
  FiCheckCircle,
  FiClock,
  FiSearch,
  FiTrendingUp,
  FiHeart,
  FiUser,
  FiX,
  FiLogOut,
  FiHelpCircle,
  FiBell,
  FiMenu,
  FiChevronDown,
} from "react-icons/fi";
import { HiCheckBadge } from "react-icons/hi2";
import { MdAddShoppingCart } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import {
  getSearchSuggestions,
  getTrendingSearches,
  trackSearch,
} from "../../../services/Customer/productListService";
import { imgUrl } from "../../../services/auth/api";
import { useHeaderFooter } from "../../../context/HeaderFooterContext";
import { useCustomerLayout } from "./CustomerLayout";

const ANNOUNCEMENT_ICONS = {
  shield: FiShield,
  truck: FiTruck,
  rotate: FiRotateCcw,
  check: FiCheckCircle,
  badge: HiCheckBadge,
  clock: FiClock,
};

const EMPTY_SUGGESTIONS = {
  products: [],
  categories: [],
  brands: [],
};

const SUGGESTION_CHIP_CLASS =
  "text-xs px-3 py-1.5 rounded-full bg-[#f3f3fe] hover:bg-[#123B3A] hover:text-white transition-colors cursor-pointer text-[#123B3A]";

export default function CustomerHeader({
  showNavStrip = true,
  theme = "variant5",
  onNavigateToCatalogue,
  onNavigateHome,
  onNavigateToCart,
  onNavigateToWishlist,
  onNavigateToNotifications,
  onNavigateToSettings,
  onNavigateToProfile,
  onNavigateToHelp,
  onLogout,
  wishlistCount: propWishlistCount,
  cartCount: propCartCount,
  notificationCount: propNotificationCount,
  onSearch,
  initialSearchQuery = "",
}) {
  const isInsideLayout = useCustomerLayout();

  if (isInsideLayout) return null;

  const routerNavigate = useNavigate();

  const {
    isLoggedIn,
    userName,
    userEmail,
    logout: contextLogout,
    wishlistCount: ctxWishlistCount,
    cartCount: ctxCartCount,
    notificationCount: ctxNotificationCount,
    storeInfo,
    categories: ctxCategories = [],
    announcementContent = [],
  } = useHeaderFooter();

  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [visible, setVisible] = useState(true);

  const accountDropdownRef = useRef(null);
  const searchRef = useRef(null);
  const headerRef = useRef(null);
  const lastScrollY = useRef(0);
  const searchDebounceRef = useRef(null);
  const suggestReqRef = useRef(0);

  const [searchQuery, setSearchQuery] = useState(initialSearchQuery || "");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [trendingSearches, setTrendingSearches] = useState([]);
  const [searchSuggestions, setSearchSuggestions] =
    useState(EMPTY_SUGGESTIONS);
  const [suggestState, setSuggestState] = useState({
    query: "",
    loading: false,
  });

  const reduceMotion = useReducedMotion();
  const isPetrol = theme === "variant5" || theme === "petrol";

  const navCategories = ctxCategories.map((category) => ({
    name: category.name,
  }));

  const freeShippingAmount = storeInfo?.freeShippingThreshold ?? null;

  const effectiveWishlistCount =
    typeof propWishlistCount === "number" && !isNaN(propWishlistCount)
      ? propWishlistCount
      : typeof ctxWishlistCount === "number" && !isNaN(ctxWishlistCount)
        ? ctxWishlistCount
        : 0;

  const effectiveCartCount =
    typeof propCartCount === "number" && !isNaN(propCartCount)
      ? propCartCount
      : typeof ctxCartCount === "number" && !isNaN(ctxCartCount)
        ? ctxCartCount
        : 0;

  const effectiveNotificationCount =
    typeof propNotificationCount === "number" &&
    !isNaN(propNotificationCount)
      ? propNotificationCount
      : typeof ctxNotificationCount === "number" &&
          !isNaN(ctxNotificationCount)
        ? ctxNotificationCount
        : 0;

  const announcementItems = useMemo(
    () =>
      announcementContent
        .map((item) => {
          let text = item.title || "";

          if (text.includes("{freeShipping}")) {
            if (!freeShippingAmount) return null;

            text = text.replace(
              "{freeShipping}",
              `₹${Number(freeShippingAmount).toLocaleString("en-IN")}`
            );
          }

          if (!text) return null;

          return {
            text,
            icon: ANNOUNCEMENT_ICONS[item.icon] || FiCheckCircle,
          };
        })
        .filter(Boolean),
    [announcementContent, freeShippingAmount]
  );

  const announcementTrack = [
    ...announcementItems,
    ...announcementItems,
    ...announcementItems,
  ];

  useEffect(() => {
    setSearchQuery(initialSearchQuery || "");
  }, [initialSearchQuery]);

  useEffect(() => {
    const handleScroll = () => {
      const current = window.scrollY;

      if (current <= 10 || current < lastScrollY.current) {
        setVisible(true);
      } else {
        setVisible(false);
        setAccountDropdownOpen(false);
      }

      lastScrollY.current = current;
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        accountDropdownRef.current &&
        !accountDropdownRef.current.contains(event.target)
      ) {
        setAccountDropdownOpen(false);
      }

      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setIsSearchFocused(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setAccountDropdownOpen(false);
        setIsSearchFocused(false);
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!headerRef.current) return;

    const updateHeight = () => {
      if (headerRef.current) {
        document.documentElement.style.setProperty(
          "--customer-header-height",
          `${headerRef.current.offsetHeight}px`
        );
      }
    };

    updateHeight();

    const observer = new ResizeObserver(updateHeight);
    observer.observe(headerRef.current);

    return () => observer.disconnect();
  }, [announcementItems.length, searchOpen, showNavStrip]);

  useEffect(() => {
    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
  }, []);

  const goHome = (event) => {
    event?.preventDefault();
    setMobileMenuOpen(false);

    if (onNavigateHome) {
      onNavigateHome();
    } else {
      routerNavigate("/home");
    }
  };

  const goToLogin = (event) => {
    event?.preventDefault();
    setAccountDropdownOpen(false);
    setMobileMenuOpen(false);
    routerNavigate("/login");
  };

  const goToSignup = (event) => {
    event?.preventDefault();
    setAccountDropdownOpen(false);
    setMobileMenuOpen(false);
    routerNavigate("/signup");
  };

  const handleGoToProfile = (event) => {
    event?.preventDefault();
    setAccountDropdownOpen(false);
    setMobileMenuOpen(false);

    if (onNavigateToProfile) {
      onNavigateToProfile();
    } else {
      routerNavigate("/profile");
    }
  };

  const handleLogout = (event) => {
    event?.preventDefault();
    setAccountDropdownOpen(false);
    setMobileMenuOpen(false);

    if (onLogout) {
      onLogout();
      return;
    }

    contextLogout();
    routerNavigate("/login", { replace: true });
  };

  const goToCart = (event) => {
    event?.preventDefault();
    setMobileMenuOpen(false);

    if (onNavigateToCart) {
      onNavigateToCart();
    } else {
      routerNavigate("/cart");
    }
  };

  const goToWishlist = (event) => {
    event?.preventDefault();
    setMobileMenuOpen(false);

    if (onNavigateToWishlist) {
      onNavigateToWishlist();
    } else {
      routerNavigate("/profile?tab=wishlist");
    }
  };

  const goToNotifications = (event) => {
    event?.preventDefault();
    setAccountDropdownOpen(false);
    setMobileMenuOpen(false);

    if (!isLoggedIn) {
      routerNavigate("/login?redirect=/notifications");
      return;
    }

    if (onNavigateToNotifications) {
      onNavigateToNotifications();
    } else {
      routerNavigate("/notifications");
    }
  };

  const goToHelp = (event) => {
    event?.preventDefault();
    setAccountDropdownOpen(false);
    setMobileMenuOpen(false);

    if (onNavigateToHelp) {
      onNavigateToHelp();
    } else {
      routerNavigate("/help");
    }
  };

  const goToCategory = (event, name) => {
    event?.preventDefault();
    setMobileMenuOpen(false);

    const path = name
      ? `/products?category=${encodeURIComponent(name)}`
      : "/products";

    routerNavigate(path);
  };

  const handleSearchFocus = () => {
    setIsSearchFocused(true);

    if (!searchQuery.trim() && trendingSearches.length === 0) {
      getTrendingSearches(6)
        .then((list) => {
          if (Array.isArray(list)) {
            setTrendingSearches(list);
          }
        })
        .catch(() => {});
    }
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);

    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    const requestId = ++suggestReqRef.current;
    const trimmed = value.trim();

    if (!trimmed) {
      setSearchSuggestions(EMPTY_SUGGESTIONS);
      setSuggestState({ query: "", loading: false });
      handleSearchFocus();
      return;
    }

    if (trimmed.length < 2) {
      setSearchSuggestions(EMPTY_SUGGESTIONS);
      setSuggestState({ query: "", loading: false });
      return;
    }

    setSuggestState({
      query: trimmed,
      loading: true,
    });

    searchDebounceRef.current = setTimeout(() => {
      getSearchSuggestions(trimmed, 6)
        .then((response) => {
          if (requestId !== suggestReqRef.current) return;

          setSearchSuggestions({
            products: response?.products || [],
            categories: response?.categories || [],
            brands: response?.brands || [],
          });

          setSuggestState({
            query: trimmed,
            loading: false,
          });
        })
        .catch(() => {
          if (requestId !== suggestReqRef.current) return;

          setSearchSuggestions(EMPTY_SUGGESTIONS);
          setSuggestState({
            query: "",
            loading: false,
          });
        });
    }, 300);
  };

  const closeSearch = () => {
    suggestReqRef.current += 1;
    setIsSearchFocused(false);
    setSearchOpen(false);
  };

  const executeSearch = (term) => {
    const query = (term !== undefined ? term : searchQuery).trim();

    closeSearch();
    setSearchQuery(query);
    setMobileMenuOpen(false);

    if (query.length >= 2) {
      trackSearch(query).catch(() => {});
    }

    if (onSearch) {
      onSearch(query);
    } else {
      routerNavigate(
        query
          ? `/products?q=${encodeURIComponent(query)}`
          : "/products"
      );
    }
  };

  const executeCategory = (name) => {
    closeSearch();
    setSearchQuery("");

    if (onSearch) {
      onSearch("", { category: name });
    } else {
      routerNavigate(
        name
          ? `/products?category=${encodeURIComponent(name)}`
          : "/products"
      );
    }
  };

  const openSuggestedProduct = (id) => {
    closeSearch();
    routerNavigate(`/product/${id}`);
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === "Escape") {
      setIsSearchFocused(false);
      event.currentTarget.blur();
    }
  };

  const renderSearchPanel = () => {
    const query = searchQuery.trim();

    const showTrending =
      isSearchFocused && !query && trendingSearches.length > 0;

    const showSuggestions = isSearchFocused && query.length >= 2;

    if (!showTrending && !showSuggestions) return null;

    if (showTrending) {
      return (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-200 z-[70] p-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#123B3A] uppercase tracking-wider mb-3">
            <FiTrendingUp className="text-[#C7A66A]" />
            Trending Searches
          </div>

          <div className="flex flex-wrap gap-2">
            {trendingSearches.map((item, index) => (
              <button
                key={`${item.term}-${index}`}
                type="button"
                onMouseDown={(event) => {
                  event.preventDefault();
                  executeSearch(item.term);
                }}
                className="px-3 py-1.5 rounded-full text-xs bg-gray-100 hover:bg-[#123B3A] hover:text-white text-[#123B3A] transition-colors"
              >
                {item.hot && (
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-orange-500 mr-1.5" />
                )}
                {item.term}
              </button>
            ))}
          </div>
        </div>
      );
    }

    const { products, categories, brands } = searchSuggestions;
    const hasResults =
      products.length > 0 ||
      categories.length > 0 ||
      brands.length > 0;

    const loading = suggestState.loading;
    const settled = suggestState.query === query && !loading;

    return (
      <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-200 z-[70] p-3 max-h-80 overflow-y-auto">
        {loading && !hasResults && (
          <p className="text-xs text-gray-500 text-center py-3">
            Searching...
          </p>
        )}

        {settled && !hasResults && (
          <p className="text-xs text-gray-500 text-center py-3">
            No matches found for "{query}".
          </p>
        )}

        {categories.length > 0 && (
          <div className="mb-3">
            <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">
              Categories
            </p>

            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onMouseDown={(event) => {
                    event.preventDefault();
                    executeCategory(category);
                  }}
                  className={SUGGESTION_CHIP_CLASS}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        )}

        {brands.length > 0 && (
          <div className="mb-3">
            <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">
              Brands
            </p>

            <div className="flex flex-wrap gap-2">
              {brands.map((brand) => (
                <button
                  key={brand}
                  type="button"
                  onMouseDown={(event) => {
                    event.preventDefault();
                    executeSearch(brand);
                  }}
                  className={SUGGESTION_CHIP_CLASS}
                >
                  {brand}
                </button>
              ))}
            </div>
          </div>
        )}

        {products.length > 0 && (
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">
              Products
            </p>

            {products.map((product) => (
              <button
                key={product.id}
                type="button"
                onMouseDown={(event) => {
                  event.preventDefault();
                  openSuggestedProduct(product.id);
                }}
                className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 text-left"
              >
                <img
                  src={imgUrl(
                    product.imageUrl ||
                      (product.images && product.images[0])
                  )}
                  alt={product.name}
                  className="w-10 h-10 object-cover rounded-lg border border-gray-100"
                />

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-900 truncate">
                    {product.name}
                  </p>
                  <p className="text-[10px] text-gray-500 truncate">
                    {product.brand || product.category}
                  </p>
                </div>

                {product.price !== undefined && (
                  <span className="text-xs font-bold text-[#123B3A]">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          onMouseDown={(event) => {
            event.preventDefault();
            executeSearch(searchQuery);
          }}
          className="w-full mt-2 pt-3 border-t border-gray-100 text-center text-xs font-semibold text-[#123B3A] hover:underline"
        >
          Press Enter to see all results for "{query}"
        </button>
      </div>
    );
  };

  const actionClass =
    "relative flex items-center justify-center gap-1.5 h-10 px-2 sm:px-3 rounded-lg text-white/90 hover:text-white hover:bg-white/10 transition-colors";

  const badgeClass =
    "absolute -top-0.5 right-0 min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center text-[9px] font-bold";

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed top-0 left-0 right-0 z-50 transition-transform duration-300 ${
          visible ? "translate-y-0" : "-translate-y-full"
        } ${
          isPetrol
            ? "bg-[#123B3A] shadow-[0_3px_15px_rgba(0,0,0,0.2)]"
            : "bg-white shadow-md"
        }`}
      >
        {/* Announcement Bar */}
        {announcementItems.length > 0 && (
          <div className="bg-[#0D2D2C] border-b border-white/10 py-1 overflow-hidden">
            <div
              className="overflow-hidden"
              style={{
                maskImage:
                  "linear-gradient(to right, transparent, black 4%, black 96%, transparent)",
              }}
            >
              <motion.div
                className="flex items-center whitespace-nowrap w-max"
                animate={
                  reduceMotion
                    ? {}
                    : { x: ["0%", "-33.333%"] }
                }
                transition={{
                  duration: 28,
                  repeat: Infinity,
                  ease: "linear",
                }}
              >
                {announcementTrack.map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={index}
                      className="flex items-center gap-2 px-5"
                    >
                      <Icon className="text-[#C7A66A] text-xs" />
                      <span className="text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold text-white">
                        {item.text}
                      </span>
                      <span className="text-[#C7A66A] ml-3 text-xs">
                        •
                      </span>
                    </div>
                  );
                })}
              </motion.div>
            </div>
          </div>
        )}

        {/* Compact Main Header */}
        <div className="w-full">
          <div className="h-[58px] sm:h-[64px] px-3 sm:px-6 lg:px-10 flex items-center justify-between gap-2 sm:gap-5">
            {/* Left: Hamburger and Logo */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(true);
                  setAccountDropdownOpen(false);
                }}
                aria-label="Open navigation menu"
                className="w-9 h-9 flex items-center justify-center rounded-lg text-white hover:bg-white/10 transition-colors"
              >
                <FiMenu className="text-xl" />
              </button>

              <a
                href="/"
                onClick={goHome}
                className="text-white font-poppins text-xl sm:text-2xl font-extrabold tracking-tight lowercase hover:text-[#C7A66A] transition-colors"
              >
                amihive<span className="text-[#C7A66A]">.</span>
              </a>
            </div>

            {/* Desktop Search */}
            <div
              ref={searchRef}
              className="hidden md:block flex-1 max-w-xl relative"
            >
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  executeSearch(searchQuery);
                }}
                className="relative flex items-center"
              >
                <FiSearch className="absolute left-3.5 text-gray-400 text-base pointer-events-none" />

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) =>
                    handleSearchChange(event.target.value)
                  }
                  onFocus={handleSearchFocus}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Search products, brands and categories..."
                  autoComplete="off"
                  className="w-full h-10 pl-10 pr-4 rounded-lg bg-white text-gray-900 text-sm placeholder:text-gray-400 border border-white/20 focus:outline-none focus:ring-2 focus:ring-[#C7A66A]"
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => handleSearchChange("")}
                    className="absolute right-3 text-gray-400 hover:text-gray-800"
                    aria-label="Clear search"
                  >
                    <FiX />
                  </button>
                )}
              </form>

              {renderSearchPanel()}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-0.5 sm:gap-2">
              {/* Mobile Search Toggle */}
              <button
                type="button"
                onClick={() => {
                  setSearchOpen((previous) => !previous);
                  setMobileMenuOpen(false);
                }}
                aria-label="Toggle search"
                className={`${actionClass} md:hidden`}
              >
                {searchOpen ? (
                  <FiX className="text-lg" />
                ) : (
                  <FiSearch className="text-lg" />
                )}
              </button>

              {/* Notifications */}
              <button
                type="button"
                onClick={goToNotifications}
                aria-label="Notifications"
                className={`${actionClass} hidden sm:flex`}
              >
                <FiBell className="text-lg text-[#C7A66A]" />
                <span className="hidden lg:inline text-xs font-semibold">
                  Alerts
                </span>

                {effectiveNotificationCount > 0 && (
                  <span className={`${badgeClass} bg-orange-600 text-white`}>
                    {effectiveNotificationCount > 99
                      ? "99+"
                      : effectiveNotificationCount}
                  </span>
                )}
              </button>

              {/* Wishlist */}
              <button
                type="button"
                onClick={goToWishlist}
                aria-label="Wishlist"
                className={actionClass}
              >
                <FiHeart className="text-lg text-[#C7A66A]" />
                <span className="hidden sm:inline text-xs font-semibold">
                  Wishlist
                </span>

                {effectiveWishlistCount > 0 && (
                  <span
                    className={`${badgeClass} bg-[#C7A66A] text-[#123B3A]`}
                  >
                    {effectiveWishlistCount > 99
                      ? "99+"
                      : effectiveWishlistCount}
                  </span>
                )}
              </button>

              {/* Cart */}
              <button
                type="button"
                onClick={goToCart}
                aria-label="Shopping cart"
                className={actionClass}
              >
                <MdAddShoppingCart className="text-xl text-[#C7A66A]" />
                <span className="hidden sm:inline text-xs font-semibold">
                  Cart
                </span>

                {effectiveCartCount > 0 && (
                  <span
                    className={`${badgeClass} bg-[#34745F] text-white`}
                  >
                    {effectiveCartCount > 99
                      ? "99+"
                      : effectiveCartCount}
                  </span>
                )}
              </button>

              {/* Account */}
              <div className="relative" ref={accountDropdownRef}>
                <button
                  type="button"
                  onClick={() =>
                    setAccountDropdownOpen((previous) => !previous)
                  }
                  aria-label="Account menu"
                  aria-expanded={accountDropdownOpen}
                  className="h-9 px-2 sm:px-3 flex items-center gap-1.5 rounded-lg text-white hover:bg-white/10 transition-colors"
                >
                  {isLoggedIn ? (
                    <span className="w-6 h-6 rounded-full bg-[#C7A66A] text-[#123B3A] text-xs font-bold flex items-center justify-center uppercase">
                      {(userName?.[0] || "U").toUpperCase()}
                    </span>
                  ) : (
                    <FiUser className="text-lg text-[#C7A66A]" />
                  )}

                  <span className="hidden sm:inline text-xs font-semibold">
                    {isLoggedIn ? "Account" : "Login"}
                  </span>

                  <FiChevronDown
                    className={`hidden sm:block text-xs transition-transform ${
                      accountDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {accountDropdownOpen && (
                    <motion.div
                      initial={{
                        opacity: 0,
                        y: 8,
                        scale: 0.97,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        scale: 1,
                      }}
                      exit={{
                        opacity: 0,
                        y: 6,
                        scale: 0.97,
                      }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 top-full mt-3 w-64 max-w-[calc(100vw-20px)] bg-white rounded-xl shadow-2xl border border-gray-100 p-4 text-gray-800 z-[80]"
                    >
                      {isLoggedIn ? (
                        <>
                          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
                            <div className="w-10 h-10 rounded-full bg-[#123B3A] text-white flex items-center justify-center font-bold">
                              {(userName?.[0] || "U").toUpperCase()}
                            </div>

                            <div className="min-w-0">
                              <p className="text-sm font-bold truncate">
                                Hi, {userName || "Customer"}
                              </p>
                              {userEmail && (
                                <p className="text-xs text-gray-500 truncate">
                                  {userEmail}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="pt-2 space-y-1">
                            <button
                              type="button"
                              onClick={handleGoToProfile}
                              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-gray-50"
                            >
                              <FiUser />
                              Profile
                            </button>

                            <button
                              type="button"
                              onClick={goToNotifications}
                              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm hover:bg-gray-50"
                            >
                              <span className="flex items-center gap-3">
                                <FiBell />
                                Notifications
                              </span>

                              {effectiveNotificationCount > 0 && (
                                <span className="bg-orange-600 text-white rounded-full px-2 py-0.5 text-[10px]">
                                  {effectiveNotificationCount}
                                </span>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={goToHelp}
                              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-gray-50"
                            >
                              <FiHelpCircle />
                              Help &amp; FAQ
                            </button>

                            <div className="border-t border-gray-100 my-2" />

                            <button
                              type="button"
                              onClick={handleLogout}
                              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-600 hover:bg-red-50"
                            >
                              <FiLogOut />
                              Logout
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={goToLogin}
                            className="w-full py-3 rounded-lg bg-[#C7A66A] hover:bg-[#B28E52] text-[#123B3A] font-bold text-xs tracking-wider"
                          >
                            LOGIN
                          </button>

                          <p className="text-center text-xs text-gray-500 mt-3">
                            New customer?{" "}
                            <button
                              type="button"
                              onClick={goToSignup}
                              className="font-bold text-[#123B3A] hover:underline"
                            >
                              Sign Up
                            </button>
                          </p>

                          <div className="border-t border-gray-100 my-3" />

                          <button
                            type="button"
                            onClick={goToHelp}
                            className="w-full flex items-center gap-3 px-2 py-2 rounded-lg text-sm hover:bg-gray-50"
                          >
                            <FiHelpCircle />
                            Help &amp; FAQ
                          </button>
                        </>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Search Panel - Mobile */}
          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="md:hidden px-3 pb-3 overflow-visible"
              >
                <div className="relative" ref={searchRef}>
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      executeSearch(searchQuery);
                    }}
                    className="flex items-center gap-2"
                  >
                    <div className="relative flex-1">
                      <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(event) =>
                          handleSearchChange(event.target.value)
                        }
                        onFocus={handleSearchFocus}
                        onKeyDown={handleSearchKeyDown}
                        placeholder="Search products..."
                        autoComplete="off"
                        className="w-full h-10 pl-9 pr-3 rounded-lg bg-white text-gray-900 text-sm border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#C7A66A]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="h-10 px-4 rounded-lg bg-[#C7A66A] text-[#123B3A] font-bold text-xs"
                    >
                      Search
                    </button>
                  </form>

                  {renderSearchPanel()}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Category Navigation */}
        {showNavStrip && (
          <div className="bg-[#0E3231] border-t border-white/10">
            <nav
              aria-label="Product categories"
              className="flex items-center gap-2 px-3 sm:px-6 lg:px-10 py-2 overflow-x-auto no-scrollbar"
            >
              <button
                type="button"
                onClick={(event) => goToCategory(event, null)}
                className="shrink-0 px-3 py-1.5 rounded-md bg-white/10 text-white text-xs font-semibold hover:bg-white/20"
              >
                All Categories
              </button>

              {navCategories.map((category) => (
                <button
                  key={category.name}
                  type="button"
                  onClick={(event) =>
                    goToCategory(event, category.name)
                  }
                  className="shrink-0 px-3 py-1.5 rounded-md text-[#DDE9E4] text-xs font-medium hover:bg-white/10 hover:text-white"
                >
                  {category.name}
                </button>
              ))}
            </nav>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm"
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{
                type: "tween",
                duration: 0.25,
                ease: "easeOut",
              }}
              className="fixed top-0 bottom-0 left-0 w-[82%] max-w-[320px] z-[100] bg-[#0E3231] text-white shadow-2xl flex flex-col"
            >
              <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 bg-[#0D2D2C]">
                <a
                  href="/"
                  onClick={goHome}
                  className="font-poppins text-xl font-extrabold lowercase"
                >
                  amihive<span className="text-[#C7A66A]">.</span>
                </a>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/10"
                >
                  <FiX className="text-xl" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4">
                <p className="px-2 mb-3 text-[11px] font-bold uppercase tracking-wider text-[#C7A66A]">
                  Browse Categories
                </p>

                <button
                  type="button"
                  onClick={(event) => goToCategory(event, null)}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-white/10"
                >
                  All Categories
                </button>

                {navCategories.map((category) => (
                  <button
                    key={category.name}
                    type="button"
                    onClick={(event) =>
                      goToCategory(event, category.name)
                    }
                    className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:text-white hover:bg-white/10"
                  >
                    {category.name}
                  </button>
                ))}

                <div className="border-t border-white/10 my-4" />

                <p className="px-2 mb-3 text-[11px] font-bold uppercase tracking-wider text-[#C7A66A]">
                  Quick Links
                </p>

                <button
                  type="button"
                  onClick={(event) => goToCategory(event, null)}
                  className="w-full text-left px-3 py-3 rounded-lg text-sm hover:bg-white/10"
                >
                  Explore Catalogue
                </button>

                <button
                  type="button"
                  onClick={goToWishlist}
                  className="w-full flex items-center justify-between px-3 py-3 rounded-lg text-sm hover:bg-white/10"
                >
                  <span className="flex items-center gap-3">
                    <FiHeart className="text-[#C7A66A]" />
                    Wishlist
                  </span>

                  {effectiveWishlistCount > 0 && (
                    <span className="bg-[#C7A66A] text-[#123B3A] rounded-full px-2 py-0.5 text-[10px] font-bold">
                      {effectiveWishlistCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={goToCart}
                  className="w-full flex items-center justify-between px-3 py-3 rounded-lg text-sm hover:bg-white/10"
                >
                  <span className="flex items-center gap-3">
                    <MdAddShoppingCart className="text-[#C7A66A] text-lg" />
                    Shopping Cart
                  </span>

                  {effectiveCartCount > 0 && (
                    <span className="bg-[#34745F] text-white rounded-full px-2 py-0.5 text-[10px] font-bold">
                      {effectiveCartCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={goToNotifications}
                  className="w-full flex items-center justify-between px-3 py-3 rounded-lg text-sm hover:bg-white/10"
                >
                  <span className="flex items-center gap-3">
                    <FiBell className="text-[#C7A66A]" />
                    Notifications
                  </span>

                  {effectiveNotificationCount > 0 && (
                    <span className="bg-orange-600 text-white rounded-full px-2 py-0.5 text-[10px] font-bold">
                      {effectiveNotificationCount}
                    </span>
                  )}
                </button>

                <div className="border-t border-white/10 my-4" />

                <p className="px-2 mb-3 text-[11px] font-bold uppercase tracking-wider text-[#C7A66A]">
                  Account
                </p>

                {isLoggedIn ? (
                  <>
                    <div className="px-3 py-3 mb-2 rounded-lg bg-white/5">
                      <p className="text-sm font-semibold">
                        {userName || "Customer"}
                      </p>
                      {userEmail && (
                        <p className="text-xs text-white/50 truncate mt-1">
                          {userEmail}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleGoToProfile}
                      className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm hover:bg-white/10"
                    >
                      <FiUser className="text-[#C7A66A]" />
                      Profile
                    </button>

                    <button
                      type="button"
                      onClick={goToHelp}
                      className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm hover:bg-white/10"
                    >
                      <FiHelpCircle className="text-[#C7A66A]" />
                      Help &amp; FAQ
                    </button>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm text-red-300 hover:bg-red-500/10"
                    >
                      <FiLogOut />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={goToLogin}
                      className="w-full py-3 rounded-lg bg-[#C7A66A] text-[#123B3A] font-bold text-xs tracking-wider"
                    >
                      LOGIN
                    </button>

                    <p className="text-center text-xs text-white/60 mt-3">
                      New customer?{" "}
                      <button
                        type="button"
                        onClick={goToSignup}
                        className="font-bold text-[#C7A66A]"
                      >
                        Sign Up
                      </button>
                    </p>
                  </>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
