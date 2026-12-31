import api, { ORIGIN } from "../auth/api";
import { uploadImage, uploadImageBase64 } from "./adminUploadService";

/**
 * ============================================================================
 * Amihive Backend - Admin Products & Catalog API Service
 * ============================================================================
 * Built on the shared Axios client (services/api.js).
 * - Automatically injects 'Authorization: Bearer ADMIN_TOKEN' from sessionStorage ('amihive_auth')
 * - Automatically unwraps response.data.data directly
 * - Formats rejected errors as { status, message, raw }
 *
 * NOTE: As per instruction, this service defines all endpoints and helpers,
 * ready for integration, without integrating the API into the page yet.
 */

export const adminProductService = {
  /**
   * 1. GET ALL PRODUCTS
   * Endpoint: GET /api/admin/products
   * Retrieves full catalog of products.
   * Response: List<Product>
   * @param {Object} [params] - Optional query parameters
   * @param {Object} [config] - Optional Axios request config
   */
  getAllProducts: (params = {}, config = {}) => {
    return api.get("/admin/products", { ...config, params });
  },

  /**
   * 2. SEARCH PRODUCTS
   * Endpoint: GET /api/admin/products/search?keyword={keyword}
   * Searches by name, SKU, category, or variant.
   * Response: List<Product>
   * @param {string} keyword
   * @param {Object} [config]
   */
  searchProducts: (keyword, config = {}) => {
    return api.get("/admin/products/search", {
      ...config,
      params: { keyword, ...(config.params || {}) },
    });
  },

  /**
   * 3. GET PRODUCT BY ID
   * Endpoint: GET /api/admin/products/{id}
   * Response: Product
   * @param {number|string} id
   * @param {Object} [config]
   */
  getProductById: (id, config = {}) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.get(`/admin/products/${cleanId}`, config);
  },

  /**
   * 4. CREATE PRODUCT
   * Endpoint: POST /api/admin/products
   * Request Body: Product entity JSON
   * Response: Product (created entity with generated ID)
   * @param {Object} payload
   */
  createProduct: (payload) => {
    return api.post("/admin/products", payload);
  },

  /**
   * 5. UPDATE PRODUCT
   * Endpoint: PUT /api/admin/products/{id}
   * Request Body: Updated Product JSON
   * Response: Product
   * @param {number|string} id
   * @param {Object} payload
   */
  updateProduct: (id, payload) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.put(`/admin/products/${cleanId}`, payload);
  },

  /**
   * 6. DELETE PRODUCT
   * Endpoint: DELETE /api/admin/products/{id}
   * Permanently deletes product from catalog.
   * Response: { success: boolean, message: string }
   * @param {number|string} id
   */
  deleteProduct: (id) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.delete(`/admin/products/${cleanId}`);
  },

  /**
   * 7. ARCHIVE PRODUCT (SOFT DELETE)
   * Endpoint: PATCH /api/admin/products/{id}/archive
   * Marks status as ARCHIVED.
   * Response: Product
   * @param {number|string} id
   */
  archiveProduct: (id) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.patch(`/admin/products/${cleanId}/archive`);
  },

  /**
   * 7b. UNARCHIVE PRODUCT
   * Endpoint: PATCH /api/admin/products/{id}/unarchive
   * Marks status as PUBLISHED or fallback to update.
   * Response: Product
   * @param {number|string} id
   * @param {string} targetStatus
   */
  unarchiveProduct: (id, targetStatus = "Published") => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api
      .patch(`/admin/products/${cleanId}/unarchive`)
      .catch(() => {
        return api.put(`/admin/products/${cleanId}`, {
          status: targetStatus,
          archived: false,
        });
      });
  },

  /**
   * 8. GET INVENTORY & PRODUCT KPIS
   * Endpoint: GET /api/admin/inventory/kpis
   * Response: { totalSkus, inStock, lowStock, outOfStock, incomingStock, inventoryValue }
   */
  getProductKpis: (config = {}) => {
    return api.get("/admin/inventory/kpis", config);
  },

  /**
   * 9. GET LOW STOCK PRODUCTS
   * Endpoint: GET /api/admin/inventory/low-stock
   * Response: List<InventoryResponse>
   */
  getLowStockProducts: (config = {}) => {
    return api.get("/admin/inventory/low-stock", config);
  },

  /**
   * 10. ADJUST STOCK DELTA
   * Endpoint: PUT /api/admin/inventory/{id}/adjust
   * Request Body: { adjustmentType: "ADD"|"SUBTRACT"|"SET", quantity: number, reason: string }
   */
  adjustStock: (id, payload) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.put(`/admin/inventory/${cleanId}/adjust`, payload);
  },

  /**
   * 11. GET ALL CATEGORIES
   * Endpoint: GET /api/admin/categories
   * Response: List<Category>
   */
  getCategories: (config = {}) => {
    return api.get("/admin/categories", config);
  },

  /**
   * 12. CREATE CATEGORY
   * Endpoint: POST /api/admin/categories
   * Request Body: { name: string, description?: string, imageUrl?: string }
   */
  createCategory: (payload) => {
    return api.post("/admin/categories", payload);
  },

  /**
   * 13. UPDATE CATEGORY
   * Endpoint: PUT /api/admin/categories/{id}
   */
  updateCategory: (id, payload) => {
    return api.put(`/admin/categories/${id}`, payload);
  },

  /**
   * 13b. UPDATE CATEGORY STATUS
   * Endpoint: PUT /api/admin/categories/{id}/status
   * Request Body: { active: boolean } or { status: "ACTIVE" | "INACTIVE" }
   */
  updateCategoryStatus: (id, payload) => {
    return api.put(`/admin/categories/${id}/status`, payload);
  },

  /**
   * 14. DELETE CATEGORY
   * Endpoint: DELETE /api/admin/categories/{id}
   */
  deleteCategory: (id) => {
    return api.delete(`/admin/categories/${id}`);
  },

  /**
   * 15. GET ALL SUBCATEGORIES
   * Endpoint: GET /api/admin/subcategories
   */
  getSubcategories: (config = {}) => {
    return api.get("/admin/subcategories", config);
  },

  /**
   * 16. CREATE SUBCATEGORY
   * Endpoint: POST /api/admin/subcategories?categoryId={categoryId}
   */
  createSubcategory: (categoryId, payload) => {
    return api.post("/admin/subcategories", payload, {
      params: { categoryId },
    });
  },

  /**
   * 16b. DELETE SUBCATEGORY
   * Endpoint: DELETE /api/admin/subcategories/{id}
   */
  deleteSubcategory: (id) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.delete(`/admin/subcategories/${cleanId}`);
  },

  /**
   * 16c. GET SUBCATEGORIES BY CATEGORY ID
   * Endpoint: GET /api/admin/subcategories/category/{categoryId}
   */
  getSubcategoriesByCategory: (categoryId, config = {}) => {
    return api.get(`/admin/subcategories/category/${categoryId}`, config);
  },

  /**
   * 16d. UPDATE SUBCATEGORY
   * Endpoint: PUT /api/admin/subcategories/{id}
   */
  updateSubcategory: (id, payload) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.put(`/admin/subcategories/${cleanId}`, payload);
  },

  /**
   * 17. GET ALL BRANDS
   * Endpoint: GET /api/admin/brands
   */
  getBrands: (config = {}) => {
    return api.get("/admin/brands", config);
  },

  /**
   * 17b. GET BRAND BY ID
   * Endpoint: GET /api/admin/brands/{id}
   */
  getBrandById: (id, config = {}) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.get(`/admin/brands/${cleanId}`, config);
  },

  /**
   * 17c. GET BRAND KPIS
   * Endpoint: GET /api/admin/brands/kpis
   * Response: BrandKpiResponse { totalBrands, activeBrands, totalSeries, linkedProducts }
   */
  getBrandKpis: (config = {}) => {
    return api.get("/admin/brands/kpis", config);
  },

  /**
   * 18. CREATE BRAND
   * Endpoint: POST /api/admin/brands
   */
  createBrand: (payload) => {
    return api.post("/admin/brands", payload);
  },

  /**
   * 18b. UPDATE BRAND
   * Endpoint: PUT /api/admin/brands/{id}
   */
  updateBrand: (id, payload) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.put(`/admin/brands/${cleanId}`, payload);
  },

  /**
   * 18c. DELETE BRAND
   * Endpoint: DELETE /api/admin/brands/{id}
   */
  deleteBrand: (id) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.delete(`/admin/brands/${cleanId}`);
  },

  /**
   * 19. GET ALL COLORS
   * Endpoint: GET /api/admin/colors
   */
  getColors: (config = {}) => {
    return api.get("/admin/colors", config);
  },

  /**
   * 19b. GET COLOR BY ID
   * Endpoint: GET /api/admin/colors/{id}
   */
  getColorById: (id, config = {}) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.get(`/admin/colors/${cleanId}`, config);
  },

  /**
   * 19c. CREATE COLOR
   * Endpoint: POST /api/admin/colors
   */
  createColor: (payload) => {
    return api.post("/admin/colors", payload);
  },

  /**
   * 19d. UPDATE COLOR
   * Endpoint: PUT /api/admin/colors/{id}
   */
  updateColor: (id, payload) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.put(`/admin/colors/${cleanId}`, payload);
  },

  /**
   * 19e. DELETE COLOR
   * Endpoint: DELETE /api/admin/colors/{id}
   */
  deleteColor: (id) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.delete(`/admin/colors/${cleanId}`);
  },

  /**
   * 20. GET ALL SIZES
   * Endpoint: GET /api/admin/sizes
   */
  getSizes: (config = {}) => {
    return api.get("/admin/sizes", config);
  },

  /**
   * 20b. GET SIZE BY ID
   * Endpoint: GET /api/admin/sizes/{id}
   */
  getSizeById: (id, config = {}) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.get(`/admin/sizes/${cleanId}`, config);
  },

  /**
   * 20c. CREATE SIZE
   * Endpoint: POST /api/admin/sizes
   */
  createSize: (payload) => {
    return api.post("/admin/sizes", payload);
  },

  /**
   * 20d. UPDATE SIZE
   * Endpoint: PUT /api/admin/sizes/{id}
   */
  updateSize: (id, payload) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.put(`/admin/sizes/${cleanId}`, payload);
  },

  /**
   * 20e. DELETE SIZE
   * Endpoint: DELETE /api/admin/sizes/{id}
   */
  deleteSize: (id) => {
    const cleanId = String(id).replace(/^[^\d]+/, "");
    return api.delete(`/admin/sizes/${cleanId}`);
  },

  /**
   * 20f. GET VARIANT ATTRIBUTES KPIS
   * Endpoint: GET /api/admin/variant-attributes/kpis
   * Response: VariantKpiResponse { totalVariantAttributes, colorSwatches, sizeSpecPresets, productsWithVariants }
   */
  getVariantKpis: (config = {}) => {
    return api.get("/admin/variant-attributes/kpis", config);
  },

  /**
   * 21. GET PRODUCT VARIANTS
   * Endpoint: GET /api/admin/products/{productId}/variants
   */
  getProductVariants: (productId, config = {}) => {
    const cleanId = String(productId).replace(/^[^\d]+/, "");
    return api.get(`/admin/products/${cleanId}/variants`, config);
  },

  /**
   * 21b. GET PRODUCT VARIANT BY ID
   * Endpoint: GET /api/admin/products/{productId}/variants/{variantId}
   */
  getProductVariantById: (productId, variantId, config = {}) => {
    const cleanPId = String(productId).replace(/^[^\d]+/, "");
    const cleanVId = String(variantId).replace(/^[^\d]+/, "");
    return api.get(`/admin/products/${cleanPId}/variants/${cleanVId}`, config);
  },

  /**
   * 21c. CREATE PRODUCT VARIANT
   * Endpoint: POST /api/admin/products/{productId}/variants
   */
  createProductVariant: (productId, payload) => {
    const cleanId = String(productId).replace(/^[^\d]+/, "");
    return api.post(`/admin/products/${cleanId}/variants`, payload);
  },

  /**
   * 21d. UPDATE PRODUCT VARIANT
   * Endpoint: PUT /api/admin/products/{productId}/variants/{variantId}
   */
  updateProductVariant: (productId, variantId, payload) => {
    const cleanPId = String(productId).replace(/^[^\d]+/, "");
    const cleanVId = String(variantId).replace(/^[^\d]+/, "");
    return api.put(`/admin/products/${cleanPId}/variants/${cleanVId}`, payload);
  },

  /**
   * 21e. DELETE PRODUCT VARIANT
   * Endpoint: DELETE /api/admin/products/{productId}/variants/{variantId}
   */
  deleteProductVariant: (productId, variantId) => {
    const cleanPId = String(productId).replace(/^[^\d]+/, "");
    const cleanVId = String(variantId).replace(/^[^\d]+/, "");
    return api.delete(`/admin/products/${cleanPId}/variants/${cleanVId}`);
  },

  /**
   * 22. UPLOAD IMAGE
   * POST /api/admin/uploads/image (multipart/form-data)
   */
  uploadImage: (file, folder = "products") => uploadImage(file, folder),

  /**
   * 22b. UPLOAD IMAGE BASE64
   * POST /api/admin/uploads/image-base64 (application/json)
   */
  uploadImageBase64: (base64Data, folder = "products") => uploadImageBase64(base64Data, folder),

  /**
   * Helper: Resolves backend image URL with ORIGIN prefix if relative
   */
  resolveImageUrl: (url) => {
    if (!url || typeof url !== "string") return "";
    if (
      url.startsWith("http://") ||
      url.startsWith("https://") ||
      url.startsWith("data:")
    ) {
      return url;
    }
    const cleanOrigin = (ORIGIN || (typeof window !== "undefined" ? window.location.origin : "")).replace(/\/$/, "");
    const cleanPath = url.startsWith("/") ? url : `/${url}`;
    return `${cleanOrigin}${cleanPath}`;
  },
};

export default adminProductService;
