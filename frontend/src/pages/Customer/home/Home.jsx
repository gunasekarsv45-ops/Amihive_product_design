import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useNow } from "../../../hooks/useCountdown";
import { homeService } from "../../../services/Customer/homeService";
import {
  CustomerHeader,
  MasterFooter,
} from "../../../components/Customer/Universal";
import {
  HomePageContent,
  HomeToast,
} from "../../../components/Customer/Home";
import { useHeaderFooter } from "../../../context/HeaderFooterContext";

export default function Home({
  onNavigateToCatalogue,
  onNavigateToProductDetail,
  onNavigateToCart,
}) {
  // Re-render every 30s so the flash-deal countdown labels stay fresh
  useNow(30000);

  let routerNavigate;
  try {
    routerNavigate = useNavigate();
  } catch (e) {
    routerNavigate = null;
  }

  const handleCatalogue = (opts) => {
    if (typeof opts === "string") {
      if (routerNavigate) routerNavigate(opts);
      else window.location.href = opts;
      return;
    }
    if (onNavigateToCatalogue) onNavigateToCatalogue(opts);
    else if (routerNavigate) {
      if (opts?.category) {
        routerNavigate(`/products?category=${encodeURIComponent(opts.category)}`);
      } else {
        routerNavigate(opts?.design ? `/products?design=${opts.design}` : "/products");
      }
    } else {
      const url = new URL(window.location.href);
      url.searchParams.set("page", "chrono");
      if (opts?.category) url.searchParams.set("category", String(opts.category));
      if (opts?.design) url.searchParams.set("design", String(opts.design));
      window.location.href = url.toString();
    }
  };

  const handleProductDetail = (opts) => {
    if (onNavigateToProductDetail) onNavigateToProductDetail(opts);
    else if (routerNavigate) {
      const prodId = opts?.id;
      if (!prodId) return;
      routerNavigate(opts?.design ? `/product/${prodId}?design=${opts.design}` : `/product/${prodId}`);
    } else {
      const prodId = opts?.id;
      if (!prodId) return;
      const url = new URL(window.location.href);
      url.searchParams.set("page", "productdetail");
      url.searchParams.set("id", String(prodId));
      if (opts?.design) url.searchParams.set("design", String(opts.design));
      window.location.href = url.toString();
    }
  };

  const handleCart = () => {
    if (onNavigateToCart) onNavigateToCart();
    else if (routerNavigate) {
      routerNavigate("/cart");
    } else {
      const url = new URL(window.location.href);
      url.searchParams.set("page", "cart");
      window.location.href = url.toString();
    }
  };

  // State: Categories, Flash Deals, Bestsellers
  const [apiCategories, setApiCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [flashDeals, setFlashDeals] = useState([]);
  const [flashDealsLoading, setFlashDealsLoading] = useState(true);

  const [bestsellersList, setBestsellersList] = useState([]);
  const [bestsellersLoading, setBestsellersLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");

  const [wishlist, setWishlist] = useState({});
  const [toastMessage, setToastMessage] = useState("");

  const {
    isLoggedIn,
    wishlistCount,
    cartCount,
    refreshCounts,
    categories: ctxCategories,
  } = useHeaderFooter();

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 2800);
  };

  const isUserLoggedIn = () => {
    if (isLoggedIn) return true;
    try {
      const stored = JSON.parse(sessionStorage.getItem("amihive_auth") || "null");
      return Boolean(stored?.token || sessionStorage.getItem("token") || localStorage.getItem("token"));
    } catch {
      return false;
    }
  };

  const redirectToLogin = () => {
    if (routerNavigate) {
      routerNavigate("/login");
    } else {
      window.location.href = "/login";
    }
  };

  const toggleWishlist = (id, name) => {
    const isCurrentlyWishlisted = Boolean(wishlist[id]);

    if (isCurrentlyWishlisted) {
      homeService
        .removeFromWishlist(id)
        .then(() => {
          setWishlist((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
          });
          showToast(`Removed "${name}" from Wishlist`);
          refreshCounts();
          window.dispatchEvent(new Event("amihive:wishlist-changed"));
        })
        .catch((err) => {
          showToast(err.customMessage || "Could not update wishlist");
        })
        .finally(() => {});
    } else {
      homeService
        .addToWishlist(id, { name })
        .then(() => {
          setWishlist((prev) => ({ ...prev, [id]: true }));
          showToast(`Saved "${name}" to Wishlist`);
          refreshCounts();
          window.dispatchEvent(new Event("amihive:wishlist-changed"));
        })
        .catch((err) => {
          showToast(err.customMessage || "Could not update wishlist");
        })
        .finally(() => {});
    }
  };

  const handleAddToCart = (productId, name) => {
    homeService
      .addToCart({ productId, quantity: 1, name })
      .then(() => {
        showToast(`Added "${name}" to your Cart`);
        refreshCounts();
        window.dispatchEvent(new Event("amihive:cart-changed"));
      })
      .catch((err) => {
        showToast(err.customMessage || "Could not add to cart");
      })
      .finally(() => {});
  };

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

  // Initial Fetch: Categories, Flash Deals, Wishlist IDs
  useEffect(() => {
    const controller = new AbortController();

    // 1. Categories
    homeService
      .getCategories({ signal: controller.signal })
      .then((data) => {
        if (Array.isArray(data)) {
          setApiCategories(data);
        }
      })
      .catch(() => {})
      .finally(() => setCategoriesLoading(false));

    // 2. Flash Deals
    homeService
      .getFlashDeals({ limit: 5, signal: controller.signal })
      .then((data) => {
        if (Array.isArray(data)) {
          setFlashDeals(data);
        }
      })
      .catch(() => {})
      .finally(() => setFlashDealsLoading(false));

    // 3. Wishlist IDs (supports authenticated & guest)
    homeService
      .getWishlistIds({ signal: controller.signal })
      .then((ids) => {
        if (Array.isArray(ids)) {
          const map = {};
          ids.forEach((id) => {
            map[id] = true;
          });
          setWishlist(map);
        }
      })
      .catch(() => {});

    return () => {
      controller.abort();
    };
  }, []);

  // Fetch Bestsellers when active tab changes
  useEffect(() => {
    const controller = new AbortController();
    setBestsellersLoading(true);

    const categoryParam = activeTab === "all" ? undefined : activeTab;
    homeService
      .getBestsellers({ category: categoryParam, limit: 8, signal: controller.signal })
      .then((data) => {
        if (Array.isArray(data)) {
          setBestsellersList(data);
        }
      })
      .catch(() => {})
      .finally(() => setBestsellersLoading(false));

    return () => {
      controller.abort();
    };
  }, [activeTab]);

  // Dynamic Bestseller tabs from categories
  const bestsellerTabs = [
    { id: "all", label: "All Items" },
    ...apiCategories.map((c) => ({ id: c.name, label: c.name })),
  ];

  // Nearest ending flash deal countdown
  const nearestFlashDeal = flashDeals.find((d) => d.dealEndsAt && new Date(d.dealEndsAt) > new Date());
  const flashDropCountdown = nearestFlashDeal ? formatCountdown(nearestFlashDeal.dealEndsAt) : null;

  return (
    <div className="relative bg-[#F7F6F2] min-h-screen font-body-md text-[#171B1B] antialiased pb-0 overflow-x-hidden">
      <CustomerHeader
        showNavStrip={false}
        theme="variant5"
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        onNavigateToCatalogue={handleCatalogue}
        onNavigateToCart={handleCart}
        onNavigateHome={() =>
          window.scrollTo({
            top: 0,
            behavior: "smooth",
          })
        }
      />

      <HomePageContent
        onNavigateToCatalogue={handleCatalogue}
        onNavigateToProductDetail={handleProductDetail}
        categories={apiCategories}
        categoriesLoading={categoriesLoading}
        flashDeals={flashDeals}
        flashDealsLoading={flashDealsLoading}
        flashDropCountdown={flashDropCountdown}
        bestsellersList={bestsellersList}
        bestsellersLoading={bestsellersLoading}
        bestsellerTabs={bestsellerTabs}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        wishlist={wishlist}
        onWishlistToggle={toggleWishlist}
        onAddToCart={handleAddToCart}
        formatCountdown={formatCountdown}
      />

      <MasterFooter className="!mt-0" theme="variant5" onNavigateToCatalogue={handleCatalogue} />

      {/* Floating Interactive Toast Feedback */}
      <HomeToast message={toastMessage} />
    </div>
  );
}
