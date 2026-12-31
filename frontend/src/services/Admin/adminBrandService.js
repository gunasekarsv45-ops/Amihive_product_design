import api from "../auth/api";

/**
 * Admin Brand Service
 * API Guide Endpoints:
 * 1. GET    /admin/brands      - List of brands with productCount and seriesCount
 * 2. GET    /admin/brands/kpis - KPI metrics { totalBrands, activeBrands, totalSeries, linkedProducts }
 * 3. GET    /admin/brands/{id} - Get single brand details
 * 4. POST   /admin/brands      - Create new brand
 * 5. PUT    /admin/brands/{id} - Update brand (full form replace)
 * 6. DELETE /admin/brands/{id} - Delete brand
 */
export const adminBrandService = {
  /**
   * 1. GET ALL BRANDS
   * Endpoint: GET /admin/brands
   * Response: Array of brands with productCount and seriesCount. Includes Inactive ones.
   */
  getBrands: (config = {}) => {
    return api.get("/admin/brands", config);
  },

  /**
   * 2. GET BRAND KPIS
   * Endpoint: GET /admin/brands/kpis
   * Response: { totalBrands, activeBrands, totalSeries, linkedProducts }
   */
  getBrandKpis: (config = {}) => {
    return api.get("/admin/brands/kpis", config);
  },

  /**
   * 3. GET BRAND BY ID
   * Endpoint: GET /admin/brands/{id}
   */
  getBrandById: (id, config = {}) => {
    const cleanId = typeof id === "number" ? id : String(id).replace(/^[^\d]+/, "") || id;
    return api.get(`/admin/brands/${cleanId}`, config);
  },

  /**
   * 4. CREATE BRAND
   * Endpoint: POST /admin/brands
   * Body: { name, code, primaryCategory, countryOfOrigin, status, badgeColor, description, editions }
   */
  createBrand: (payload) => {
    return api.post("/admin/brands", payload);
  },

  /**
   * 5. EDIT BRAND
   * Endpoint: PUT /admin/brands/{id}
   * Body: Full form { name, code, primaryCategory, countryOfOrigin, status, badgeColor, description, editions }
   */
  updateBrand: (id, payload) => {
    const cleanId = typeof id === "number" ? id : String(id).replace(/^[^\d]+/, "") || id;
    return api.put(`/admin/brands/${cleanId}`, payload);
  },

  /**
   * 6. DELETE BRAND
   * Endpoint: DELETE /admin/brands/{id}
   */
  deleteBrand: (id) => {
    const cleanId = typeof id === "number" ? id : String(id).replace(/^[^\d]+/, "") || id;
    return api.delete(`/admin/brands/${cleanId}`);
  },
};

export default adminBrandService;
