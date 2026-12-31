import api, { imgUrl, ORIGIN } from "../auth/api";

/**
 * Admin Banner Service
 * Built on services/api.js matching BannerController.java (/api/admin/banners)
 * Base URL: http://localhost:8080/api (or VITE_API_BASE_URL)
 * Controller path: /api/admin/banners
 * Header: Authorization: Bearer ADMIN_TOKEN
 */

/**
 * 1. Get all banners (with optional filtering by status, placement, device, or keyword)
 * Endpoint: GET /api/admin/banners
 * Query params: status, placement, device, keyword
 * Returns: Promise<BannerResponse[]>
 * Uses .then(), .catch(), .finally()
 */
export function getAllBanners(params = {}, config = {}) {
  const query = new URLSearchParams();
  if (params.status && params.status !== "All Statuses" && params.status !== "All") {
    query.set("status", params.status.toUpperCase());
  }
  if (params.placement && params.placement !== "All Placements" && params.placement !== "All") {
    query.set("placement", params.placement);
  }
  if (params.device && params.device !== "All Devices" && params.device !== "All") {
    query.set("device", params.device);
  }
  if (params.keyword && params.keyword.trim()) {
    query.set("keyword", params.keyword.trim());
  }

  const qs = query.toString();
  const url = qs ? `/admin/banners?${qs}` : "/admin/banners";
  return api
    .get(url, config)
    .then((response) => {
      return response?.data !== undefined && Array.isArray(response.data)
        ? response.data
        : response;
    })
    .catch((error) => {
      console.error("[adminBannerService] GET /admin/banners failed:", error);
      throw error;
    })
    .finally(() => {
      // Completed GET /admin/banners
    });
}

/**
 * Extract numeric ID from either number (7) or formatted string ('BNR-007')
 */
export function parseNumericId(id) {
  if (typeof id === "number" && !isNaN(id)) return id;
  if (!id) return null;
  const str = String(id).trim();
  const matched = str.match(/\d+/);
  return matched ? Number(matched[0]) : Number(str) || null;
}

/**
 * 2. Get single banner by ID
 * Endpoint: GET /api/admin/banners/{id}
 * Returns: Promise<BannerResponse>
 * Uses .then(), .catch(), .finally()
 */
export function getBannerById(id, config = {}) {
  const numericId = parseNumericId(id);
  return api
    .get(`/admin/banners/${numericId}`, config)
    .then((response) => {
      return response?.data !== undefined ? response.data : response;
    })
    .catch((error) => {
      console.error(`[adminBannerService] GET /admin/banners/${numericId} failed:`, error);
      throw error;
    })
    .finally(() => {
      // Completed GET /admin/banners/{id}
    });
}

/**
 * 3. Create a new promotional banner
 * Endpoint: POST /api/admin/banners
 * Body: BannerRequest
 * Returns: Promise<BannerResponse>
 * Uses .then(), .catch(), .finally()
 */
export function createBanner(payload, config = {}) {
  return api
    .post("/admin/banners", payload, config)
    .then((response) => {
      return response?.data !== undefined ? response.data : response;
    })
    .catch((error) => {
      console.error("[adminBannerService] POST /admin/banners failed:", error);
      throw error;
    })
    .finally(() => {
      // Completed create banner API call
    });
}

/**
 * 4. Update an existing banner (PUT - replaces dates, partial for text/options)
 * Endpoint: PUT /api/admin/banners/{id}
 * Body: BannerRequest
 * Returns: Promise<BannerResponse>
 * Uses .then(), .catch(), .finally()
 */
export function updateBanner(id, payload, config = {}) {
  const numericId = parseNumericId(id);
  return api
    .put(`/admin/banners/${numericId}`, payload, config)
    .then((response) => {
      return response?.data !== undefined ? response.data : response;
    })
    .catch((error) => {
      console.error(`[adminBannerService] PUT /admin/banners/${numericId} failed:`, error);
      throw error;
    })
    .finally(() => {
      // Completed update banner API call
    });
}

/**
 * 5. Update only the status of a banner (quick toggle)
 * Endpoint: PUT /api/admin/banners/{id}/status
 * Body: { status: string } ('ACTIVE' | 'SCHEDULED' | 'DRAFT' | 'ARCHIVED')
 * Returns: Promise<BannerResponse>
 * Uses .then(), .catch(), .finally()
 */
export function updateBannerStatus(id, status, config = {}) {
  const numericId = parseNumericId(id);
  const formattedStatus = String(status).toUpperCase();
  return api
    .put(`/admin/banners/${numericId}/status`, { status: formattedStatus }, config)
    .then((response) => {
      return response?.data !== undefined ? response.data : response;
    })
    .catch((error) => {
      console.error(`[adminBannerService] PUT /admin/banners/${numericId}/status failed:`, error);
      throw error;
    })
    .finally(() => {
      // Completed update banner status API call
    });
}

/**
 * 6. Delete a banner by ID
 * Endpoint: DELETE /api/admin/banners/{id}
 * Returns: Promise<void>
 * Uses .then(), .catch(), .finally()
 */
export function deleteBanner(id, config = {}) {
  const numericId = parseNumericId(id);
  return api
    .delete(`/admin/banners/${numericId}`, config)
    .then((response) => {
      return response?.data !== undefined ? response.data : response;
    })
    .catch((error) => {
      console.error(`[adminBannerService] DELETE /admin/banners/${numericId} failed:`, error);
      throw error;
    })
    .finally(() => {
      // Completed delete banner API call
    });
}

/**
 * 7. Duplicate a banner
 * Copies the banner payload with status DRAFT and creates via POST /api/admin/banners
 * Uses .then(), .catch(), .finally()
 */
export function duplicateBanner(banner, config = {}) {
  const payload = mapUiToBannerRequest({
    ...banner,
    name: `${banner.name || banner.title || "Banner"} (Copy)`,
    title: `${banner.title || banner.name || "Banner"} (Copy)`,
    status: "ACTIVE",
  });
  return createBanner(payload, config)
    .then((response) => {
      return response?.data !== undefined ? response.data : response;
    })
    .catch((error) => {
      console.error("[adminBannerService] duplicateBanner failed:", error);
      throw error;
    })
    .finally(() => {
      // Completed duplicate banner API call
    });
}

/**
 * 8. Get KPI summary
 * Endpoint: GET /api/admin/banners/kpis
 * Returns: Promise<BannerKpiResponse> {
 *   totalBanners: number,
 *   activeBanners: number,
 *   scheduledBanners: number,
 *   draftBanners: number,
 *   archivedBanners: number
 * }
 * Uses .then(), .catch(), .finally()
 */
export function getBannerKpis(config = {}) {
  return api
    .get("/admin/banners/kpis", config)
    .then((response) => {
      return response?.data !== undefined ? response.data : response;
    })
    .catch((error) => {
      console.error("[adminBannerService] GET /admin/banners/kpis failed:", error);
      throw error;
    })
    .finally(() => {
      // Completed GET /admin/banners/kpis
    });
}

/**
 * 9. Search banners by keyword
 * Endpoint: GET /api/admin/banners?keyword={keyword}
 * Uses .then(), .catch(), .finally()
 */
export function searchBanners(keyword, config = {}) {
  if (!keyword || !keyword.trim()) {
    return getAllBanners({}, config);
  }
  return api
    .get(`/admin/banners?keyword=${encodeURIComponent(keyword.trim())}`, config)
    .then((response) => {
      return response?.data !== undefined && Array.isArray(response.data)
        ? response.data
        : response;
    })
    .catch((error) => {
      console.error(`[adminBannerService] GET /admin/banners?keyword=${keyword} failed:`, error);
      throw error;
    })
    .finally(() => {
      // Completed search banners API call
    });
}

// =========================================================
// DATE & FORMAT HELPERS
// =========================================================

/**
 * Convert user date text / Date instance to API LocalDate format YYYY-MM-DD
 */
export function toApiDate(text) {
  if (!text) return null;
  if (typeof text === "string" && /^\d{4}-\d{2}-\d{2}$/.test(text.trim())) {
    return text.trim();
  }
  const d = new Date(text);
  if (isNaN(d.getTime())) return null;
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/**
 * Convert YYYY-MM-DD to readable format "May 1, 2026"
 */
export function formatBannerDate(isoDate) {
  if (!isoDate) return "-";
  const d = new Date(isoDate);
  if (isNaN(d.getTime())) return String(isoDate);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Helper to derive placement icon key
 */
export function derivePlacementIcon(placement) {
  const p = String(placement || "").toLowerCase();
  if (p.includes("sign") || p.includes("auth") || p.includes("password") || p.includes("login")) return "shield";
  if (p.includes("mobile")) return "mobile";
  if (p.includes("search")) return "search";
  if (p.includes("promo") || p.includes("strip")) return "layout";
  if (p.includes("category")) return "image";
  if (p.includes("carousel") || p.includes("carosal")) return "repeat";
  if (p.includes("pillar") || p.includes("authenticity")) return "shield";
  if (p.includes("trust") || p.includes("delivery") || p.includes("returns") || p.includes("guild")) return "award";
  return "monitor";
}

// =========================================================
// DATA MAPPERS (Backend BannerResponse <-> Frontend UI Banner)
// =========================================================

/**
 * Transforms backend BannerResponse DTO to Frontend UI Banner model
 */
export function mapBannerResponseToUi(dto) {
  if (!dto) return null;

  const rawStatus = String(dto.status || "ACTIVE").toUpperCase();
  let status = "Active";
  if (rawStatus === "ACTIVE") status = "Active";
  else if (rawStatus === "SCHEDULED") status = "Scheduled";
  else if (rawStatus === "ARCHIVED") status = "Archived";

  const startStr = formatBannerDate(dto.startDate);
  const endStr = formatBannerDate(dto.endDate);
  const schedule =
    dto.startDate && dto.endDate
      ? `${startStr} – ${endStr}`
      : dto.startDate
      ? `From ${startStr}`
      : dto.endDate
      ? `Until ${endStr}`
      : "No Limit (Always Active)";

  return {
    id: `BNR-${String(dto.id).padStart(3, "0")}`,
    rawId: dto.id,
    name: dto.title || `Banner ${dto.id}`,
    title: dto.title || `Banner ${dto.id}`,
    subtitle: dto.subtitle || "",
    campaign: dto.campaign || "",
    ctaText: dto.ctaText || "",
    linkUrl: dto.linkUrl || "",
    image: dto.imageUrl || "",
    imageUrl: dto.imageUrl ? imgUrl(dto.imageUrl) : "",
    rawImageUrl: dto.imageUrl || "",
    placement: dto.placement || "Home Carosal",
    placementIcon: derivePlacementIcon(dto.placement),
    device: dto.device || "All",
    status,
    startDate: dto.startDate || "",
    endDate: dto.endDate || "",
    schedule,
    sortOrder: typeof dto.sortOrder === "number" ? dto.sortOrder : 0,
    showCountdown: Boolean(dto.showCountdown),
    countdownEndsAt: dto.countdownEndsAt || "",
    impressions: 0,
    clicks: 0,
    ctr: 0.0,
  };
}

export function stripApiOrigin(url) {
  if (!url || typeof url !== "string") return "";
  let res = url;
  if (ORIGIN) {
    const esc = ORIGIN.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
    res = res.replace(new RegExp(`^${esc}\\/?`), "/");
  }
  return res
    .replace(/^https?:\/\/[^/]+\.onrender\.com\/?/, "/")
    .replace(/^https?:\/\/localhost:\d+\/?/, "/")
    .replace(/^https?:\/\/127\.0\.0\.1:\d+\/?/, "/");
}

/**
 * Transforms Frontend UI Banner model to backend BannerRequest DTO
 * Compliant with Admin Banners API Guide v2:
 * - startDate / endDate: full replacement on every PUT (null = no limit)
 * - Infinite Logo Carousel: title defaults to "Brand Partner Logos Marquee",
 *   campaign, subtitle, ctaText, and linkUrl forced to null
 * - showCountdown: false clears countdownEndsAt (set to null)
 * - Text fields: send empty string "" to clear, NOT null (PUT ignores null)
 * - Image paths: strips API origin to keep clean relative paths (/images/banners/...)
 */
export function mapUiToBannerRequest(form) {
  if (!form) return {};

  const rawStatus = String(form.status || "Active").toUpperCase();
  let status = "ACTIVE";
  if (rawStatus.includes("DRAFT")) status = "DRAFT";
  else if (rawStatus.includes("SCHED")) status = "SCHEDULED";
  else if (rawStatus.includes("ARCH")) status = "ARCHIVED";

  const isLogoCarousel = form.placement === "Infinite Logo Carousel";

  // Raw image URL string: keep relative paths as-is without domain prefix
  const rawImage =
    form.rawImageUrl || form.imageUrl || form.image || form.customPreview || "";
  const cleanedImage = rawImage
    .split(";")
    .map((s) => stripApiOrigin(s.trim()))
    .filter(Boolean)
    .join(";");

  const req = {
    title: isLogoCarousel
      ? (form.title || form.name || "Brand Partner Logos Marquee").trim()
      : (form.title || form.name || "").trim(),
    // Send string values rather than null so the backend updates text fields properly
    subtitle: isLogoCarousel ? null : (form.subtitle !== undefined && form.subtitle !== null ? String(form.subtitle).trim() : ""),
    campaign: isLogoCarousel ? null : (form.campaign !== undefined && form.campaign !== null ? String(form.campaign).trim() : ""),
    ctaText: isLogoCarousel ? null : (form.ctaText !== undefined && form.ctaText !== null ? String(form.ctaText).trim() : ""),
    linkUrl: isLogoCarousel ? null : (form.linkUrl !== undefined && form.linkUrl !== null ? String(form.linkUrl).trim() : ""),
    imageUrl: cleanedImage,
    placement: form.placement || "Home Carosal",
    device: form.device || "All",
    status,
    // Always send both dates (null = no limit), required for v2 full replacement
    startDate: toApiDate(form.startDate || form.scheduleStart),
    endDate: toApiDate(form.endDate || form.scheduleEnd),
    sortOrder: Number(form.sortOrder) || 0,
    showCountdown: Boolean(form.showCountdown),
    countdownEndsAt: Boolean(form.showCountdown) && form.countdownEndsAt ? form.countdownEndsAt : null,
  };

  return req;
}

export function getBudgetTiers(config = {}) {
  return api
    .get("/admin/budget-tiers", config)
    .then((response) => {
      const d = response?.data;
      if (d && Array.isArray(d.data)) return d.data;
      if (Array.isArray(d)) return d;
      return [];
    })
    .catch((error) => {
      console.error("[adminBannerService] GET /admin/budget-tiers failed:", error);
      throw error;
    });
}

export function saveBudgetTiers(tiers, config = {}) {
  return api
    .put("/admin/budget-tiers", tiers, config)
    .then((response) => {
      const d = response?.data;
      if (d && Array.isArray(d.data)) return d.data;
      if (Array.isArray(d)) return d;
      return [];
    })
    .catch((error) => {
      console.error("[adminBannerService] PUT /admin/budget-tiers failed:", error);
      throw error;
    });
}

export const adminBannerService = {
  getAllBanners,
  getBannerById,
  createBanner,
  updateBanner,
  updateBannerStatus,
  deleteBanner,
  duplicateBanner,
  getBannerKpis,
  searchBanners,
  parseNumericId,
  toApiDate,
  formatBannerDate,
  derivePlacementIcon,
  mapBannerResponseToUi,
  mapUiToBannerRequest,
  getBudgetTiers,
  saveBudgetTiers,
};

export default adminBannerService;
