import api, { imgUrl } from "../auth/api";
import {
  hasAuthToken,
  getGuestWishlist,
  getGuestWishlistIds,
  getGuestWishlistCount,
  addToGuestWishlist,
  removeFromGuestWishlist,
  clearGuestWishlist,
  addToGuestCart,
} from "../../utils/guestStorage";

/**
 * Wishlist API Service (Amihive Backend - Wishlist API Guide v2)
 *
 * Endpoints:
 * 1. GET    /wishlist                        -> List of Wishlist Item (newest first)
 * 2. GET    /wishlist/ids                    -> List of product ids (heart icon)
 * 3. GET    /wishlist/count                  -> Wishlist count (number)
 * 4. POST   /wishlist/{productId}            -> Add product to wishlist
 * 5. DELETE /wishlist/{productId}            -> Remove product from wishlist
 * 6. POST   /wishlist/{productId}/move-to-cart -> Move product to cart (returns CartResponse)
 * 7. DELETE /wishlist                        -> Clear all wishlist items
 * 8. GET    /cart/count                      -> Cart count (data.count)
 */

export const wishlistService = {
  /**
   * Endpoint 1: GET /wishlist
   * Fetches all items in the authenticated user's wishlist (newest first).
   */
  getWishlist: (config = {}) => {
    if (!hasAuthToken()) {
      return Promise.resolve(getGuestWishlist());
    }
    return api
      .get("/wishlist", config)
      .then((data) => (Array.isArray(data) ? data : []));
  },

  /**
   * Endpoint 2: GET /wishlist/ids
   * Fetches an array of product IDs in the wishlist.
   */
  getWishlistIds: (config = {}) => {
    if (!hasAuthToken()) {
      return Promise.resolve(getGuestWishlistIds());
    }
    return api
      .get("/wishlist/ids", config)
      .then((data) => (Array.isArray(data) ? data.map(Number) : []));
  },

  /**
   * Endpoint 3: GET /wishlist/count
   * Fetches the total number of items in the wishlist.
   */
  getWishlistCount: (config = {}) => {
    if (!hasAuthToken()) {
      return Promise.resolve(getGuestWishlistCount());
    }
    return api
      .get("/wishlist/count", config)
      .then((data) => {
        if (typeof data === "number") return data;
        if (data && typeof data === "object") {
          if (typeof data.count === "number") return data.count;
          if (typeof data.data === "number") return data.data;
          if (typeof data.wishlistCount === "number") return data.wishlistCount;
          if (typeof data.total === "number") return data.total;
          if (typeof data.totalCount === "number") return data.totalCount;
          if (data.count !== undefined) return Number(data.count) || 0;
          if (data.data !== undefined && typeof data.data !== "object")
            return Number(data.data) || 0;
          if (Array.isArray(data)) return data.length;
          if (Array.isArray(data.data)) return data.data.length;
        }
        if (typeof data === "string" && !isNaN(Number(data))) return Number(data);
        return 0;
      })
      .catch(() => {
        return api
          .get("/wishlist/ids", config)
          .then((ids) => {
            if (Array.isArray(ids)) return ids.length;
            if (ids && Array.isArray(ids.data)) return ids.data.length;
            return 0;
          })
          .catch(() => {
            return api
              .get("/wishlist", config)
              .then((list) => {
                if (Array.isArray(list)) return list.length;
                if (list && Array.isArray(list.data)) return list.data.length;
                return 0;
              })
              .catch(() => 0);
          });
      });
  },

  /**
   * Endpoint 4: POST /wishlist/{productId}
   * Adds a product to the user's wishlist.
   */
  addToWishlist: (productId, config = {}, productDetails = {}) => {
    if (!hasAuthToken()) {
      return Promise.resolve(addToGuestWishlist(productId, productDetails));
    }
    return api.post(`/wishlist/${productId}`, {}, config);
  },

  /**
   * Endpoint 5: DELETE /wishlist/{productId}
   * Removes a product from the user's wishlist.
   */
  removeFromWishlist: (productId, config = {}) => {
    if (!hasAuthToken()) {
      return Promise.resolve(removeFromGuestWishlist(productId));
    }
    return api.delete(`/wishlist/${productId}`, config);
  },

  /**
   * Endpoint 6: POST /wishlist/{productId}/move-to-cart
   * Atomically transfers a timepiece from wishlist to cart.
   * Returns full Cart response containing itemCount.
   * If composite endpoint is not found (404/405), falls back to POST /cart + DELETE /wishlist.
   */
  moveToCart: (productIdOrItem, config = {}) => {
    const rawId =
      typeof productIdOrItem === "object" && productIdOrItem !== null
        ? productIdOrItem.productId || productIdOrItem.id || productIdOrItem.wishlistId
        : productIdOrItem;

    const productId = Number(rawId);
    if (!productId || isNaN(productId)) {
      return Promise.reject(new Error(`Invalid product ID for move-to-cart: ${rawId}`));
    }

    if (!hasAuthToken()) {
      addToGuestCart(productId, 1, typeof productIdOrItem === "object" ? productIdOrItem : {});
      removeFromGuestWishlist(productId);
      return Promise.resolve({ success: true });
    }

    return api
      .post(`/wishlist/${productId}/move-to-cart`, {}, config)
      .catch((err) => {
        console.warn(
          "Primary /wishlist/{productId}/move-to-cart call failed, attempting fallback:",
          err
        );

        const status = err?.status || err?.raw?.response?.status;
        const message = String(
          err?.message || err?.raw?.response?.data?.message || ""
        ).toLowerCase();

        // If backend explicitly says product is not in wishlist or stock conflict, bubble up error
        if (message.includes("not in your wishlist") || status === 409) {
          throw err;
        }

        // If endpoint is missing (404/405) or errored, try direct cart add + wishlist delete
        if (status === 404 || status === 405 || status === 500 || !status) {
          const tryAddCart = () =>
            api
              .post("/cart", { productId, quantity: 1 }, config)
              .catch(() =>
                api
                  .post("/cart/add", { productId, quantity: 1 }, config)
                  .catch(() =>
                    api.post(
                      `/cart?productId=${productId}&quantity=1`,
                      null,
                      config
                    )
                  )
              );

          return tryAddCart().then((cartRes) => {
            return api
              .delete(`/wishlist/${productId}`, config)
              .catch((delErr) => {
                console.warn(
                  "Could not remove from wishlist during fallback:",
                  delErr
                );
              })
              .then(() => cartRes);
          });
        }

        throw err;
      });
  },

  /**
   * Endpoint 7: DELETE /wishlist
   * Clears all items from the user's wishlist.
   */
  clearWishlist: (config = {}) => {
    if (!hasAuthToken()) {
      return Promise.resolve(clearGuestWishlist());
    }
    return api.delete("/wishlist", config);
  },

  /**
   * Endpoint 8: GET /cart/count
   * Fetches live cart count to keep navbar and mobile footer badges in sync.
   */
  getCartCount: (config = {}) => {
    return api
      .get("/cart/count", config)
      .then((data) => {
        if (typeof data === "number") return data;
        if (data && typeof data === "object" && data.count !== undefined) {
          return Number(data.count) || 0;
        }
        return 0;
      })
      .catch(() => 0);
  },
};

export { imgUrl };
export default wishlistService;
