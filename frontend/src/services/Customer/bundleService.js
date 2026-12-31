import api from "../auth/api";

/**
 * Customer Frequently Bought Together (Bundle) Service
 * Endpoints:
 * 1. GET  /api/bundles/products/{productId}   (Public)
 * 2. POST /api/bundles/add-to-cart            (Customer auth required)
 */
export const bundleService = {
  /**
   * Fetch Frequently Bought Together bundle for a product.
   * Returns { mainProduct, items, source, bundleItemCount, totalPrice, totalMrp, totalSavings }
   */
  getProductBundle: (productId, config = {}) => {
    return api.get(`/bundles/products/${productId}`, config);
  },

  /**
   * Add selected bundle product IDs to cart in one call (max 6, quantity 1 each).
   * Returns { added, alreadyInCart, unavailable, cart }
   */
  addBundleToCart: (productIds = [], config = {}) => {
    return api.post("/bundles/add-to-cart", { productIds }, config);
  },
};
