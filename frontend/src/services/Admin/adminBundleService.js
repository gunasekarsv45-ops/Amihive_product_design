import api from "../auth/api";

/**
 * Admin Frequently Bought Together (Bundle) Service
 * Endpoints:
 * 3. GET    /api/admin/bundles/products/{productId}
 * 4. POST   /api/admin/bundles/products/{productId}
 * 5. DELETE /api/admin/bundles/products/{productId}/{relatedProductId}
 */
export const adminBundleService = {
  /**
   * Get linked bundle products for a product.
   * Returns { productId, productName, maxLinks, links }
   */
  getProductBundleLinks: (productId, config = {}) => {
    const cleanId = String(productId).replace(/^[^\d]+/, "");
    return api.get(`/admin/bundles/products/${cleanId}`, config);
  },

  /**
   * Link a related product to a product's bundle.
   * Returns updated { productId, productName, maxLinks, links }
   */
  linkBundleProduct: (productId, relatedProductId, config = {}) => {
    const cleanId = String(productId).replace(/^[^\d]+/, "");
    return api.post(
      `/admin/bundles/products/${cleanId}`,
      { relatedProductId: Number(relatedProductId) },
      config
    );
  },

  /**
   * Remove a linked product from a product's bundle.
   * Returns updated { productId, productName, maxLinks, links }
   */
  unlinkBundleProduct: (productId, relatedProductId, config = {}) => {
    const cleanId = String(productId).replace(/^[^\d]+/, "");
    return api.delete(
      `/admin/bundles/products/${cleanId}/${relatedProductId}`,
      config
    );
  },
};
