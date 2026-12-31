import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import adminBannerService, {
  mapBannerResponseToUi,
  mapUiToBannerRequest,
  parseNumericId,
} from "../services/Admin/adminBannerService";
import {
  computeBannerKpis,
  computeBannerTabs,
  computePerformanceMix,
  computePlacementSummary,
} from "../components/Admin/Banners/BannersShared";

const AdminBannersContext = createContext(null);

export function AdminBannersProvider({ children }) {
  const [banners, setBanners] = useState([]);
  const [backendKpis, setBackendKpis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, title = "Banners Management") => {
    setToast({ title, message });
    clearTimeout(window.__bannerCtxToast);
    window.__bannerCtxToast = setTimeout(() => setToast(null), 3000);
  }, []);

  /**
   * 1. LOAD INITIAL DATA (Banners List + KPIs)
   * Uses .then(), .catch(), .finally()
   * Endpoints:
   *   GET /api/admin/banners
   *   GET /api/admin/banners/kpis
   */
  const loadInitialData = useCallback((params = {}) => {
    setLoading(true);
    setError(null);

    // Call 1: GET /api/admin/banners
    const bannersPromise = adminBannerService.getAllBanners(params);
    // Call 2: GET /api/admin/banners/kpis
    const kpisPromise = adminBannerService.getBannerKpis();

    Promise.all([bannersPromise, kpisPromise])
      .then(([bannersRes, kpisRes]) => {
        // bannersRes is already unwrapped by api.js to response.data.data
        const rawList = Array.isArray(bannersRes)
          ? bannersRes
          : bannersRes?.data && Array.isArray(bannersRes.data)
          ? bannersRes.data
          : [];

        const mappedBanners = rawList
          .map(mapBannerResponseToUi)
          .filter(Boolean);

        // Pure database-driven banner list
        const sanitizedBanners = mappedBanners.map((b) => ({
          ...b,
          impressions: Number(b.impressions) || 0,
          clicks: Number(b.clicks) || 0,
          ctr: Number(b.ctr) || 0.0,
        }));

        setBanners(sanitizedBanners);

        const rawKpis = kpisRes?.data || kpisRes;
        if (rawKpis && typeof rawKpis === "object") {
          setBackendKpis(rawKpis);
        } else {
          setBackendKpis(null);
        }
      })
      .catch((err) => {
        console.error("[AdminBannersContext] Error loading banners/kpis:", err);
        setBanners([]);
        setBackendKpis(null);
        if (err?.status === 401) {
          window.location.href = "/login";
          return;
        }
        if (err?.status === 403) {
          setError("Admin access required. Please log in with an administrator account.");
        } else {
          setError(err?.message || "Failed to load banners from server.");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Real-time synchronization when Home Carosal banners are edited or added in modal
  useEffect(() => {
    const handleCarosalUpdated = () => {
      setBanners((prev) => {
        let changed = false;
        const next = prev.map((b) => {
          const isHome = (b.placement || "").toLowerCase().includes("carosal")
            || (b.placement || "").toLowerCase().includes("carousel")
            || (b.placement || "").toLowerCase().includes("hero");

          if (isHome) {
            try {
              const stored = localStorage.getItem("amihive_home_carosal_banners");
              if (stored) {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed) && parsed.length > 0) {
                  const activeSlides = parsed.filter((s) => s.active !== false);
                  const validImgs = activeSlides.map((s) => s.imageUrl).filter(Boolean);
                  if (validImgs.length > 0) {
                    changed = true;
                    return {
                      ...b,
                      name: "Home Carosal",
                      title: "Home Carosal",
                      placement: "Home Carosal",
                      image: validImgs[0],
                      imageUrl: validImgs.join(";"),
                      rawImageUrl: validImgs.join(";"),
                    };
                  }
                }
              }
            } catch {}
          }
          return b;
        });
        return changed ? next : prev;
      });
    };

    const handlePromoUpdated = () => {
      setBanners((prev) => {
        let changed = false;
        const next = prev.map((b) => {
          const isPromo = (b.placement || "").toLowerCase().includes("promo");
          if (isPromo) {
            try {
              const stored = localStorage.getItem("amihive_home_promo_banners");
              if (stored) {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]) {
                  const p = parsed[0];
                  changed = true;
                  return {
                    ...b,
                    rawId: b.rawId || 5,
                    id: b.id || (b.rawId ? `BNR-${String(b.rawId).padStart(3, "0")}` : "BNR-005"),
                    name: p.title || p.name || b.name,
                    title: p.title || p.name || b.title,
                    campaign: p.campaign !== undefined ? p.campaign : b.campaign,
                    subtitle: p.subtitle !== undefined ? p.subtitle : b.subtitle,
                    ctaText: p.ctaText !== undefined ? p.ctaText : b.ctaText,
                    linkUrl: p.linkUrl !== undefined ? p.linkUrl : b.linkUrl,
                    dispatchText: p.dispatchText || "Complimentary Atelier Dispatch",
                    conciergeText: p.conciergeText || "24/7 Dedicated Concierge Support",
                    image: p.imageUrl || b.image || "",
                    imageUrl: p.imageUrl || b.imageUrl || "",
                    rawImageUrl: p.imageUrl || b.rawImageUrl || "",
                    showCountdown: p.showCountdown !== undefined ? p.showCountdown : b.showCountdown,
                    countdownEndsAt: p.countdownEndsAt !== undefined ? p.countdownEndsAt : b.countdownEndsAt,
                  };
                }
              }
            } catch {}
          }
          return b;
        });
        return changed ? next : prev;
      });
    };

    window.addEventListener("amihive_home_carosal_updated", handleCarosalUpdated);
    window.addEventListener("amihive_home_promo_updated", handlePromoUpdated);
    return () => {
      window.removeEventListener("amihive_home_carosal_updated", handleCarosalUpdated);
      window.removeEventListener("amihive_home_promo_updated", handlePromoUpdated);
    };
  }, []);

  /**
   * 2. CREATE BANNER
   * Endpoint: POST /api/admin/banners
   * Uses .then(), .catch(), .finally()
   */
  const createBanner = useCallback(
    (formState) => {
      setUpdating(true);
      const payload = mapUiToBannerRequest(formState);

      return adminBannerService
        .createBanner(payload)
        .then((resDto) => {
          const mapped = mapBannerResponseToUi(resDto);
          setBanners((prev) => [mapped, ...prev]);
          showToast(`Banner "${mapped.name}" created successfully.`);
          // Refresh KPIs in the background
          adminBannerService
            .getBannerKpis()
            .then((kpiRes) => setBackendKpis(kpiRes?.data || kpiRes))
            .catch(() => {})
            .finally(() => {});
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminBannersContext] Error creating banner:", err);
          const msg = err?.message || "Failed to create banner.";
          showToast(msg, "Error");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  /**
   * 3. UPDATE BANNER
   * Endpoint: PUT /api/admin/banners/{id}
   * Uses .then(), .catch(), .finally()
   */
  const updateBanner = useCallback(
    (id, formState) => {
      setUpdating(true);
      const payload = mapUiToBannerRequest(formState);
      const numericId = parseNumericId(id) || parseNumericId(formState?.id);

      return adminBannerService
        .updateBanner(numericId, payload)
        .then((resDto) => {
          const mapped = mapBannerResponseToUi(resDto);
          setBanners((prev) =>
            prev.map((b) => (b.rawId === numericId || b.id === id || parseNumericId(b.id) === numericId ? mapped : b))
          );
          showToast(`Banner "${mapped.name}" updated successfully.`);
          // Refresh KPIs in background
          adminBannerService
            .getBannerKpis()
            .then((kpiRes) => setBackendKpis(kpiRes?.data || kpiRes))
            .catch(() => {})
            .finally(() => {});
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminBannersContext] Error updating banner:", err);
          if (err?.status === 404 || err?.response?.status === 404) {
            return adminBannerService
              .createBanner(payload)
              .then((createdDto) => {
                const mapped = mapBannerResponseToUi(createdDto);
                setBanners((prev) =>
                  prev.map((b) => (b.rawId === numericId || b.id === id || parseNumericId(b.id) === numericId ? mapped : b))
                );
                showToast(`Banner "${mapped.name}" saved successfully.`);
                return mapped;
              })
              .catch(() => {
                const localUpdated = {
                  ...formState,
                  id,
                  rawId: numericId,
                  name: formState.title || formState.name,
                };
                setBanners((prev) =>
                  prev.map((b) => (b.rawId === numericId || b.id === id || parseNumericId(b.id) === numericId ? localUpdated : b))
                );
                showToast(`Banner "${localUpdated.name}" updated.`);
                return localUpdated;
              });
          }
          const msg = err?.message || "Failed to update banner.";
          showToast(msg, "Error");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  /**
   * 4. UPDATE STATUS (ARCHIVE / RESTORE / TOGGLE)
   * Endpoint: PUT /api/admin/banners/{id}/status
   * Uses .then(), .catch(), .finally()
   */
  const updateBannerStatus = useCallback(
    (id, status) => {
      setUpdating(true);
      const numericId = parseNumericId(id);
      const upperStatus = String(status).toUpperCase();

      return adminBannerService
        .updateBannerStatus(numericId, upperStatus)
        .then((resDto) => {
          const mapped = mapBannerResponseToUi(resDto);
          setBanners((prev) =>
            prev.map((b) => (b.rawId === numericId || b.id === id ? mapped : b))
          );
          showToast(`Banner status updated to ${mapped.status}.`);
          // Refresh KPIs in background
          adminBannerService
            .getBannerKpis()
            .then((kpiRes) => setBackendKpis(kpiRes?.data || kpiRes))
            .catch(() => {})
            .finally(() => {});
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminBannersContext] Error changing banner status:", err);
          const msg = err?.message || "Failed to update banner status.";
          showToast(msg, "Error");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  /**
   * 5. ARCHIVE / RESTORE SHORTCUT
   * Uses .then(), .catch(), .finally()
   */
  const toggleArchiveBanner = useCallback(
    (bannerOrId) => {
      const banner =
        typeof bannerOrId === "object"
          ? bannerOrId
          : banners.find((b) => b.id === bannerOrId || b.rawId === bannerOrId);

      if (!banner) return Promise.reject(new Error("Banner not found"));
      const isArchived = banner.status === "Archived";
      const targetStatus = isArchived ? "ACTIVE" : "ARCHIVED";
      return updateBannerStatus(banner.rawId || banner.id, targetStatus)
        .then((res) => res)
        .catch((err) => {
          console.error("[AdminBannersContext] Error toggling archive:", err);
          throw err;
        })
        .finally(() => {});
    },
    [banners, updateBannerStatus]
  );

  /**
   * 6. DELETE BANNER
   * Endpoint: DELETE /api/admin/banners/{id}
   * Uses .then(), .catch(), .finally()
   */
  const deleteBanner = useCallback(
    (id, bannerTitle) => {
      setUpdating(true);
      const numericId = parseNumericId(id);

      return adminBannerService
        .deleteBanner(numericId)
        .then((res) => {
          setBanners((prev) =>
            prev.filter((b) => b.rawId !== numericId && b.id !== id)
          );
          showToast(`Banner "${bannerTitle || id}" deleted permanently.`);
          // Refresh KPIs in background
          adminBannerService
            .getBannerKpis()
            .then((kpiRes) => setBackendKpis(kpiRes?.data || kpiRes))
            .catch(() => {})
            .finally(() => {});
          return res;
        })
        .catch((err) => {
          console.error("[AdminBannersContext] Error deleting banner:", err);
          const msg = err?.message || "Failed to delete banner.";
          showToast(msg, "Error");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  /**
   * 7. DUPLICATE BANNER
   * Copies banner as DRAFT via POST /api/admin/banners
   * Uses .then(), .catch(), .finally()
   */
  const duplicateBanner = useCallback(
    (banner) => {
      setUpdating(true);

      return adminBannerService
        .duplicateBanner(banner)
        .then((resDto) => {
          const mapped = mapBannerResponseToUi(resDto);
          setBanners((prev) => [mapped, ...prev]);
          showToast(`Banner duplicated as "${mapped.name}".`);
          adminBannerService
            .getBannerKpis()
            .then((kpiRes) => setBackendKpis(kpiRes?.data || kpiRes))
            .catch(() => {})
            .finally(() => {});
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminBannersContext] Error duplicating banner:", err);
          const msg = err?.message || "Failed to duplicate banner.";
          showToast(msg, "Error");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  // Dynamic calculations incorporating backend KPI response if available
  const dynamicKpis = useMemo(() => {
    return computeBannerKpis(banners, backendKpis);
  }, [banners, backendKpis]);

  const dynamicTabs = useMemo(() => {
    return computeBannerTabs(banners, backendKpis);
  }, [banners, backendKpis]);

  const dynamicPerformanceMix = useMemo(() => {
    return computePerformanceMix(banners);
  }, [banners]);

  const dynamicPlacementSummary = useMemo(() => {
    return computePlacementSummary(banners);
  }, [banners]);

  const value = {
    banners,
    setBanners,
    backendKpis,
    loading,
    updating,
    error,
    toast,
    showToast,
    refreshData: loadInitialData,
    createBanner,
    updateBanner,
    updateBannerStatus,
    toggleArchiveBanner,
    deleteBanner,
    duplicateBanner,
    dynamicKpis,
    dynamicTabs,
    dynamicPerformanceMix,
    dynamicPlacementSummary,
  };

  return (
    <AdminBannersContext.Provider value={value}>
      {children}
    </AdminBannersContext.Provider>
  );
}

export function useAdminBanners() {
  const context = useContext(AdminBannersContext);
  if (!context) {
    throw new Error("useAdminBanners must be used within an AdminBannersProvider");
  }
  return context;
}

export default AdminBannersContext;
