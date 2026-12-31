import api, { imgUrl } from "../auth/api";
import { wishlistService } from "./wishlistService";
import {
  hasAuthToken,
  getGuestCart,
  addToGuestCart,
  updateGuestCartQty,
  removeFromGuestCart,
  clearGuestCart,
  getGuestCartCount,
  addToGuestWishlist,
} from "../../utils/guestStorage";

/**
 * Cart API Service (Amihive Backend - Cart & Profile API Reference Section 2)
 * Base URL: /api/cart
 *
 * Endpoints from PDF specification:
 * 1. GET    /cart?coupon=CODE                -> Full cart with totals (CartResponse)
 * 2. GET    /cart/count                      -> Header cart badge count (number / { count: N })
 * 3. POST   /cart (or /cart/add)             -> Add product to cart ({ productId, quantity })
 * 4. PUT    /cart/{cartItemId}               -> Change quantity ({ quantity }, max 99, 0 removes)
 * 5. DELETE /cart/{cartItemId}               -> Remove one item
 * 6. DELETE /cart (or /cart/clear)           -> Clear whole cart
 * 7. POST   /cart/coupon (or /coupon/apply)  -> Apply coupon code ({ code })
 * 8. GET    /cart/recommendations?limit=6    -> Recommended accessories / timepieces (ProductSummary[])
 * 9. POST   /wishlist/{productId}/move-to-cart -> Move wishlist item into cart (returns CartResponse)
 */

export const cartService = {
  /**
   * Endpoint 1: GET /api/cart?coupon=CODE
   * Returns CartResponse: items[], itemCount, subtotal, offerSavings, couponCode,
   * couponApplied, couponMessage, couponDiscount, totalSavings, deliveryCharge,
   * freeDeliveryThreshold, amountToFreeDelivery, tax, total, hasIssues.
   */
  getCart: (coupon = null, config = {}) => {
    if (!hasAuthToken()) {
      return Promise.resolve(getGuestCart());
    }
    const params = {};
    if (coupon && typeof coupon === "string" && coupon.trim().length > 0) {
      params.coupon = coupon.trim();
    }
    return api
      .get("/cart", {
        ...config,
        params: { ...params, ...(config.params || {}) },
      })
      .then((data) => {
        if (!data) return null;

        const normalizeItem = (it) => ({
          ...it,
          cartItemId: it.cartItemId ?? it.id,
          productId: it.productId ?? it.id,
          name: it.name || it.title || "Luxury Timepiece",
          unitPrice: Number(it.unitPrice ?? it.price ?? 0),
          quantity: Number(it.quantity ?? it.qty ?? 1),
          lineTotal: Number(
            it.lineTotal ?? ((it.unitPrice ?? it.price ?? 0) * (it.quantity ?? 1))
          ),
          inStock: it.inStock !== false,
          availableStock: it.availableStock ?? 10,
        });

        // If backend returns an array of cart items directly:
        if (Array.isArray(data)) {
          const items = data.map(normalizeItem);
          const subtotal = items.reduce((s, it) => s + (it.lineTotal || 0), 0);
          return {
            items,
            itemCount: items.reduce((s, it) => s + (it.quantity || 1), 0),
            subtotal,
            total: subtotal,
            offerSavings: 0,
            deliveryCharge: 0,
            tax: 0,
            hasIssues: false,
          };
        }

        // If backend returns CartResponse object:
        const rawItems = Array.isArray(data.items)
          ? data.items
          : Array.isArray(data.cartItems)
          ? data.cartItems
          : Array.isArray(data.data?.items)
          ? data.data.items
          : [];

        const items = rawItems.map(normalizeItem);

        return {
          ...data,
          items,
          itemCount:
            data.itemCount ?? items.reduce((s, it) => s + (it.quantity || 1), 0),
        };
      });
  },

  /**
   * Endpoint 2: GET /api/cart/count
   * Returns header badge count (sum of quantities).
   */
  getCartCount: (config = {}) => {
    if (!hasAuthToken()) {
      return Promise.resolve(getGuestCartCount());
    }
    return api
      .get("/cart/count", config)
      .then((data) => {
        if (typeof data === "number") return data;
        if (data && typeof data === "object") {
          if (typeof data.count === "number") return data.count;
          if (typeof data.data === "number") return data.data;
          if (data.count !== undefined) return Number(data.count) || 0;
        }
        return 0;
      })
      .catch(() => 0);
  },

  /**
   * Endpoint 3: POST /api/cart (with fallback to /api/cart/add)
   * Body: { productId, quantity } (quantity default 1, max 99)
   * Errors: 400 not available, 409 out of stock / only N left
   */
  addToCart: (productId, quantity = 1, coupon = null, config = {}, productDetails = {}) => {
    if (!hasAuthToken()) {
      return Promise.resolve(addToGuestCart(productId, quantity, productDetails));
    }
    const params = {};
    if (coupon && typeof coupon === "string" && coupon.trim().length > 0) {
      params.coupon = coupon.trim();
    }
    const payload = {
      productId: Number(productId),
      quantity: Math.min(99, Math.max(1, Number(quantity) || 1)),
    };
    const reqConfig = { ...config, params: { ...params, ...(config.params || {}) } };

    return api.post("/cart", payload, reqConfig).catch(() => {
      return api.post("/cart/add", payload, reqConfig).catch(() => {
        return api.post(
          `/cart?productId=${payload.productId}&quantity=${payload.quantity}`,
          null,
          reqConfig
        );
      });
    });
  },

  /**
   * Endpoint 4: PUT /api/cart/{cartItemId}
   * Body: { quantity }. Max 99 per item. Quantity 0 or less removes the item.
   */
  updateQuantity: (cartItemId, quantity, coupon = null, config = {}) => {
    if (!hasAuthToken()) {
      return Promise.resolve(updateGuestCartQty(cartItemId, quantity));
    }
    const params = {};
    if (coupon && typeof coupon === "string" && coupon.trim().length > 0) {
      params.coupon = coupon.trim();
    }
    const cleanQty = Math.min(99, Math.max(0, Number(quantity) || 0));
    return api.put(
      `/cart/${cartItemId}`,
      { quantity: cleanQty },
      { ...config, params: { ...params, ...(config.params || {}) } }
    );
  },

  /**
   * Endpoint 5: DELETE /api/cart/{cartItemId}
   * Removes one item from the user's cart. 404 if item belongs to another user.
   */
  removeFromCart: (cartItemId, coupon = null, config = {}) => {
    if (!hasAuthToken()) {
      return Promise.resolve(removeFromGuestCart(cartItemId));
    }
    const params = {};
    if (coupon && typeof coupon === "string" && coupon.trim().length > 0) {
      params.coupon = coupon.trim();
    }
    return api.delete(`/cart/${cartItemId}`, {
      ...config,
      params: { ...params, ...(config.params || {}) },
    });
  },

  /**
   * Endpoint 6: DELETE /api/cart (with fallback to /api/cart/clear)
   * Clears the entire user's cart.
   */
  clearCart: (config = {}) => {
    if (!hasAuthToken()) {
      return Promise.resolve(clearGuestCart());
    }
    return api.delete("/cart/clear", config).catch((err) => {
      if (err?.status === 404) {
        return api.delete("/cart", config);
      }
      throw err;
    });
  },

  /**
   * Endpoint 7: POST /api/cart/coupon (or /api/cart/coupon/apply)
   * Body: { code }. Check couponApplied and couponMessage in the cart response.
   */
  applyCoupon: (code, config = {}) => {
    const cleanCode = String(code || "").trim();
    return api.post("/cart/coupon/apply", { code: cleanCode }, config).catch((err) => {
      if (err?.status === 404) {
        return api
          .post("/cart/coupon", { code: cleanCode }, config)
          .catch(() => {
            return api.get("/cart", { ...config, params: { coupon: cleanCode } });
          });
      }
      throw err;
    });
  },

  /**
   * Endpoint 8: GET /api/cart/recommendations?limit=6
   * Accessories / recommended products strip (limit 1-12). Response: ProductSummary[]
   */
  getRecommendations: (limit = 6, config = {}) => {
    return api
      .get("/cart/recommendations", {
        ...config,
        params: { limit: Math.min(12, Math.max(1, limit)), ...(config.params || {}) },
      })
      .then((data) => (Array.isArray(data) ? data : []))
      .catch(() => []);
  },

  /**
   * Endpoint 9: POST /api/wishlist/{productId}/move-to-cart
   * Atomically transfers item from wishlist into cart. Response contains itemCount.
   */
  moveToCartFromWishlist: (productId, config = {}) => {
    return wishlistService.moveToCart(productId, config);
  },

  /**
   * Composite action: Move Cart Item to Wishlist
   */
  moveToWishlist: (cartItemId, productId, coupon = null) => {
    if (!hasAuthToken()) {
      if (productId) {
        addToGuestWishlist(productId);
      }
      return Promise.resolve(removeFromGuestCart(cartItemId));
    }
    if (productId) {
      return wishlistService
        .addToWishlist(productId)
        .catch((err) => {
          console.warn("Item may already be in wishlist", err);
        })
        .then(() => cartService.removeFromCart(cartItemId, coupon));
    }
    return cartService.removeFromCart(cartItemId, coupon);
  },
};

export default cartService;
