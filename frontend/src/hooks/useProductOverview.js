import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  getProductDetail,
  getProducts,
  getRelatedProducts,
  addToCart,
  getWishlistIds,
  addToWishlist,
  removeFromWishlist,
  getWishlistCount,
  getCartCountValue,
} from "../services/Customer/productListService";
import {
  getProductReviews,
  getMyReview,
  createReview,
  updateReview,
  deleteReview,
} from "../services/Customer/reviewService";
import { homeService } from "../services/Customer/homeService";
import { notifyMeService } from "../services/Customer/notifyMeService";
import { hasAuthToken } from "../utils/guestStorage";
import {
  toOverviewProduct,
  toReviewCard,
  toCardProduct,
} from "../services/Customer/productOverviewMappers";

const RECENT_KEY = "recently_viewed_ids";
const RECENT_LEGACY_KEYS = ["amihive_recently_viewed", "recently_viewed"];
const MAX_RECENT_IDS = 30;

function getAuthToken() {
  try {
    const stored = JSON.parse(sessionStorage.getItem("amihive_auth") || "null");
    return (
      stored?.token ||
      sessionStorage.getItem("token") ||
      localStorage.getItem("token") ||
      null
    );
  } catch {
    return (
      sessionStorage.getItem("token") ||
      localStorage.getItem("token") ||
      null
    );
  }
}

function readStoredRecentIds() {
  for (const key of [RECENT_KEY, ...RECENT_LEGACY_KEYS]) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const ids = parsed
            .map((x) => (x && typeof x === "object" ? x.id : x))
            .map(Number)
            .filter((n) => Number.isFinite(n) && n > 0);
          if (ids.length > 0) return [...new Set(ids)].slice(0, MAX_RECENT_IDS);
        }
      }
    } catch {
      // ignore bad JSON
    }
  }
  return [];
}

function saveStoredRecentId(currentId) {
  if (!currentId) return;
  try {
    const numericId = Number(currentId);
    if (!numericId) return;
    const existing = readStoredRecentIds().filter((id) => id !== numericId);
    const updated = [numericId, ...existing].slice(0, MAX_RECENT_IDS);
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn("Could not save recently viewed ID", e);
  }
}

export function useProductOverview() {
  const { id: paramId } = useParams();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const id = paramId || searchParams.get("id") || searchParams.get("productId") || "1";
  const navigate = useNavigate();

  // Primary product state
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [productError, setProductError] = useState(null);

  // Parallel sections state
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [isRelatedLoading, setIsRelatedLoading] = useState(false);
  const [isLoadingMoreRelated, setIsLoadingMoreRelated] = useState(false);
  const [hasMoreRelated, setHasMoreRelated] = useState(true);

  const [reviews, setReviews] = useState([]);
  const [isReviewsLoading, setIsReviewsLoading] = useState(false);
  const [myReview, setMyReview] = useState(null);

  const [recentProducts, setRecentProducts] = useState([]);
  const [isRecentLoading, setIsRecentLoading] = useState(false);
  const [isLoadingMoreRecent, setIsLoadingMoreRecent] = useState(false);
  const [hasMoreRecent, setHasMoreRecent] = useState(false);
  const allRecentIdsRef = useRef([]);
  const loadedProductIdsRef = useRef(new Set());
  const recentCatalogPageRef = useRef(0);

  const [storeInfo, setStoreInfo] = useState(null);

  // Badges & interactive state
  const [cartCount, setCartCount] = useState(null);
  const [wishlistCount, setWishlistCount] = useState(null);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isActionRunning, setIsActionRunning] = useState(false);
  const [isNotifySubscribed, setIsNotifySubscribed] = useState(false);
  const [isNotifyLoading, setIsNotifyLoading] = useState(false);

  // Toast state
  const [toastMessage, setToastMessage] = useState("");
  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 3500);
  }, []);

  const activeIdRef = useRef(id);
  activeIdRef.current = id;

  // Refresh cart & wishlist header badges
  const refreshBadges = useCallback((nextCartCount = null) => {
    if (typeof nextCartCount === "number") {
      setCartCount(nextCartCount);
    }
    Promise.all([
      typeof nextCartCount === "number"
        ? Promise.resolve(nextCartCount)
        : getCartCountValue().catch(() => null),
      getWishlistCount().catch(() => null),
    ])
      .then(([cCount, wCount]) => {
        if (cCount !== null) setCartCount(cCount);
        if (wCount !== null) setWishlistCount(wCount);
      })
      .catch(() => {
        // Ignore badge errors silently
      });
  }, []);

  useEffect(() => {
    const onCartChanged = () => refreshBadges();
    window.addEventListener("amihive:cart-changed", onCartChanged);
    return () => window.removeEventListener("amihive:cart-changed", onCartChanged);
  }, [refreshBadges]);

  // Fetch product detail (Endpoint 1) and parallel sections
  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();
    const signal = controller.signal;

    setProduct(null);
    setIsLoading(true);
    setIsNotFound(false);
    setProductError(null);
    setIsNotifySubscribed(false);

    // 1. Fetch Product Detail
    getProductDetail(id, { signal })
      .then((data) => {
        if (activeIdRef.current !== id) return;

        const mapped = toOverviewProduct(data);
        setProduct(mapped);
        setIsLoading(false);

        // Save to recently viewed (Note 13)
        saveStoredRecentId(id);

        // 2. Fetch Parallel Sections (A failure in one must not break others)
        // Endpoint 3: Related Products (initial batch)
        setIsRelatedLoading(true);
        getRelatedProducts(id, 8, { signal })
          .then((relData) => {
            if (activeIdRef.current !== id) return;
            const items = Array.isArray(relData)
              ? relData.map(toCardProduct).filter(Boolean)
              : [];
            setRelatedProducts(items);
            setHasMoreRelated(items.length >= 4);
          })
          .catch(() => {})
          .finally(() => setIsRelatedLoading(false));

        // Endpoint 4: Reviews List
        setIsReviewsLoading(true);
        getProductReviews(id, { signal })
          .then((revData) => {
            if (activeIdRef.current !== id) return;
            const revList = Array.isArray(revData)
              ? revData.map(toReviewCard).filter(Boolean)
              : [];
            setReviews(revList);
          })
          .catch(() => {})
          .finally(() => setIsReviewsLoading(false));

        // Endpoint 16: Store Info (Optional)
        homeService
          .getStoreInfo({ signal })
          .then((info) => {
            if (activeIdRef.current === id && info) {
              setStoreInfo(info);
            }
          })
          .catch(() => {});

        // Endpoint 9: Recently Viewed by IDs (Excluding current product)
        const recentIds = readStoredRecentIds().filter(
          (storedId) => String(storedId) !== String(id)
        );
        allRecentIdsRef.current = recentIds;
        loadedProductIdsRef.current = new Set();
        recentCatalogPageRef.current = 0;
        setIsRecentLoading(true);

        const loadRecentFallback = () => {
          homeService
            .getRecommended({ limit: 8, signal })
            .then((recData) => {
              if (activeIdRef.current !== id) return [];
              if (Array.isArray(recData) && recData.length > 0) {
                return recData;
              }
              return homeService.getBestsellers({ limit: 8, signal });
            })
            .then((fallbackList) => {
              if (activeIdRef.current !== id) return [];
              if (Array.isArray(fallbackList) && fallbackList.length > 0) {
                return fallbackList;
              }
              return getProducts({ page: 0, size: 8 }, { signal })
                .then((res) => res?.items || []);
            })
            .then((finalList) => {
              if (activeIdRef.current !== id) return;
              if (Array.isArray(finalList) && finalList.length > 0) {
                const mapped = finalList
                  .filter((p) => String(p.id) !== String(id))
                  .map(toCardProduct)
                  .filter(Boolean);
                mapped.forEach((p) => loadedProductIdsRef.current.add(Number(p.id)));
                setRecentProducts(mapped);
                setHasMoreRecent(true);
              }
            })
            .catch(() => {})
            .finally(() => {
              if (activeIdRef.current === id) {
                setIsRecentLoading(false);
              }
            });
        };

        if (recentIds.length > 0) {
          homeService
            .getProductsByIds(recentIds.slice(0, 8), { signal })
            .then((recentData) => {
              if (activeIdRef.current !== id) return;
              const items = Array.isArray(recentData)
                ? recentData.map(toCardProduct).filter(Boolean)
                : [];
              if (items.length > 0) {
                items.forEach((p) => loadedProductIdsRef.current.add(Number(p.id)));
                setRecentProducts(items);
                setHasMoreRecent(true);
                setIsRecentLoading(false);
              } else {
                loadRecentFallback();
              }
            })
            .catch(() => {
              loadRecentFallback();
            });
        } else {
          loadRecentFallback();
        }

        // Endpoint 5 & 12: User specific (token required)
        const token = getAuthToken() || (hasAuthToken() ? "present" : null);
        if (token) {
          // Endpoint 5: My review
          getMyReview(id, { signal })
            .then((myRev) => {
              if (activeIdRef.current === id && myRev) {
                setMyReview(toReviewCard(myRev));
              }
            })
            .catch(() => {});

          // Endpoint 12: Wishlist IDs
          getWishlistIds({ signal })
            .then((idsList) => {
              if (activeIdRef.current === id && Array.isArray(idsList)) {
                setIsWishlisted(idsList.some((wId) => String(wId) === String(id)));
              }
            })
            .catch(() => {});

          // Notify Me status (Endpoint 3: call only when token exists)
          notifyMeService
            .getStatus(id, { signal })
            .then((statusData) => {
              if (activeIdRef.current === id && statusData) {
                setIsNotifySubscribed(Boolean(statusData.subscribed));
                if (typeof statusData.inStock === "boolean") {
                  setProduct((prev) =>
                    prev ? { ...prev, inStock: statusData.inStock } : prev
                  );
                }
              }
            })
            .catch(() => {});
        }
      })
      .catch((err) => {
        if (activeIdRef.current !== id) return;
        const isAbort =
          err?.name === "AbortError" ||
          err?.name === "CanceledError" ||
          err?.message === "canceled" ||
          err?.raw?.name === "CanceledError" ||
          err?.raw?.name === "AbortError" ||
          err?.raw?.code === "ERR_CANCELED";
        if (isAbort) return;

        setIsLoading(false);
        if (err?.status === 404) {
          setIsNotFound(true);
        } else {
          setProductError(err?.message || "Failed to load product details.");
          showToast(err?.message || "Failed to load product details.");
        }
      });

    // Refresh header badges on id load
    refreshBadges();

    const onWishlistChanged = () => {
      refreshBadges();
    };
    const onCartChanged = () => {
      refreshBadges();
    };
    const onNotifyChanged = (e) => {
      if (e?.detail && String(e.detail.productId) === String(id)) {
        setIsNotifySubscribed(Boolean(e.detail.subscribed));
        if (typeof e.detail.inStock === "boolean") {
          setProduct((prev) => (prev ? { ...prev, inStock: e.detail.inStock } : prev));
        }
      }
    };
    window.addEventListener("amihive:wishlist-changed", onWishlistChanged);
    window.addEventListener("amihive:cart-changed", onCartChanged);
    window.addEventListener("amihive:notify-me-changed", onNotifyChanged);

    return () => {
      controller.abort();
      window.removeEventListener("amihive:wishlist-changed", onWishlistChanged);
      window.removeEventListener("amihive:cart-changed", onCartChanged);
      window.removeEventListener("amihive:notify-me-changed", onNotifyChanged);
    };
  }, [id, showToast, refreshBadges]);

  // Add to Cart handler (Endpoint 10 + Endpoint 11)
  const handleAddToCart = useCallback(
    (targetProductOrConfig) => {
      const targetId = targetProductOrConfig?.id || product?.id;
      const targetName =
        targetProductOrConfig?.name || targetProductOrConfig?.title || product?.name;

      if (isActionRunning || !targetId) return;
      if (!targetProductOrConfig?.id && !product?.inStock) {
        showToast("This timepiece is currently out of stock.");
        return;
      }

      setIsActionRunning(true);
      const details = {
        name: targetName,
        price: product?.price,
        imageUrl: product?.imageUrl || (product?.images && product.images[0]),
        brand: product?.brand,
        category: product?.category,
      };

      addToCart(targetId, 1, {}, details)
        .then(() => getCartCountValue().catch(() => null))
        .then((newCount) => {
          if (newCount !== null) setCartCount(newCount);
          window.dispatchEvent(new Event("amihive:cart-changed"));
          showToast(`Added "${targetName}" to Cart`);
        })
        .catch((err) => {
          showToast(err?.message || "Could not add timepiece to cart.");
        })
        .finally(() => {
          setIsActionRunning(false);
        });
    },
    [product, isActionRunning, showToast]
  );

  // Buy Now handler (Amazon-style: if logged in -> proceed to cart/checkout; if guest -> add to guest cart & ask for login/signup)
  const handleBuyNow = useCallback(
    (variantConfig) => {
      if (isActionRunning || !product?.id) return;
      if (!product.inStock) {
        showToast("This timepiece is currently out of stock.");
        return;
      }

      setIsActionRunning(true);
      const token = getAuthToken();
      const details = {
        name: product?.name,
        price: product?.price,
        imageUrl: product?.imageUrl || (product?.images && product.images[0]),
        brand: product?.brand,
        category: product?.category,
      };

      addToCart(product.id, 1, {}, details)
        .then(() => {
          refreshBadges();
          window.dispatchEvent(new Event("amihive:cart-changed"));
          if (!token) {
            navigate("/login?redirect=" + encodeURIComponent("/cart?checkout=true"), {
              state: { message: "Please sign in or create an account to proceed to checkout." },
            });
          } else {
            navigate("/cart?checkout=true");
          }
        })
        .catch((err) => {
          showToast(err?.message || "Could not initiate checkout.");
        })
        .finally(() => {
          setIsActionRunning(false);
        });
    },
    [product, isActionRunning, navigate, showToast, refreshBadges]
  );

  // Wishlist Toggle handler (Endpoint 13 / 14 + Endpoint 15)
  const handleToggleWishlist = useCallback(() => {
    if (isActionRunning || !product?.id) return;

    setIsActionRunning(true);
    const targetState = !isWishlisted;
    const details = {
      name: product?.name,
      price: product?.price,
      imageUrl: product?.imageUrl || (product?.images && product.images[0]),
      brand: product?.brand,
      category: product?.category,
    };

    const wishlistAction = targetState
      ? addToWishlist(product.id, {}, details).then(() => {
          setIsWishlisted(true);
          showToast(`Added "${product.name}" to Wishlist`);
        })
      : removeFromWishlist(product.id).then(() => {
          setIsWishlisted(false);
          showToast(`Removed "${product.name}" from Wishlist`);
        });

    wishlistAction
      .then(() => getWishlistCount().catch(() => null))
      .then((newCount) => {
        if (newCount !== null) setWishlistCount(newCount);
        window.dispatchEvent(new Event("amihive:wishlist-changed"));
      })
      .catch((err) => {
        showToast(err?.message || "Failed to update wishlist.");
      })
      .finally(() => {
        setIsActionRunning(false);
      });
  }, [product, isWishlisted, isActionRunning, showToast]);

  // Notify Me Toggle handler (Endpoint 1: POST, Endpoint 2: DELETE)
  const handleToggleNotifyMe = useCallback(() => {
    if (!product?.id || isNotifyLoading) return Promise.resolve(false);

    if (!hasAuthToken()) {
      navigate("/login?redirect=" + encodeURIComponent(location.pathname + location.search), {
        state: { message: "Please sign in to get notified when this product is back in stock." },
      });
      return Promise.resolve(false);
    }

    setIsNotifyLoading(true);
    const request = isNotifySubscribed
      ? notifyMeService.unsubscribe(product.id).then((data) => {
          setIsNotifySubscribed(Boolean(data?.subscribed ?? false));
          showToast("Notify Me turned off for this product.");
          return true;
        })
      : notifyMeService.subscribe(product.id).then((data) => {
          setIsNotifySubscribed(Boolean(data?.subscribed ?? true));
          showToast("We will notify you when this product is back in stock.");
          return true;
        });

    return request
      .catch((err) => {
        if (err?.status === 401) {
          navigate("/login?redirect=" + encodeURIComponent(location.pathname + location.search), {
            state: { message: "Please sign in to manage stock alerts." },
          });
          return false;
        }
        if (err?.status === 409) {
          setProduct((prev) => (prev ? { ...prev, inStock: true } : prev));
          setIsNotifySubscribed(false);
        }
        showToast(err?.message || "Could not update Notify Me alert.");
        return false;
      })
      .finally(() => {
        setIsNotifyLoading(false);
      });
  }, [product, isNotifySubscribed, isNotifyLoading, navigate, location.pathname, location.search, showToast]);

  // Clear Recently Viewed handler
  const handleClearRecent = useCallback(() => {
    try {
      localStorage.removeItem(RECENT_KEY);
      RECENT_LEGACY_KEYS.forEach((k) => {
        try {
          localStorage.removeItem(k);
        } catch {}
      });
      allRecentIdsRef.current = [];
      loadedProductIdsRef.current.clear();
      setRecentProducts([]);
      setHasMoreRecent(false);
    } catch (e) {
      console.warn("Could not clear recently viewed", e);
    }
  }, []);

  // Sideways Load More handler for recently viewed / recommended rail
  const handleLoadMoreRecent = useCallback(() => {
    if (isLoadingMoreRecent || !hasMoreRecent) return;
    setIsLoadingMoreRecent(true);

    const BATCH_SIZE = 6;
    const allIds = allRecentIdsRef.current || [];
    const remainingIds = allIds.filter(
      (rid) => !loadedProductIdsRef.current.has(Number(rid))
    );

    const fetchMoreFromCatalog = () => {
      const pageToFetch = recentCatalogPageRef.current;
      recentCatalogPageRef.current += 1;

      getProducts({ page: pageToFetch, size: BATCH_SIZE })
        .then((res) => {
          if (activeIdRef.current !== id) return;
          const items = Array.isArray(res?.items) ? res.items : [];
          const unadded = items
            .filter(
              (p) =>
                String(p.id) !== String(id) &&
                !loadedProductIdsRef.current.has(Number(p.id))
            )
            .map(toCardProduct)
            .filter(Boolean);

          if (unadded.length > 0) {
            unadded.forEach((p) => loadedProductIdsRef.current.add(Number(p.id)));
            setRecentProducts((prev) => [...prev, ...unadded]);
            setHasMoreRecent(pageToFetch + 1 < (res?.totalPages || 10));
          } else if (pageToFetch < (res?.totalPages || 10)) {
            recentCatalogPageRef.current += 1;
            return getProducts({ page: pageToFetch + 1, size: BATCH_SIZE })
              .then((nextRes) => {
                if (activeIdRef.current !== id) return;
                const nextItems = Array.isArray(nextRes?.items) ? nextRes.items : [];
                const nextUnadded = nextItems
                  .filter(
                    (p) =>
                      String(p.id) !== String(id) &&
                      !loadedProductIdsRef.current.has(Number(p.id))
                  )
                  .map(toCardProduct)
                  .filter(Boolean);
                if (nextUnadded.length > 0) {
                  nextUnadded.forEach((p) => loadedProductIdsRef.current.add(Number(p.id)));
                  setRecentProducts((prev) => [...prev, ...nextUnadded]);
                  setHasMoreRecent(pageToFetch + 2 < (nextRes?.totalPages || 10));
                } else {
                  setHasMoreRecent(false);
                }
              });
          } else {
            setHasMoreRecent(false);
          }
        })
        .catch(() => {
          setHasMoreRecent(false);
        })
        .finally(() => {
          setIsLoadingMoreRecent(false);
        });
    };

    const fetchFallbackRecommendations = () => {
      homeService
        .getNewArrivals({ limit: 12 })
        .then((extraData) => {
          if (activeIdRef.current !== id) return [];
          const list = Array.isArray(extraData) ? extraData : [];
          const unadded = list
            .filter(
              (p) =>
                String(p.id) !== String(id) &&
                !loadedProductIdsRef.current.has(Number(p.id))
            )
            .slice(0, BATCH_SIZE)
            .map(toCardProduct)
            .filter(Boolean);

          if (unadded.length > 0) {
            unadded.forEach((p) => loadedProductIdsRef.current.add(Number(p.id)));
            setRecentProducts((prev) => [...prev, ...unadded]);
            setIsLoadingMoreRecent(false);
          } else {
            fetchMoreFromCatalog();
          }
        })
        .catch(() => {
          fetchMoreFromCatalog();
        });
    };

    if (remainingIds.length > 0) {
      const nextBatchIds = remainingIds.slice(0, BATCH_SIZE);
      homeService
        .getProductsByIds(nextBatchIds)
        .then((data) => {
          if (activeIdRef.current !== id) return;
          const nextItems = Array.isArray(data)
            ? data.map(toCardProduct).filter(Boolean)
            : [];
          if (nextItems.length > 0) {
            nextItems.forEach((p) => loadedProductIdsRef.current.add(Number(p.id)));
            setRecentProducts((prev) => [...prev, ...nextItems]);
            setIsLoadingMoreRecent(false);
          } else {
            fetchFallbackRecommendations();
          }
        })
        .catch(() => {
          fetchFallbackRecommendations();
        });
    } else {
      fetchFallbackRecommendations();
    }
  }, [id, isLoadingMoreRecent, hasMoreRecent]);

  // Review submission handler (Endpoint 6)
  const handleCreateReview = useCallback(
    ({ rating, title, comment }) => {
      const token = getAuthToken();
      if (!token) {
        navigate("/login");
        return;
      }
      if (!product?.id) return;

      createReview(product.id, { rating, title, comment })
        .then((saved) => {
          showToast("Thanks for the review!");
          if (saved) setMyReview(toReviewCard(saved));
        })
        .catch((err) => {
          if (err?.status === 401) {
            navigate("/login");
          } else {
            showToast(err?.message || "Could not submit review.");
          }
        });
    },
    [product, navigate, showToast]
  );

  // Sideways Load More handler for similar / related watches rail
  const handleLoadMoreRelated = useCallback(() => {
    if (isLoadingMoreRelated || !hasMoreRelated) return;
    setIsLoadingMoreRelated(true);

    getRelatedProducts(id, 12)
      .then((data) => {
        if (activeIdRef.current !== id) return;
        if (Array.isArray(data) && data.length > 0) {
          const existingIds = new Set(relatedProducts.map((p) => String(p.id)));
          const unadded = data
            .filter((p) => !existingIds.has(String(p.id)))
            .map(toCardProduct);

          if (unadded.length > 0) {
            setRelatedProducts((prev) => [...prev, ...unadded]);
            setIsLoadingMoreRelated(false);
          } else {
            // Fallback to bestsellers to continue sideways discovery
            homeService
              .getBestsellers({ limit: 12 })
              .then((bestData) => {
                if (activeIdRef.current !== id) return;
                if (Array.isArray(bestData)) {
                  const combinedIds = new Set([
                    ...relatedProducts.map((p) => String(p.id)),
                    String(id),
                  ]);
                  const extra = bestData
                    .filter((p) => !combinedIds.has(String(p.id)))
                    .slice(0, 6)
                    .map(toCardProduct);
                  if (extra.length > 0) {
                    setRelatedProducts((prev) => [...prev, ...extra]);
                  } else {
                    setHasMoreRelated(false);
                  }
                }
              })
              .finally(() => {
                setIsLoadingMoreRelated(false);
              });
          }
        } else {
          setHasMoreRelated(false);
          setIsLoadingMoreRelated(false);
        }
      })
      .catch(() => {
        setHasMoreRelated(false);
        setIsLoadingMoreRelated(false);
      });
  }, [id, relatedProducts, isLoadingMoreRelated, hasMoreRelated]);

  return {
    id,
    product,
    isLoading,
    isNotFound,
    productError,
    relatedProducts,
    isRelatedLoading,
    hasMoreRelated,
    isLoadingMoreRelated,
    handleLoadMoreRelated,
    reviews,
    isReviewsLoading,
    myReview,
    recentProducts,
    isRecentLoading,
    hasMoreRecent,
    isLoadingMoreRecent,
    handleLoadMoreRecent,
    storeInfo,
    cartCount,
    wishlistCount,
    isWishlisted,
    isActionRunning,
    isNotifySubscribed,
    isNotifyLoading,
    toastMessage,
    showToast,
    handleAddToCart,
    handleBuyNow,
    handleToggleWishlist,
    handleToggleNotifyMe,
    handleClearRecent,
    handleCreateReview,
    refreshBadges,
  };
}
