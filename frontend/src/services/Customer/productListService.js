import api from "../auth/api";
import { cartService } from "./cartService";
import { wishlistService } from "./wishlistService";

/**
 * Product List Service
 */

function formatCommaSeparated(val) {
  if (!val) return undefined;
  if (Array.isArray(val)) {
    const filtered = val.filter(Boolean);
    return filtered.length > 0 ? filtered.join(",") : undefined;
  }
  return String(val).trim() || undefined;
}

function toNumber(val) {
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
}

/**
 * GET /search/products
 * Params: q, category, brand, minPrice, maxPrice, inStock, movement, strap, sort, page, size
 */
export function getProducts(params = {}, config = {}) {
  const queryParams = {};

  if (params.q && typeof params.q === "string" && params.q.trim()) {
    queryParams.q = params.q.trim();
  }

  const categoryStr = formatCommaSeparated(params.category);
  if (categoryStr) queryParams.category = categoryStr;

  const brandStr = formatCommaSeparated(params.brand);
  if (brandStr) queryParams.brand = brandStr;

  const movementStr = formatCommaSeparated(params.movement);
  if (movementStr) queryParams.movement = movementStr;

  const strapStr = formatCommaSeparated(params.strap);
  if (strapStr) queryParams.strap = strapStr;

  if (params.minPrice !== undefined && params.minPrice !== null && params.minPrice !== "") {
    queryParams.minPrice = Number(params.minPrice);
  }

  if (params.maxPrice !== undefined && params.maxPrice !== null && params.maxPrice !== "") {
    queryParams.maxPrice = Number(params.maxPrice);
  }

  // Send true only, omit when off
  if (params.inStock === true || params.inStock === "true") {
    queryParams.inStock = true;
  }

  if (params.sort) {
    queryParams.sort = params.sort;
  }

  queryParams.page = params.page !== undefined ? Number(params.page) : 0;
  queryParams.size = params.size !== undefined ? Math.min(Number(params.size), 48) : 12;

  return api.get("/search/products", {
    params: queryParams,
    ...config,
  });
}

/** GET /search/filters -> categories[], brands[], priceRange { min, max } */
export function getFilters(config = {}) {
  return api.get("/search/filters", config);
}

/** GET /search/page-content -> hero[], editorial, movements[], straps[] */
export function getPageContent(config = {}) {
  return api.get("/search/page-content", config);
}

/** GET /search/suggestions?q=&limit= (q length >= 2) */
export function getSearchSuggestions(q, limit = 6, config = {}) {
  if (!q || q.trim().length < 2) {
    return { query: q || "", products: [], categories: [], brands: [] };
  }
  const safeLimit = Math.min(Math.max(Number(limit) || 6, 1), 10);
  return api.get("/search/suggestions", {
    params: { q: q.trim(), limit: safeLimit },
    ...config,
  });
}

/** GET /search/trending?limit= */
export function getTrendingSearches(limit = 6, config = {}) {
  const safeLimit = Math.min(Math.max(Number(limit) || 6, 1), 12);
  return api.get("/search/trending", {
    params: { limit: safeLimit },
    ...config,
  });
}

/**
 * POST /search/track -> { tracked }
 * Call only when the customer explicitly submits a search.
 */
export function trackSearch(term, config = {}) {
  const t = (term || "").trim();
  if (t.length < 2) return null;
  return api.post("/search/track", { term: t }, config);
}

/** GET /store/products/{id} */
export function getProductDetail(id, config = {}) {
  return api.get(`/store/products/${id}`, config);
}

/** GET /store/products/{id}/variants */
export function getProductVariants(id, config = {}) {
  return api.get(`/store/products/${id}/variants`, config);
}

/** GET /store/products/{id}/related?limit= */
export function getRelatedProducts(id, limit = 4, config = {}) {
  const safeLimit = Math.min(Math.max(Number(limit) || 4, 1), 12);
  return api.get(`/store/products/${id}/related`, {
    params: { limit: safeLimit },
    ...config,
  });
}

/** GET /home/subcategories?categoryId= */
export function getSubcategories(categoryId, config = {}) {
  const params = categoryId ? { categoryId } : {};
  return api.get("/home/subcategories", { params, ...config });
}

/** GET /home/subcategories/{id}/products?limit= */
export function getSubcategoryProducts(id, limit = 24, config = {}) {
  const safeLimit = Math.min(Math.max(Number(limit) || 24, 1), 24);
  return api.get(`/home/subcategories/${id}/products`, {
    params: { limit: safeLimit },
    ...config,
  });
}

/* ---------------- Cart / Wishlist ---------------- */

export function addToCart(productId, quantity = 1, config = {}, productDetails = {}) {
  return cartService.addToCart(productId, quantity, null, config, productDetails);
}

/**
 * Total quantity in the cart. Handles the common response shapes
 * (array, { items: [] }, or a count field). Returns null when it cannot be read.
 */
export function getCartCount(config = {}) {
  return cartService.getCartCount(config);
}

/** Endpoint 1: GET /wishlist -> List of Wishlist Item (newest first) */
export function getWishlist(config = {}) {
  return wishlistService.getWishlist(config);
}

/** Endpoint 2: GET /wishlist/ids -> List of product ids (heart icon) */
export function getWishlistIds(config = {}) {
  return wishlistService.getWishlistIds(config);
}

/** Endpoint 4: POST /wishlist/{productId} -> Add product */
export function addToWishlist(productId, config = {}, productDetails = {}) {
  return wishlistService.addToWishlist(productId, config, productDetails);
}

/** Endpoint 5: DELETE /wishlist/{productId} -> Remove product */
export function removeFromWishlist(productId, config = {}) {
  return wishlistService.removeFromWishlist(productId, config);
}

/** Endpoint 6: POST /wishlist/{productId}/move-to-cart -> Move to cart (returns full Cart response) */
export function moveToCart(productId, config = {}) {
  return wishlistService.moveToCart(productId, config);
}

/** Endpoint 7: DELETE /wishlist -> Clear all items */
export function clearWishlist(config = {}) {
  return wishlistService.clearWishlist(config);
}

/** Endpoint 3: GET /wishlist/count -> Wishlist count number */
export function getWishlistCount(config = {}) {
  return wishlistService.getWishlistCount(config);
}

/* ---------------- Newsletter ---------------- */

/** POST /home/newsletter -> { subscribed, alreadySubscribed } */
export function subscribeNewsletter(email, config = {}) {
  return api.post("/home/newsletter", { email }, config);
}

/**
 * Endpoint 8: GET /cart/count
 * Returns the cart items count as an integer from data.count
 */
export function getCartCountValue(config = {}) {
  return cartService.getCartCount(config);
}
