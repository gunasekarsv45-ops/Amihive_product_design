import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { CustomerHeader, MasterFooter } from "../../../components/Customer/Universal";
import {
  CartBreadcrumbStatus,
  CartToleranceGauge,
  CartItemList,
  CartSummaryLedger,
  CartRecommendations,
  CheckoutFlowModal,
  CartContext,
} from "../../../components/Customer/Cart";
import { CheckoutFlowProvider, useCheckoutFlow } from "../../../context/CheckoutFlowContext.jsx";
import { CartProvider } from "../../../context/CartContext.jsx";
import cartService from "../../../services/Customer/cartService.js";
import { homeService } from "../../../services/Customer/homeService.js";
import { toCardProduct } from "../../../services/Customer/mappers.js";
import { useHeaderFooter } from "../../../context/HeaderFooterContext.jsx";

const RECENT_KEY = "recently_viewed_ids";
const RECENT_LEGACY_KEYS = ["amihive_recently_viewed", "recently_viewed"];
const MAX_RECENT = 10;

function readRecentIds() {
  for (const key of [RECENT_KEY, ...RECENT_LEGACY_KEYS]) {
    try {
      const stored = JSON.parse(localStorage.getItem(key) || "null");
      if (Array.isArray(stored)) {
        const ids = stored
          .map((x) => (x && typeof x === "object" ? x.id : x))
          .map(Number)
          .filter((n) => Number.isFinite(n) && n > 0);
        if (ids.length > 0) return [...new Set(ids)].slice(0, MAX_RECENT);
      }
    } catch {
      // ignore bad JSON
    }
  }
  return [];
}

function CartContent() {
  const navigate = useNavigate();
  const { openFlow } = useCheckoutFlow();
  const { refreshCounts, wishlistCount: ctxWishlistCount } = useHeaderFooter();

  const [cart, setCart] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [activeCoupon, setActiveCoupon] = useState(null);
  const [authError, setAuthError] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 3000);
  };

  // Fetch Cart (GET /api/cart?coupon=CODE or guest storage) using .then(), .catch(), and .finally()
  const fetchCartData = useCallback((coupon = activeCoupon) => {
    setAuthError(false);

    cartService
      .getCart(coupon)
      .then((cartData) => {
        if (cartData) {
          setCart(cartData);
          if (cartData.couponApplied && cartData.couponCode) {
            setActiveCoupon(cartData.couponCode);
          } else if (!coupon) {
            setActiveCoupon(null);
          }
        }
      })
      .catch((err) => {
        console.error("Failed to load cart from API:", err);
        // If an unauthorized error happens, fall back to guest cart instead of blocking the user
        if (
          err?.status === 401 ||
          err?.message?.toLowerCase().includes("unauthorized") ||
          err?.message?.toLowerCase().includes("authentication required")
        ) {
          cartService.getCart().then((fallbackCart) => {
            if (fallbackCart) setCart(fallbackCart);
          });
        } else {
          showToast(err?.message || "Unable to retrieve cart data");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [activeCoupon]);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchCartData();

    const onCartChanged = () => fetchCartData();
    window.addEventListener("amihive:cart-changed", onCartChanged);

    return () => {
      window.removeEventListener("amihive:cart-changed", onCartChanged);
    };
  }, [fetchCartData]);

  // Fetch Recommendations (Endpoint 8: GET /api/cart/recommendations -> fallback to browsing history -> fallback to bestsellers)
  useEffect(() => {
    let isCancelled = false;

    cartService
      .getRecommendations(8)
      .then((recData) => {
        if (!isCancelled && Array.isArray(recData) && recData.length > 0) {
          setRecommendations(recData.map(toCardProduct).filter(Boolean));
          return null;
        }
        const ids = readRecentIds();
        if (ids.length > 0) {
          return homeService.getProductsByIds(ids);
        }
        return homeService.getBestsellers({ limit: 8 });
      })
      .then((fallbackData) => {
        if (!isCancelled && fallbackData && Array.isArray(fallbackData) && fallbackData.length > 0) {
          setRecommendations(fallbackData.map(toCardProduct).filter(Boolean));
        }
      })
      .catch((err) => {
        console.error("Failed to load cart recommendations:", err);
      })
      .finally(() => {
        // Complete recommendation load
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  // Update item quantity (Endpoint 4: PUT /api/cart/{cartItemId}) using .then(), .catch(), .finally()
  const handleUpdateQty = (cartItemId, newQty) => {
    if (isUpdating) return;
    setIsUpdating(true);

    cartService
      .updateQuantity(cartItemId, newQty, activeCoupon)
      .then((updatedCart) => {
        if (updatedCart) {
          setCart(updatedCart);
        }
        window.dispatchEvent(new Event("amihive:cart-changed"));
      })
      .catch((err) => {
        console.error("Failed to update cart quantity:", err);
        showToast(err?.message || "Failed to update item quantity");
      })
      .finally(() => {
        setIsUpdating(false);
      });
  };

  // Remove item from cart (Endpoint 5: DELETE /api/cart/{cartItemId}) using .then(), .catch(), .finally()
  const handleRemove = (cartItemId) => {
    if (isUpdating) return;
    setIsUpdating(true);

    cartService
      .removeFromCart(cartItemId, activeCoupon)
      .then((updatedCart) => {
        if (updatedCart) {
          setCart(updatedCart);
        }
        window.dispatchEvent(new Event("amihive:cart-changed"));
        showToast("Item removed from cart");
      })
      .catch((err) => {
        console.error("Failed to remove item from cart:", err);
        showToast(err?.message || "Failed to remove item");
      })
      .finally(() => {
        setIsUpdating(false);
      });
  };

  // Clear Whole Cart (Endpoint 6: DELETE /api/cart) using .then(), .catch(), .finally()
  const handleClearCart = () => {
    if (isUpdating) return;
    setIsUpdating(true);

    cartService
      .clearCart()
      .then((updatedCart) => {
        if (updatedCart) {
          setCart(updatedCart);
        }
        window.dispatchEvent(new Event("amihive:cart-changed"));
        showToast("Shopping cart cleared");
      })
      .catch((err) => {
        console.error("Failed to clear cart:", err);
        showToast(err?.message || "Failed to clear cart");
      })
      .finally(() => {
        setIsUpdating(false);
      });
  };

  // Move item to wishlist using .then(), .catch(), .finally()
  const handleMoveToVault = (item) => {
    const cartItemId = item.cartItemId ?? item.id;
    const productId = item.productId ?? item.id;
    if (isUpdating) return;
    setIsUpdating(true);

    cartService
      .moveToWishlist(cartItemId, productId, activeCoupon)
      .then((updatedCart) => {
        if (updatedCart) {
          setCart(updatedCart);
        }
        window.dispatchEvent(new Event("amihive:cart-changed"));
        window.dispatchEvent(new Event("amihive:wishlist-changed"));
        showToast(`Added "${item.name || item.title || "Timepiece"}" to your Wishlist`);
      })
      .catch((err) => {
        console.error("Failed to move item to wishlist:", err);
        showToast(err?.message || "Failed to transfer item to wishlist");
      })
      .finally(() => {
        setIsUpdating(false);
      });
  };

  // Apply Coupon Voucher (Endpoint 7: POST /api/cart/coupon) using .then(), .catch(), .finally()
  const handleApplyCoupon = (code) => {
    setIsApplyingCoupon(true);
    setCouponError("");

    cartService
      .applyCoupon(code)
      .then((res) => {
        if (res) {
          setCart(res);
          setActiveCoupon(res.couponCode || code);
          showToast(res.couponMessage || `Voucher ${code} applied successfully!`);
        }
      })
      .catch((err) => {
        console.error("Coupon application error:", err);
        const msg = err?.message || "Invalid coupon code or not eligible";
        setCouponError(msg);
        showToast(msg);
      })
      .finally(() => {
        setIsApplyingCoupon(false);
      });
  };

  // Remove Applied Coupon Voucher using .then(), .catch(), .finally()
  const handleRemoveCoupon = () => {
    setIsApplyingCoupon(true);
    setCouponError("");

    cartService
      .getCart(null)
      .then((refreshedCart) => {
        if (refreshedCart) {
          setCart(refreshedCart);
        }
        setActiveCoupon(null);
        showToast("Coupon voucher removed");
      })
      .catch((err) => {
        console.error("Failed to remove coupon:", err);
        showToast("Could not remove coupon");
      })
      .finally(() => {
        setIsApplyingCoupon(false);
      });
  };

  const handleEditConfig = (item) => {
    const prodId = item.productId ?? item.id;
    if (prodId) {
      navigate(`/product/${prodId}`);
    }
  };

  const handleCheckout = () => {
    if (cart?.hasIssues) {
      showToast("Please resolve item stock issues before proceeding.");
      return;
    }

    const token = Boolean(
      sessionStorage.getItem("token") ||
      localStorage.getItem("token") ||
      JSON.parse(sessionStorage.getItem("amihive_auth") || "null")?.token ||
      JSON.parse(localStorage.getItem("amihive_auth") || "null")?.token
    );

    if (!token) {
      navigate("/login?redirect=" + encodeURIComponent("/cart?checkout=true"), {
        state: { message: "Please sign in or create an account to proceed to checkout." },
      });
      return;
    }

    openFlow(activeCoupon);
  };

  // If redirected back from login with ?checkout=true, open the checkout flow automatically
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("checkout") === "true") {
      const token = Boolean(
        sessionStorage.getItem("token") ||
        localStorage.getItem("token") ||
        JSON.parse(sessionStorage.getItem("amihive_auth") || "null")?.token ||
        JSON.parse(localStorage.getItem("amihive_auth") || "null")?.token
      );
      if (token && cart && cart.items && cart.items.length > 0) {
        openFlow(activeCoupon);
      }
    }
  }, [cart, openFlow, activeCoupon]);

  const handleExportManifest = () => {
    showToast("Order receipt ready");
  };

  const handleAddRecommendationToCart = (product) => {
    if (!product || !product.id) return;
    cartService
      .addToCart(product.id, 1, activeCoupon)
      .then((updatedCart) => {
        if (updatedCart) {
          setCart(updatedCart);
        }
        showToast(`${product.name || product.title || "Timepiece"} added to bag`);
        window.dispatchEvent(new Event("amihive:cart-changed"));
      })
      .catch((err) => {
        console.error("Failed to add recommended product to cart:", err);
        showToast(err?.message || "Failed to add item to bag");
      })
      .finally(() => {
        // Completed add recommendation
      });
  };

  // Extract totals and counts from live backend cart response (CartResponse)
  const items = cart?.items || [];
  const totalItemCount = cart?.itemCount ?? items.reduce((sum, item) => sum + (item.quantity ?? 1), 0);
  const subtotal = Number(cart?.subtotal ?? 0);
  const discount = Number(cart?.offerSavings ?? cart?.totalSavings ?? 0);
  const deliveryCharge = Number(cart?.deliveryCharge ?? 0);
  const amountToFreeDelivery = Number(cart?.amountToFreeDelivery ?? 0);
  const freeDeliveryThreshold = Number(cart?.freeDeliveryThreshold ?? 1999);
  const couponDiscount = Number(cart?.couponDiscount ?? 0);
  const couponCode = cart?.couponCode || activeCoupon || "";
  const couponApplied = Boolean(cart?.couponApplied);
  const couponMessage = cart?.couponMessage || "";
  const tax = Number(cart?.tax ?? 0);
  const total = Number(cart?.total ?? 0);
  const hasIssues = Boolean(cart?.hasIssues);

  const amounts = {
    subtotal,
    total,
    discount,
    deliveryCharge,
    tax,
  };

  const quantities = items.reduce((acc, it) => {
    const key = it.sku ? it.sku.toLowerCase() : String(it.productId || it.cartItemId);
    acc[key] = it.quantity || 1;
    return acc;
  }, {});

  return (
    <CartProvider amounts={amounts} quantities={quantities} items={items} cart={cart}>
      <div className="horology-atelier-root min-h-screen bg-surface antialiased flex flex-col justify-between pb-0 overflow-x-hidden">
        {/* Luxury Customer Header */}
        <CustomerHeader
          showNavStrip={false}
          theme="variant5"
          onNavigateToCatalogue={() => navigate("/products")}
          onNavigateToCart={() => navigate("/cart")}
          onNavigateHome={() => navigate("/")}
          onNavigateToWishlist={() => navigate("/profile?tab=wishlist")}
          cartCount={totalItemCount}
          wishlistCount={ctxWishlistCount}
        />

        {/* Main Cart Content */}
        <main id="main-content" className="w-full pt-20 sm:pt-24 bg-surface flex-1">
          <div className="flex flex-col w-full">
            <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-space-lg">
              {/* Breadcrumb & Pipeline Status Bar */}
              <CartBreadcrumbStatus />

              {/* Unauthenticated State View */}
              {authError ? (
                <div className="bg-surface-container-lowest rounded-2xl shadow-sm p-10 flex flex-col items-center justify-center text-center gap-4 border border-outline-variant/15 max-w-xl mx-auto my-12">
                  <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-secondary border border-outline-variant/20">
                    <span className="material-symbols-outlined text-[32px]">lock</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <h2 className="font-headline-sm text-headline-sm text-primary font-bold">
                      Authentication Required
                    </h2>
                    <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
                      Please sign in to your Amihive account to access your live shopping cart and saved items.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 mt-3">
                    <button
                      onClick={() => navigate("/profile")}
                      type="button"
                      className="px-6 py-3 rounded-full bg-primary text-white font-label-md text-label-md uppercase tracking-wider font-bold shadow-md hover:bg-primary-container transition-all cursor-pointer"
                    >
                      Sign In to Account
                    </button>
                    <button
                      onClick={() => navigate("/products")}
                      type="button"
                      className="px-6 py-3 rounded-full bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md uppercase tracking-wider font-bold transition-all cursor-pointer"
                    >
                      Browse Catalogue
                    </button>
                  </div>
                </div>
              ) : loading ? (
                /* Luxury Horology Skeleton Loader */
                <div className="flex flex-col gap-space-lg animate-pulse">
                  <div className="h-28 bg-white rounded-2xl border border-gray-200 shadow-xs"></div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
                    <div className="lg:col-span-8 flex flex-col gap-4">
                      <div className="h-64 bg-white rounded-3xl border border-gray-200 shadow-xs"></div>
                      <div className="h-32 bg-white rounded-2xl border border-gray-200 shadow-xs"></div>
                    </div>
                    <div className="lg:col-span-4 h-96 bg-white rounded-3xl border border-gray-200 shadow-xs"></div>
                  </div>
                </div>
              ) : (
                <>
                  {/* Circular Dial-Arc Tolerance Gauge Hero */}
                  <CartToleranceGauge totalItems={totalItemCount} />

                  {/* Main Content Grid: Manifest Table (8 cols) & Summary Ledger (4 cols) */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
                    {/* Left Column (8 cols): Table */}
                    <div className="lg:col-span-8 flex flex-col gap-space-lg">
                      <CartItemList
                        items={items}
                        onUpdateQty={handleUpdateQty}
                        onRemove={handleRemove}
                        onMoveToVault={handleMoveToVault}
                        onEditConfig={handleEditConfig}
                        onBrowseCollection={() => navigate("/products")}
                        onClearCart={handleClearCart}
                      />
                    </div>

                    {/* Right Column (4 cols): Sticky Order Summary */}
                    <CartContext.Provider
                      value={{
                        subtotal,
                        discount,
                        voucher: couponDiscount,
                        voucherApplied: couponApplied,
                        voucherCode: couponCode,
                        voucherMessage: couponMessage,
                        deliveryCharge,
                        freeDeliveryThreshold,
                        amountToFreeDelivery,
                        tax,
                        total,
                        hasIssues,
                        removeVoucher: handleRemoveCoupon,
                      }}
                    >
                      <CartSummaryLedger
                        subtotal={subtotal}
                        itemCount={totalItemCount}
                        discount={discount}
                        deliveryCharge={deliveryCharge}
                        freeDeliveryThreshold={freeDeliveryThreshold}
                        amountToFreeDelivery={amountToFreeDelivery}
                        couponCode={couponCode}
                        couponApplied={couponApplied}
                        couponMessage={couponMessage}
                        couponDiscount={couponDiscount}
                        tax={tax}
                        total={total}
                        hasIssues={hasIssues}
                        onCheckout={handleCheckout}
                        onApplyCoupon={handleApplyCoupon}
                        onRemoveCoupon={handleRemoveCoupon}
                        isApplyingCoupon={isApplyingCoupon}
                        couponError={couponError}
                        onExportManifest={handleExportManifest}
                      />
                    </CartContext.Provider>
                  </div>

                  {/* Suggest for you / Based on your activity */}
                  <CartRecommendations
                    items={recommendations}
                    onAddToCart={handleAddRecommendationToCart}
                  />
                </>
              )}
            </div>
          </div>
        </main>

        {/* Atelier Dispatch Footer */}
        <MasterFooter />

        {/* Multi-Step Checkout Modal Flow */}
        <CheckoutFlowModal />
      </div>
    </CartProvider>
  );
}

export default function Cart() {
  return (
    <CheckoutFlowProvider>
      <CartContent />
    </CheckoutFlowProvider>
  );
}