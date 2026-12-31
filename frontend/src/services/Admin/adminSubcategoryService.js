import api from "../auth/api";

/**
 * Admin Subcategory Service
 * API endpoints for managing level-2 child subcategories:
 * 1. GET    /admin/subcategories                    - List all subcategories
 * 2. GET    /admin/subcategories/{id}               - Get single subcategory details
 * 3. GET    /admin/subcategories/category/{catId}   - Subcategories under parent category
 * 4. POST   /admin/subcategories?categoryId={catId} - Create subcategory
 * 5. PUT    /admin/subcategories/{id}               - Update subcategory
 * 6. DELETE /admin/subcategories/{id}               - Delete subcategory
 * 7. GET    /admin/categories                       - List parent categories for mapping
 */
export const adminSubcategoryService = {
  /**
   * 1. GET ALL SUBCATEGORIES
   * Endpoint: GET /admin/subcategories
   */
  getSubcategories: (config = {}) => {
    return api.get("/admin/subcategories", config);
  },

  /**
   * 2. GET SUBCATEGORY BY ID
   * Endpoint: GET /admin/subcategories/{id}
   */
  getSubcategoryById: (id, config = {}) => {
    const cleanId = typeof id === "number" ? id : String(id).replace(/^[^\d]+/, "") || id;
    return api.get(`/admin/subcategories/${cleanId}`, config);
  },

  /**
   * 3. GET SUBCATEGORIES BY CATEGORY ID
   * Endpoint: GET /admin/subcategories/category/{categoryId}
   */
  getSubcategoriesByCategory: (categoryId, config = {}) => {
    const cleanId = typeof categoryId === "number" ? categoryId : String(categoryId).replace(/^[^\d]+/, "") || categoryId;
    return api.get(`/admin/subcategories/category/${cleanId}`, config);
  },

  /**
   * 4. CREATE SUBCATEGORY
   * Endpoint: POST /admin/subcategories?categoryId={categoryId}
   * Payload: { name, catalogSection, catalogSubPath, description, status, badgeTag }
   */
  createSubcategory: (categoryId, payload) => {
    const cleanId = typeof categoryId === "number" ? categoryId : String(categoryId).replace(/^[^\d]+/, "") || categoryId;
    return api.post("/admin/subcategories", payload, {
      params: { categoryId: cleanId },
    });
  },

  /**
   * 5. UPDATE SUBCATEGORY
   * Endpoint: PUT /admin/subcategories/{id}
   */
  updateSubcategory: (id, payload) => {
    const cleanId = typeof id === "number" ? id : String(id).replace(/^[^\d]+/, "") || id;
    return api.put(`/admin/subcategories/${cleanId}`, payload);
  },

  /**
   * 6. DELETE SUBCATEGORY
   * Endpoint: DELETE /admin/subcategories/{id}
   */
  deleteSubcategory: (id) => {
    const cleanId = typeof id === "number" ? id : String(id).replace(/^[^\d]+/, "") || id;
    return api.delete(`/admin/subcategories/${cleanId}`);
  },

  /**
   * 7. GET ALL PARENT CATEGORIES
   * Endpoint: GET /admin/categories
   */
  getCategories: (config = {}) => {
    return api.get("/admin/categories", config);
  },
};

export default adminSubcategoryService;
