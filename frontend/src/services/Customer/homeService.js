import apiClient from "../auth/apiClient";
import { cartService } from "./cartService";
import { wishlistService } from "./wishlistService";

export const homeService = {
  // 1. Hero banners
  getBanners: ({ placement = "Home Carosal", device = "Desktop", signal } = {}) => {
    return apiClient
      .get("/home/banners", {
        params: { placement, device },
        signal,
      })
      .then((response) => response.data?.data || []);
  },

  // 2. Brands carousel (products + brands table)
  getBrands: ({ signal } = {}) => {
    return apiClient
      .get("/home/brands", { signal })
      .then((response) => response.data?.data || []);
  },

  // 2b. Brand LOGO carousel: admin-managed banner, max 7 logos, images only
  getBrandLogos: ({ device, signal } = {}) => {
    return apiClient
      .get("/home/brand-logos", {
        params: device ? { device } : {},
        signal,
      })
      .then((response) => response.data?.data || []);
  },

  // 3. Shop by category
  getCategories: ({ signal } = {}) => {
    return apiClient
      .get("/home/categories", { signal })
      .then((response) => response.data?.data || []);
  },

  // 3b. Public active shop by category (ordered by sortOrder)
  getShopByCategory: ({ signal } = {}) => {
    return apiClient
      .get("/home/shop-by-category", { signal })
      .then((response) => response.data?.data || response.data || []);
  },

  // 4. Subcategories (menu)
  getSubcategories: ({ categoryId, signal } = {}) => {
    const params = categoryId ? { categoryId } : {};
    return apiClient
      .get("/home/subcategories", { params, signal })
      .then((response) => response.data?.data || []);
  },

  // 5. Subcategory products
  getSubcategoryProducts: (id, { limit = 24, signal } = {}) => {
    return apiClient
      .get(`/home/subcategories/${id}/products`, {
        params: { limit },
        signal,
      })
      .then((response) => response.data?.data || []);
  },

  // 6. Flash deals
  getFlashDeals: ({ limit = 5, signal } = {}) => {
    return apiClient
      .get("/home/flash-deals", {
        params: { limit },
        signal,
      })
      .then((response) => response.data?.data || []);
  },

  // 7. Bestsellers
  getBestsellers: ({ category, limit = 8, signal } = {}) => {
    const params = { limit };
    if (category && category !== "all" && category !== "All Items") {
      params.category = category;
    }
    return apiClient
      .get("/home/bestsellers", {
        params,
        signal,
      })
      .then((response) => response.data?.data || []);
  },

  // 8. New arrivals
  getNewArrivals: ({ limit = 5, signal } = {}) => {
    return apiClient
      .get("/home/new-arrivals", {
        params: { limit },
        signal,
      })
      .then((response) => response.data?.data || []);
  },

  // 9. Recommended
  getRecommended: ({ limit = 5, signal } = {}) => {
    return apiClient
      .get("/home/recommended", {
        params: { limit },
        signal,
      })
      .then((response) => response.data?.data || []);
  },

  // 10. Recently viewed
  getProductsByIds: (ids = [], { signal } = {}) => {
    if (!ids || ids.length === 0) return Promise.resolve([]);
    return apiClient
      .post("/home/products/by-ids", { ids }, { signal })
      .then((response) => response.data?.data || []);
  },

  // 11. Shop by budget
  getBudgetTiers: ({ signal } = {}) => {
    return apiClient
      .get("/home/budget-tiers", { signal })
      .then((response) => response.data?.data || []);
  },

  // 12. Reviews carousel
  getReviews: ({ limit = 8, signal } = {}) => {
    return apiClient
      .get("/home/reviews", {
        params: { limit },
        signal,
      })
      .then((response) => response.data?.data || []);
  },

  // 13. Header and footer store info
  getStoreInfo: ({ signal } = {}) => {
    return apiClient
      .get("/home/store-info", { signal })
      .then((response) => response.data?.data || {});
  },

  // 14. Offers (No wrapper: read response.data directly)
  getOffers: ({ signal } = {}) => {
    return apiClient.get("/offers", { signal }).then((response) => {
      if (Array.isArray(response.data)) return response.data;
      if (Array.isArray(response.data?.data)) return response.data.data;
      return response.data || [];
    });
  },

  // 15. Offers of a product
  getOffersOfProduct: (productId, { signal } = {}) => {
    return apiClient.get(`/offers/product/${productId}`, { signal }).then((response) => {
      if (Array.isArray(response.data)) return response.data;
      if (Array.isArray(response.data?.data)) return response.data.data;
      return response.data || [];
    });
  },

  // 16. One offer
  getOneOffer: (id, { signal } = {}) => {
    return apiClient
      .get(`/offers/${id}`, { signal })
      .then((response) => response.data?.data || response.data || null);
  },

  // Auxiliary: Add to Bag (Note 9)
  addToCart: ({ productId, quantity = 1, signal, ...productDetails } = {}) => {
    return cartService.addToCart(productId, quantity, null, { signal }, productDetails);
  },

  // Auxiliary: Wishlist IDs for hearts on cards (Note 9)
  getWishlistIds: ({ signal } = {}) => {
    return wishlistService.getWishlistIds({ signal });
  },

  // Auxiliary: Add to Wishlist
  addToWishlist: (productId, { signal, ...productDetails } = {}) => {
    return wishlistService.addToWishlist(productId, { signal }, productDetails);
  },

  // Auxiliary: Remove from Wishlist
  removeFromWishlist: (productId, { signal } = {}) => {
    return wishlistService.removeFromWishlist(productId, { signal });
  },

  // Auxiliary: Wishlist count for header badge (Note 9 & 10)
  getWishlistCount: ({ signal } = {}) => {
    return wishlistService.getWishlistCount({ signal });
  },
};

export default homeService;