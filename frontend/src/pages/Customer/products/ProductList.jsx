import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { CustomerHeader, MasterFooter } from "../../../components/Customer/Universal";
import {
  ProductListCategoryScroller,
  ProductListFilterBar,
  ProductListSidebar,
  ProductListGrid,
  ProductListRecentlyViewed,
} from "../../../components/Customer/ProductList";
import WatchBrandsInfiniteCarousel from "../../../components/Customer/Home/WatchBrandsInfiniteCarousel.jsx";

import {
  getProducts,
  getFilters,
  getPageContent,
  addToCart,
  getWishlistIds,
  addToWishlist,
  removeFromWishlist,
} from "../../../services/Customer/productListService";
import { homeService } from "../../../services/Customer/homeService";
import { useProductList } from "../../../hooks/useProductList";
import { toCardProduct } from "../../../services/Customer/mappers";
import { useHeaderFooter } from "../../../context/HeaderFooterContext";

const PAGE_SIZE = 12;
const RECENT_KEY = "recently_viewed_ids";
const RECENT_LEGACY_KEYS = ["amihive_recently_viewed", "recently_viewed"];
const MAX_RECENT = 10;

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
    return sessionStorage.getItem("token") || localStorage.getItem("token") || null;
  }
}

// Reads real browsing history (ids only). Prices etc. are re-fetched from the API.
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

export default function ProductList() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    isLoggedIn,
    wishlistCount,
    cartCount,
    refreshCounts,
  } = useHeaderFooter();

  // URL is the source of truth for the search text and the category
  const urlParams = new URLSearchParams(location.search);
  const searchTerm = urlParams.get("q") || "";
  const categoryFilter = urlParams.get("category") || "";

  const updateUrl = useCallback(
    (changes) => {
      const next = new URLSearchParams(location.search);
      Object.entries(changes).forEach(([key, value]) => {
        if (value) next.set(key, value);
        else next.delete(key);
      });
      const qs = next.toString();
      navigate(qs ? `/products?${qs}` : "/products", { replace: true });
    },
    [location.search, navigate]
  );

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  // Toast
  const [toastMessage, setToastMessage] = useState("");
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  // Backend metadata
  const [availableCategories, setAvailableCategories] = useState([]);
  const [availableBrands, setAvailableBrands] = useState([]);
  const [priceRange, setPriceRange] = useState(null); // { min, max } from /search/filters
  const [pageContent, setPageContent] = useState(null); // hero, editorial, movements, straps

  // Filter state
  const [priceMax, setPriceMax] = useState(null);
  const [debouncedPriceMax, setDebouncedPriceMax] = useState(null);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState("Featured Chronometry");
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedMovements, setSelectedMovements] = useState([]); // keywords
  const [selectedStraps, setSelectedStraps] = useState([]); // keywords
  const [chipFilter, setChipFilter] = useState(null); // { label, value } keyword from hero / editorial

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedPriceMax(priceMax), 400);
    return () => clearTimeout(timer);
  }, [priceMax]);

  useEffect(() => {
    let isMounted = true;

    getFilters()
      .then((data) => {
        if (!isMounted || !data) return;
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setAvailableCategories(data.categories);
        } else {
          homeService
            .getCategories()
            .then((cats) => {
              if (isMounted && Array.isArray(cats) && cats.length > 0) {
                setAvailableCategories(
                  cats.map((c) => ({
                    name: typeof c === "string" ? c : c.name || c.title,
                    count: typeof c === "object" ? c.count ?? c.productCount ?? null : null,
                  }))
                );
              }
            })
            .catch(() => {})
            .finally(() => {});
        }
        if (data.brands) setAvailableBrands(data.brands);
        if (data.priceRange && data.priceRange.max > 0) {
          const min = Math.floor(data.priceRange.min || 0);
          const max = Math.ceil(data.priceRange.max);
          setPriceRange({ min, max });
          setPriceMax(max);
          setDebouncedPriceMax(max);
        }
      })
      .catch((err) => {
        console.error("Failed to load /search/filters", err);
        homeService
          .getCategories()
          .then((cats) => {
            if (isMounted && Array.isArray(cats) && cats.length > 0) {
              setAvailableCategories(
                cats.map((c) => ({
                  name: typeof c === "string" ? c : c.name || c.title,
                  count: typeof c === "object" ? c.count ?? c.productCount ?? null : null,
                }))
              );
            }
          })
          .catch(() => {})
          .finally(() => {});
      })
      .finally(() => {});

    getPageContent()
      .then((data) => {
        if (isMounted && data) setPageContent(data);
      })
      .catch((err) => console.error("Failed to load /search/page-content", err))
      .finally(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  // Category chips come from real categories
  const chips = useMemo(
    () => [
      { id: "all", label: "All", icon: "all_inclusive", type: "all" },
      ...availableCategories.map((c) => ({
        id: `cat:${c.name}`,
        label: c.name,
        count: c.count,
        type: "category",
        value: c.name,
      })),
    ],
    [availableCategories]
  );

  const activeChipId = useMemo(() => {
    if (!categoryFilter) return "all";
    const match = chips.find(
      (c) => c.type === "category" && c.value.toLowerCase() === categoryFilter.toLowerCase()
    );
    return match ? match.id : "none";
  }, [chips, categoryFilter]);

  // type: "category" | "q"
  const applyLink = (type, value, label) => {
    if (!type || !value) return;
    if (type === "category") {
      setChipFilter(null);
      updateUrl({ category: value });
    } else {
      setChipFilter({ label: label || value, value });
      updateUrl({ category: null });
    }
  };

  const handleSelectChip = (chip) => {
    if (chip.type === "all") {
      setChipFilter(null);
      updateUrl({ category: null });
    } else {
      applyLink("category", chip.value);
    }
  };

  const handleCategoryChange = (newCat) => {
    setChipFilter(null);
    if (!newCat) {
      updateUrl({ category: null });
    } else {
      updateUrl({ category: newCat });
    }
  };

  // Header search: a new search replaces the previous category / keyword chip.
  // opts.category is used when a category suggestion is picked in the header.
  const handleHeaderSearch = (q, opts) => {
    setChipFilter(null);
    updateUrl({ q: q || null, category: opts?.category || null });
  };

  // Main product query
  const productListFilters = useMemo(
    () => ({
      q: [searchTerm.trim(), chipFilter?.value || ""].filter(Boolean).join(" "),
      category: categoryFilter,
      brand: selectedBrands.length > 0 ? selectedBrands.join(",") : "",
      movement: selectedMovements.join(","),
      strap: selectedStraps.join(","),
      maxPrice:
        priceRange && debouncedPriceMax !== null && debouncedPriceMax < priceRange.max
          ? debouncedPriceMax
          : undefined,
      inStock: inStockOnly,
      sort: sortBy,
      size: PAGE_SIZE,
    }),
    [
      searchTerm,
      chipFilter,
      categoryFilter,
      selectedBrands,
      selectedMovements,
      selectedStraps,
      priceRange,
      debouncedPriceMax,
      inStockOnly,
      sortBy,
    ]
  );

  const { items: products, totalItems, totalPages, page, loading, error, setPage } =
    useProductList(productListFilters);

  useEffect(() => {
    if (error && error.message) showToast(error.message);
  }, [error]);

  // Wishlist ids (cart / wishlist counts are fetched by the header itself)
  const [wishlistIds, setWishlistIds] = useState([]);

  useEffect(() => {
    getWishlistIds()
      .then((ids) => {
        if (Array.isArray(ids)) setWishlistIds(ids.map(Number));
      })
      .catch(() => {});
  }, []);

  // Navigation helpers
  const handleHome = () => navigate("/");
  const handleCatalogue = () => navigate("/products");
  const handleCart = () => navigate("/cart");

  const rememberViewed = (id) => {
    try {
      const numId = Number(id);
      const ids = [numId, ...readRecentIds().filter((x) => x !== numId)].slice(0, MAX_RECENT);
      localStorage.setItem(RECENT_KEY, JSON.stringify(ids));
    } catch (e) {
      console.warn("Could not save recently viewed", e);
    }
  };

  const handleProductDetail = (product) => {
    if (!product || !product.id) return;
    rememberViewed(product.id);
    navigate(`/product/${product.id}`);
  };

  const handleAddToCart = (item) => {
    const id = item?.id;
    const title = item?.name || item?.title || "Item";

    if (!id) {
      showToast("Could not identify this product");
      return;
    }

    return addToCart(id, 1, {}, item)
      .then((res) => {
        refreshCounts();
        window.dispatchEvent(new Event("amihive:cart-changed"));
        showToast(`Added "${title}" to your cart`);
        return res;
      })
      .catch((err) => {
        showToast(err.customMessage || err.message || "Failed to add item to cart");
        throw err;
      })
      .finally(() => {
        // Complete add to cart action
      });
  };

  const handleWishlistToggle = (productId, productName, item = {}) => {
    const numId = Number(productId);
    const isWishlisted = wishlistIds.some((id) => Number(id) === numId);

    if (isWishlisted) {
      removeFromWishlist(numId)
        .then(() => {
          setWishlistIds((prev) => prev.filter((id) => Number(id) !== numId));
          showToast(`Removed "${productName || "Item"}" from wishlist`);
          refreshCounts();
          window.dispatchEvent(new Event("amihive:wishlist-changed"));
        })
        .catch((err) => {
          showToast(err.message || "Failed to update wishlist");
        })
        .finally(() => {
          // Completed remove from wishlist
        });
    } else {
      addToWishlist(numId, {}, item)
        .then(() => {
          setWishlistIds((prev) => [...prev, numId]);
          showToast(`Saved "${productName || "Item"}" to wishlist`);
          refreshCounts();
          window.dispatchEvent(new Event("amihive:wishlist-changed"));
        })
        .catch((err) => {
          showToast(err.message || "Failed to update wishlist");
        })
        .finally(() => {
          // Completed add to wishlist
        });
    }
  };

  // Active filter tags
  const movementOptions = pageContent?.movements || [];
  const strapOptions = pageContent?.straps || [];
  const labelFor = (options, keyword) => options.find((o) => o.keyword === keyword)?.label || keyword;

  const activeFilters = useMemo(() => {
    const list = [];
    if (categoryFilter) {
      list.push({ id: "category", label: `Category: ${categoryFilter}`, variant: "primary" });
    }
    if (chipFilter) {
      list.push({ id: "keyword", label: chipFilter.label, variant: "primary" });
    }
    if (searchTerm) {
      list.push({ id: "search", label: `Search: "${searchTerm}"`, variant: "default" });
    }
    selectedBrands.forEach((brand) => {
      list.push({ id: `brand_${brand}`, label: `Brand: ${brand}`, variant: "primary" });
    });
    if (priceRange && debouncedPriceMax !== null && debouncedPriceMax < priceRange.max) {
      list.push({
        id: "price",
        label: `Up to ₹${debouncedPriceMax.toLocaleString("en-IN")}`,
        variant: "primary",
      });
    }
    if (inStockOnly) {
      list.push({ id: "stock", label: "In Stock Only", variant: "default" });
    }
    selectedMovements.forEach((kw) => {
      list.push({ id: `mov_${kw}`, label: labelFor(movementOptions, kw), variant: "default" });
    });
    selectedStraps.forEach((kw) => {
      list.push({ id: `strap_${kw}`, label: labelFor(strapOptions, kw), variant: "default" });
    });
    return list;
  }, [
    categoryFilter,
    chipFilter,
    searchTerm,
    selectedBrands,
    priceRange,
    debouncedPriceMax,
    inStockOnly,
    selectedMovements,
    selectedStraps,
    movementOptions,
    strapOptions,
  ]);

  const handleRemoveFilter = (filterId) => {
    if (filterId === "category") {
      updateUrl({ category: null });
    } else if (filterId === "keyword") {
      setChipFilter(null);
    } else if (filterId === "search") {
      updateUrl({ q: null });
    } else if (filterId === "price") {
      if (priceRange) {
        setPriceMax(priceRange.max);
        setDebouncedPriceMax(priceRange.max);
      }
    } else if (filterId === "stock") {
      setInStockOnly(false);
    } else if (filterId.startsWith("brand_")) {
      const target = filterId.replace("brand_", "");
      setSelectedBrands((prev) => prev.filter((b) => b !== target));
    } else if (filterId.startsWith("mov_")) {
      const target = filterId.replace("mov_", "");
      setSelectedMovements((prev) => prev.filter((m) => m !== target));
    } else if (filterId.startsWith("strap_")) {
      const target = filterId.replace("strap_", "");
      setSelectedStraps((prev) => prev.filter((s) => s !== target));
    }
  };

  const handleClearAllFilters = () => {
    setChipFilter(null);
    updateUrl({ q: null, category: null });
    if (priceRange) {
      setPriceMax(priceRange.max);
      setDebouncedPriceMax(priceRange.max);
    }
    setInStockOnly(false);
    setSelectedMovements([]);
    setSelectedStraps([]);
    setSelectedBrands([]);
    showToast("All filters cleared");
  };

  // Recently viewed (real history only, data re-fetched from the API)
  const [recentlyViewedItems, setRecentlyViewedItems] = useState([]);
  const [isRecentLoading, setIsRecentLoading] = useState(false);
  const [isLoadingMoreRecent, setIsLoadingMoreRecent] = useState(false);
  const [hasMoreRecent, setHasMoreRecent] = useState(false);
  const recentIdsRef = useRef([]);
  const loadedRecentIdsRef = useRef(new Set());
  const recentCatalogPageRef = useRef(0);

  useEffect(() => {
    const ids = readRecentIds();
    recentIdsRef.current = ids;
    loadedRecentIdsRef.current = new Set();
    recentCatalogPageRef.current = 0;

    const controller = new AbortController();
    setIsRecentLoading(true);

    const loadFallback = () => {
      homeService
        .getRecommended({ limit: 8, signal: controller.signal })
        .then((recData) => {
          if (Array.isArray(recData) && recData.length > 0) {
            return recData;
          }
          return homeService.getBestsellers({ limit: 8, signal: controller.signal });
        })
        .then((fallbackList) => {
          if (Array.isArray(fallbackList) && fallbackList.length > 0) {
            return fallbackList;
          }
          return getProducts({ page: 0, size: 8 }, { signal: controller.signal })
            .then((res) => res?.items || []);
        })
        .then((finalList) => {
          if (Array.isArray(finalList) && finalList.length > 0) {
            const mapped = finalList.map(toCardProduct).filter(Boolean);
            mapped.forEach((p) => loadedRecentIdsRef.current.add(Number(p.id)));
            setRecentlyViewedItems(mapped);
            setHasMoreRecent(true);
          }
        })
        .catch(() => {})
        .finally(() => {
          setIsRecentLoading(false);
        });
    };

    if (ids.length > 0) {
      homeService
        .getProductsByIds(ids.slice(0, 8), { signal: controller.signal })
        .then((data) => {
          const items = Array.isArray(data)
            ? data.map(toCardProduct).filter(Boolean)
            : [];
          if (items.length > 0) {
            items.forEach((p) => loadedRecentIdsRef.current.add(Number(p.id)));
            setRecentlyViewedItems(items);
            setHasMoreRecent(true);
            setIsRecentLoading(false);
          } else {
            loadFallback();
          }
        })
        .catch(() => {
          loadFallback();
        });
    } else {
      loadFallback();
    }

    return () => controller.abort();
  }, []);

  const handleLoadMoreRecent = useCallback(() => {
    if (isLoadingMoreRecent || !hasMoreRecent) return;
    setIsLoadingMoreRecent(true);

    const BATCH_SIZE = 6;
    const allIds = recentIdsRef.current || [];
    const remainingIds = allIds.filter(
      (rid) => !loadedRecentIdsRef.current.has(Number(rid))
    );

    const fetchMoreFromCatalog = () => {
      const pageToFetch = recentCatalogPageRef.current;
      recentCatalogPageRef.current += 1;

      getProducts({ page: pageToFetch, size: BATCH_SIZE })
        .then((res) => {
          const items = Array.isArray(res?.items) ? res.items : [];
          const unadded = items
            .filter((p) => !loadedRecentIdsRef.current.has(Number(p.id)))
            .map(toCardProduct)
            .filter(Boolean);

          if (unadded.length > 0) {
            unadded.forEach((p) => loadedRecentIdsRef.current.add(Number(p.id)));
            setRecentlyViewedItems((prev) => [...prev, ...unadded]);
            setHasMoreRecent(pageToFetch + 1 < (res?.totalPages || 10));
          } else if (pageToFetch < (res?.totalPages || 10)) {
            recentCatalogPageRef.current += 1;
            return getProducts({ page: pageToFetch + 1, size: BATCH_SIZE })
              .then((nextRes) => {
                const nextItems = Array.isArray(nextRes?.items) ? nextRes.items : [];
                const nextUnadded = nextItems
                  .filter((p) => !loadedRecentIdsRef.current.has(Number(p.id)))
                  .map(toCardProduct)
                  .filter(Boolean);
                if (nextUnadded.length > 0) {
                  nextUnadded.forEach((p) => loadedRecentIdsRef.current.add(Number(p.id)));
                  setRecentlyViewedItems((prev) => [...prev, ...nextUnadded]);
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

    const fetchFallback = () => {
      homeService
        .getNewArrivals({ limit: 12 })
        .then((extraData) => {
          const list = Array.isArray(extraData) ? extraData : [];
          const unadded = list
            .filter((p) => !loadedRecentIdsRef.current.has(Number(p.id)))
            .slice(0, BATCH_SIZE)
            .map(toCardProduct)
            .filter(Boolean);

          if (unadded.length > 0) {
            unadded.forEach((p) => loadedRecentIdsRef.current.add(Number(p.id)));
            setRecentlyViewedItems((prev) => [...prev, ...unadded]);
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
          const nextItems = Array.isArray(data)
            ? data.map(toCardProduct).filter(Boolean)
            : [];
          if (nextItems.length > 0) {
            nextItems.forEach((p) => loadedRecentIdsRef.current.add(Number(p.id)));
            setRecentlyViewedItems((prev) => [...prev, ...nextItems]);
            setIsLoadingMoreRecent(false);
          } else {
            fetchFallback();
          }
        })
        .catch(() => {
          fetchFallback();
        });
    } else {
      fetchFallback();
    }
  }, [isLoadingMoreRecent, hasMoreRecent]);

  const breadcrumbLabel = searchTerm
    ? `Results for "${searchTerm}"`
    : categoryFilter || "All Products";

  return (
    <div className="horology-atelier-root min-h-screen antialiased flex flex-col justify-between pb-0 overflow-x-clip">

      <CustomerHeader
        showNavStrip={false}
        theme="variant5"
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        onNavigateToCatalogue={handleCatalogue}
        onNavigateToCart={handleCart}
        onNavigateHome={handleHome}
        onSearch={handleHeaderSearch}
        initialSearchQuery={searchTerm}
      />

      <main id="main-content" className="w-full pt-[82px] sm:pt-[92px] pb-0 flex-1">
        <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 mb-space-md text-label-md font-label-md text-outline pt-4"
          >
            <button
              onClick={handleHome}
              className="hover:text-primary transition-colors cursor-pointer bg-transparent border-none p-0 text-inherit font-inherit"
            >
              Home
            </button>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <button
              onClick={handleCatalogue}
              className="hover:text-primary transition-colors cursor-pointer bg-transparent border-none p-0 text-inherit font-inherit"
            >
              Products
            </button>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="text-on-surface font-semibold">{breadcrumbLabel}</span>
          </nav>

          {searchTerm && (
            <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 mb-space-lg">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-outline text-[20px]">search</span>
                <span className="font-body-md text-on-surface">
                  Results for <span className="font-semibold text-primary">"{searchTerm}"</span>
                </span>
                <span className="text-xs text-outline">
                  ({totalItems} {totalItems === 1 ? "product" : "products"})
                </span>
              </div>
              <button
                type="button"
                onClick={() => updateUrl({ q: null })}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-surface-container hover:bg-surface-variant text-outline hover:text-on-surface transition-colors cursor-pointer border border-outline-variant/30 flex items-center gap-1.5 shrink-0"
              >
                <span className="material-symbols-outlined text-[15px]">close</span>
                <span>Clear Search</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
            <ProductListSidebar
              categories={availableCategories}
              selectedCategory={categoryFilter}
              onCategoryChange={handleCategoryChange}
              sortBy={sortBy}
              onSortChange={setSortBy}
              hasActiveFilters={activeFilters.length > 0}
              onClearAll={handleClearAllFilters}
              priceRange={priceRange}
              priceMax={priceMax}
              onPriceChange={setPriceMax}
              inStockOnly={inStockOnly}
              onInStockChange={setInStockOnly}
              brands={availableBrands}
              selectedBrands={selectedBrands}
              onBrandChange={setSelectedBrands}
              movements={movementOptions}
              selectedMovements={selectedMovements}
              onMovementChange={setSelectedMovements}
              straps={strapOptions}
              selectedStraps={selectedStraps}
              onStrapChange={setSelectedStraps}
            />

            <ProductListGrid
              products={products}
              totalItems={totalItems}
              currentPage={page + 1}
              totalPages={totalPages}
              pageSize={PAGE_SIZE}
              onPageChange={(nextPage) => setPage(nextPage - 1)}
              wishlistIds={wishlistIds}
              onWishlistToggle={handleWishlistToggle}
              onClearFilters={handleClearAllFilters}
              searchTerm={searchTerm}
              loading={loading}
              onProductClick={handleProductDetail}
              onAddToCart={handleAddToCart}
              onQuickView={handleProductDetail}
              editorial={pageContent?.editorial}
              onEditorialAction={(ed) => applyLink(ed.filterType, ed.filterValue, ed.ctaText || ed.title)}
            />
          </div>

          <ProductListRecentlyViewed
            items={recentlyViewedItems}
            onItemClick={handleProductDetail}
            onAddToCart={handleAddToCart}
            isLoading={isRecentLoading}
            isLoadingMore={isLoadingMoreRecent}
            hasMore={hasMoreRecent}
            onLoadMore={handleLoadMoreRecent}
          />
        </div>

        <WatchBrandsInfiniteCarousel className="mt-4 sm:mt-6 mb-0" theme="variant5" />
      </main>

      <MasterFooter className="!mt-0" />
    </div>
  );
}