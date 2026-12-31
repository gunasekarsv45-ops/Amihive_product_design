import api from "../auth/api";

/**
 * Review Service
 * Base URL: VITE_API_BASE_URL (default http://localhost:8585/api)
 *
 * NOTE: services/auth/api.js already unwraps the response and returns
 * `res.data.data`, so every function here resolves with the inner data
 * (for example the reviews array, or { url } for uploads).
 */

/**
 * Reads the image URL from an upload response.
 * Works with unwrapped ({ url }) and raw axios shapes.
 */
function extractUploadUrl(res) {
  const url = res?.url || res?.data?.url || res?.data?.data?.url;
  if (!url) throw new Error("Server returned no image URL");
  return url;
}

/**
 * GET /reviews/products/{productId} (Public)
 * Returns published reviews only, newest first, no paging. Empty list [] when none.
 * Each review has: images (array of URLs) and imageUrl (first photo).
 */
export function getProductReviews(productId, config = {}) {
  return api.get(`/reviews/products/${productId}`, config);
}

/**
 * GET /reviews/products/{productId}/average (Public)
 * Returns average published rating from database, 0.0 when none.
 */
export function getAverageRating(productId, config = {}) {
  return api.get(`/reviews/products/${productId}/average`, config);
}

/**
 * GET /reviews/products/{productId}/count (Public)
 * Returns count of published reviews from database, 0 when none.
 */
export function getReviewCount(productId, config = {}) {
  return api.get(`/reviews/products/${productId}/count`, config);
}

/**
 * GET /reviews/products/{productId}/my-review (Token needed)
 * Returns current user's review, or null if not reviewed.
 */
export function getMyReview(productId, config = {}) {
  return api.get(`/reviews/products/${productId}/my-review`, config);
}

/**
 * POST /reviews/products/{productId} (Token needed)
 * Body: { rating: number (1-5), title: string, comment: string, imageUrl?: string, images?: string[] }
 * Status 201 on success.
 */
export function createReview(productId, { rating, title, comment, imageUrl, images }, config = {}) {
  const payload = { rating, title, comment };
  if (imageUrl) payload.imageUrl = imageUrl;
  if (images && images.length > 0) {
    payload.images = images;
    if (!payload.imageUrl) payload.imageUrl = images[0];
  }
  return api.post(`/reviews/products/${productId}`, payload, config);
}

/**
 * PUT /reviews/{reviewId} (Token needed)
 * Body: { rating: number (1-5), title: string, comment: string, imageUrl?: string, images?: string[] }
 * images omitted -> keeps old photos, images: [] -> removes all photos.
 */
export function updateReview(reviewId, body, config = {}) {
  return api.put(`/reviews/${reviewId}`, body, config);
}

/**
 * Upload one review image (Token needed)
 * POST /reviews/upload-image (multipart/form-data, field name: file)
 * Resolves with the Cloudinary URL string.
 */
export function uploadReviewImage(file, config = {}) {
  const formData = new FormData();
  formData.append("file", file);
  return api
    .post("/reviews/upload-image", formData, config)
    .then(extractUploadUrl);
}

/**
 * Upload one base64 review image (Token needed)
 * POST /reviews/upload-image-base64
 * Resolves with the Cloudinary URL string.
 */
export function uploadBase64ReviewImage(base64Data, config = {}) {
  return api
    .post("/reviews/upload-image-base64", { image: base64Data }, config)
    .then(extractUploadUrl);
}

/**
 * DELETE /reviews/{reviewId} (Token needed)
 * Deletes user's own review. Returns null.
 */
export function deleteReview(reviewId, config = {}) {
  return api.delete(`/reviews/${reviewId}`, config);
}