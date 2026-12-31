import api from "../auth/api";

/**
 * Admin Variant Service
 * API Guide Endpoints:
 * Part 1: Colors
 * 1. GET    /admin/colors      - List of colors with usageCount
 * 2. GET    /admin/colors/{id} - Get single color
 * 3. POST   /admin/colors      - Add color
 * 4. PUT    /admin/colors/{id} - Edit color
 * 5. DELETE /admin/colors/{id} - Delete color
 *
 * Part 2: Sizes
 * 1. GET    /admin/sizes       - List of sizes with usageCount
 * 2. GET    /admin/sizes/{id}  - Get single size
 * 3. POST   /admin/sizes       - Add size
 * 4. PUT    /admin/sizes/{id}  - Edit size
 * 5. DELETE /admin/sizes/{id}  - Delete size
 *
 * Part 3: KPIs
 * 1. GET    /admin/variant-attributes/kpis - { totalVariantAttributes, colorSwatches, sizeSpecPresets, productsWithVariants }
 */
export const adminVariantService = {
  // --- COLORS ---
  getColors: (config = {}) => {
    return api.get("/admin/colors", config);
  },

  getColorById: (id, config = {}) => {
    const cleanId = typeof id === "number" ? id : String(id).replace(/^[^\d]+/, "") || id;
    return api.get(`/admin/colors/${cleanId}`, config);
  },

  createColor: (payload) => {
    return api.post("/admin/colors", payload);
  },

  updateColor: (id, payload) => {
    const cleanId = typeof id === "number" ? id : String(id).replace(/^[^\d]+/, "") || id;
    return api.put(`/admin/colors/${cleanId}`, payload);
  },

  deleteColor: (id) => {
    const cleanId = typeof id === "number" ? id : String(id).replace(/^[^\d]+/, "") || id;
    return api.delete(`/admin/colors/${cleanId}`);
  },

  // --- SIZES ---
  getSizes: (config = {}) => {
    return api.get("/admin/sizes", config);
  },

  getSizeById: (id, config = {}) => {
    const cleanId = typeof id === "number" ? id : String(id).replace(/^[^\d]+/, "") || id;
    return api.get(`/admin/sizes/${cleanId}`, config);
  },

  createSize: (payload) => {
    return api.post("/admin/sizes", payload);
  },

  updateSize: (id, payload) => {
    const cleanId = typeof id === "number" ? id : String(id).replace(/^[^\d]+/, "") || id;
    return api.put(`/admin/sizes/${cleanId}`, payload);
  },

  deleteSize: (id) => {
    const cleanId = typeof id === "number" ? id : String(id).replace(/^[^\d]+/, "") || id;
    return api.delete(`/admin/sizes/${cleanId}`);
  },

  // --- KPIS ---
  getVariantKpis: (config = {}) => {
    return api.get("/admin/variant-attributes/kpis", config);
  },
};

export default adminVariantService;
