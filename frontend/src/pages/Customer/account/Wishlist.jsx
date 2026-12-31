import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  WishlistHeader,
  WishlistPageContent,
  WishlistFooter,
  WishlistToast,
} from "../../../components/Customer/Wishlist";
import wishlistService from "../../../services/Customer/wishlistService";
import { imgUrl } from "../../../services/auth/api";
import { useHeaderFooter } from "../../../context/HeaderFooterContext";

export default function Wishlist() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [viewMode, setViewMode] = useState("grid"); // "grid" or "list"
  const [toastMessage, setToastMessage] = useState("");
  const { cartCount, refreshCounts } = useHeaderFooter();

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 3000);
  }, []);

  const fetchWishlist = useCallback((signal) => {
    setIsLoading(true);
    setError(null);
    return wishlistService
      .getWishlist({ signal })
      .then((data) => {
        const rawList = Array.isArray(data) ? data : [];
        const normalized = rawList.map((raw) => {
          const productId = raw.productId || raw.id;
          return {
            ...raw,
            id: productId,
            productId,
            wishlistId: raw.wishlistId,
            title: raw.name || raw.title || "Luxury Timepiece",
            name: raw.name || raw.title || "Luxury Timepiece",
            specs: raw.variant || raw.brand || "",
            image: imgUrl(raw.imageUrl || raw.image),
            price: typeof raw.price === "number" ? raw.price : Number(raw.price) || 0,
            originalPrice: raw.mrp != null ? Number(raw.mrp) : (raw.originalPrice != null ? Number(raw.originalPrice) : null),
            inStock: raw.inStock !== false,
            purchasable: raw.purchasable !== false,
            ref: raw.sku || raw.ref || `REF-${productId}`,
          };
        });
        setItems(normalized);
      })
      .catch((err) => {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          const msg = err.customMessage || err.message || "Unable to load wishlist";
          setError(msg);
          showToast(msg);
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [showToast]);

  useEffect(() => {
    window.scrollTo(0, 0);
    const controller = new AbortController();

    fetchWishlist(controller.signal);

    const handleWishlistChanged = () => {
      fetchWishlist();
    };

    window.addEventListener("amihive:wishlist-changed", handleWishlistChanged);

    return () => {
      controller.abort();
      window.removeEventListener("amihive:wishlist-changed", handleWishlistChanged);
    };
  }, [fetchWishlist]);

  // Dynamically compute category tabs based on live curations in the user's wishlist
  const categoryTabs = useMemo(() => {
    const tabs = [{ id: "all", label: "All Curations" }];
    const seen = new Set();

    items.forEach((item) => {
      if (item.category && !seen.has(item.category)) {
        seen.add(item.category);
        tabs.push({
          id: item.category,
          label: item.categoryLabel || item.category.charAt(0).toUpperCase() + item.category.slice(1),
        });
      }
    });

    return tabs;
  }, [items]);

  const handleRemove = (id) => {
    const item = items.find((i) => i.id === id || i.productId === id);
    // Optimistic UI update
    setItems((prev) => prev.filter((i) => i.id !== id && i.productId !== id));
    if (item) {
      showToast(`Removed "${item.title}" from Wishlist`);
    }

    return wishlistService
      .removeFromWishlist(id)
      .then(() => {
        refreshCounts();
        window.dispatchEvent(new Event("amihive:wishlist-changed"));
      })
      .catch((err) => {
        // Rollback on failure
        fetchWishlist();
        showToast(err.customMessage || "Could not remove item from Wishlist");
      });
  };

  const handleMoveToCart = (item) => {
    const productId = item.productId || item.id;
    return wishlistService
      .moveToCart(productId)
      .then((cartRes) => {
        const newCount =
          cartRes?.itemCount !== undefined
            ? cartRes.itemCount
            : cartRes?.data?.itemCount !== undefined
            ? cartRes.data.itemCount
            : cartCount + 1;

        refreshCounts();
        window.dispatchEvent(new Event("amihive:cart-changed"));
        window.dispatchEvent(new Event("amihive:wishlist-changed"));
        showToast(`Transferred "${item.title || item.name}" to Cart Manifest`);

        // Delay removing item from list so "Added!" checkmark animation plays smoothly
        setTimeout(() => {
          setItems((prev) => prev.filter((i) => i.id !== productId && i.productId !== productId));
        }, 1000);

        return cartRes;
      })
      .catch((err) => {
        showToast(err.customMessage || err.message || "Could not transfer item to cart");
        throw err;
      });
  };

  const handleMoveAllToCart = () => {
    if (items.length === 0) return;
    const itemsToTransfer = [...items];
    const count = itemsToTransfer.length;

    // Optimistic UI update
    setItems([]);
    showToast(`Transferred all ${count} timepieces to Cart Manifest`);

    return Promise.allSettled(
      itemsToTransfer.map((it) => wishlistService.moveToCart(it.productId || it.id))
    )
      .then(() => {
        refreshCounts();
        window.dispatchEvent(new Event("amihive:cart-changed"));
        window.dispatchEvent(new Event("amihive:wishlist-changed"));
      })
      .catch((err) => {
        fetchWishlist();
        showToast(err.customMessage || "Failed to transfer all timepieces");
      });
  };

  const handleInspect = (item) => {
    navigate(`/product/${item.productId || item.id}`);
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    showToast("Private Vault Registry link copied to clipboard!");
  };

  const handleToggleAlert = (item, active) => {
    showToast(
      active
        ? `Price alert activated for "${item.title}"`
        : `Price alert removed for "${item.title}"`
    );
  };

  // Filter items by category
  const filteredItems = useMemo(() => {
    if (activeTab === "all") return items;
    return items.filter((item) => item.category === activeTab);
  }, [items, activeTab]);

  // Sort filtered items
  const sortedItems = useMemo(() => {
    const list = [...filteredItems];
    if (sortBy === "price-low") {
      return list.sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-high") {
      return list.sort((a, b) => b.price - a.price);
    }
    return list;
  }, [filteredItems, sortBy]);

  const totalValue = useMemo(() => {
    return items.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
  }, [items]);

  return (
    <div className="horology-atelier-root min-h-screen bg-surface antialiased flex flex-col justify-between pb-16 md:pb-0 overflow-x-hidden">

      {/* Luxury Customer Header specifically for Wishlist */}
      <WishlistHeader
        cartCount={cartCount}
        wishlistCount={items.length}
        onNavigateHome={() => navigate("/")}
        onNavigateToCatalogue={() => navigate("/products")}
        onNavigateToCart={() => navigate("/cart")}
        onNavigateToWishlist={() => navigate("/wishlist")}
      />

      {/* Main Wishlist Content Area */}
      <main id="main-content" className="w-full pt-24 sm:pt-28 md:pt-32 bg-surface flex-1">
        {error && (
          <div className="max-w-7xl mx-auto px-margin-mobile lg:px-margin pt-4">
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center justify-between text-xs">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => fetchWishlist()}
                className="font-bold underline ml-3 cursor-pointer"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        <WishlistPageContent
          isLoading={isLoading}
          totalItems={items.length}
          totalValue={totalValue}
          tabs={categoryTabs}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          sortBy={sortBy}
          onSortChange={setSortBy}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          sortedItems={sortedItems}
          hasItemsTotal={items.length > 0}
          onShare={handleShare}
          onMoveAllToCart={handleMoveAllToCart}
          onMoveToCart={handleMoveToCart}
          onRemove={handleRemove}
          onInspect={handleInspect}
          onToggleAlert={handleToggleAlert}
          onExplore={() => navigate("/products")}
          onResetFilter={() => setActiveTab("all")}
        />
      </main>

      {/* Reusable Master Footer for Wishlist */}
      <WishlistFooter />

      {/* Floating Interactive Toast Feedback */}
      <WishlistToast message={toastMessage} />
    </div>
  );
}
