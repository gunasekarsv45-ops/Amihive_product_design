import api from "../auth/api";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // backend limit: 10MB

// Works whether api.js returns the raw axios response or the unwrapped data
function pickUrl(res) {
  if (typeof res === "string") return res;
  return res?.url || res?.data?.url || res?.data?.data?.url || "";
}

/**
 * Upload one image to Cloudinary through the backend.
 * folder: "products" | "categories" | "banners" | "brands" | "general" (default: "products")
 * Resolves with the permanent Cloudinary image URL (https://res.cloudinary.com/...).
 *
 * NOTE: As per backend guide:
 * Do NOT set Content-Type header manually. The browser must add the multipart boundary itself.
 */
export function uploadImage(file, folder = "products") {
  if (!file) {
    return Promise.reject(new Error("No file selected"));
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return Promise.reject(new Error(`"${file.name}" is larger than 10 MB`));
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);

  return api
    .post("/admin/uploads/image", formData)
    .then((res) => {
      const url = pickUrl(res);
      if (!url) {
        throw new Error("Upload finished but the server returned no image URL");
      }
      return url;
    })
    .catch((err) => {
      console.error("[adminUploadService] upload failed:", err);
      throw new Error(
        err?.response?.data?.message || err?.message || "Image upload failed"
      );
    });
}

/**
 * Upload one image as base64 JSON (Section 3.2 of Backend Image Upload Guide)
 * Method: POST /api/admin/uploads/image-base64
 * Body: { image: "data:image/png;base64,...", folder: "products" }
 */
export function uploadImageBase64(base64Data, folder = "products") {
  if (!base64Data) {
    return Promise.reject(new Error("No image data provided"));
  }

  return api
    .post("/admin/uploads/image-base64", {
      image: base64Data,
      folder,
    })
    .then((res) => {
      const url = pickUrl(res);
      if (!url) {
        throw new Error("Upload finished but the server returned no image URL");
      }
      return url;
    })
    .catch((err) => {
      console.error("[adminUploadService] base64 upload failed:", err);
      throw new Error(
        err?.response?.data?.message || err?.message || "Base64 image upload failed"
      );
    });
}

export default { uploadImage, uploadImageBase64 };
