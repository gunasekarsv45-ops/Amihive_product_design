import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import adminCouponService, {
  mapCoupon,
  toCouponRequest,
} from "../services/Admin/adminCouponService";
import {
  computeCouponKpis,
  computeCouponTabs,
  computeCouponDistribution,
  computeTopPerformingCoupons,
  computeRecentCouponActivities,
} from "../components/Admin/Coupons/CouponsShared";

const AdminCouponsContext = createContext(null);

export function AdminCouponsProvider({ children }) {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState("");

  const showToast = useCallback((message) => {
    setToast(message);
    clearTimeout(window.__couponCtxToast);
    window.__couponCtxToast = setTimeout(() => setToast(""), 3000);
  }, []);

  /**
   * 1. LOAD INITIAL DATA ON PAGE LOAD
   * Endpoint: GET /admin/offers
   * Uses .then(), .catch(), .finally()
   */
  const loadInitialData = useCallback(() => {
    setLoading(true);
    setError(null);

    adminCouponService
      .getCoupons()
      .then((res) => {
        const rawList = Array.isArray(res)
          ? res
          : res?.data && Array.isArray(res.data)
          ? res.data
          : [];

        // Filter: Keep only rows with non-empty couponCode (exclude product-only offers)
        const validOffers = rawList.filter(
          (item) => item?.couponCode && String(item.couponCode).trim() !== ""
        );

        // Sort by id descending (newest created first)
        validOffers.sort((a, b) => (b.id || 0) - (a.id || 0));

        const mappedList = validOffers.map(mapCoupon).filter(Boolean);
        setCoupons(mappedList);
      })
      .catch((err) => {
        console.error("[AdminCouponsContext] Error loading coupons:", err);
        if (err?.status === 401) {
          window.location.href = "/login";
          return;
        }
        if (
          err?.status === 403 ||
          (err?.message && String(err.message).includes("Admin access required"))
        ) {
          setError(
            "Admin access required. Please log in with administrative privileges."
          );
        } else {
          setError(err?.message || "Failed to load coupons from server.");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  /**
   * 2. CREATE COUPON
   * Endpoint: POST /admin/offers
   * Uses .then(), .catch(), .finally()
   */
  const createCoupon = useCallback(
    (formState) => {
      setUpdating(true);
      const requestBody = toCouponRequest(formState);

      return adminCouponService
        .createCoupon(requestBody)
        .then((responseDto) => {
          const mapped = mapCoupon(responseDto);
          setCoupons((prev) => [mapped, ...prev]);
          showToast(`Coupon ${mapped.code} created successfully.`);
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminCouponsContext] Error creating coupon:", err);
          const msg = err?.message || "Failed to create coupon.";
          showToast(msg);
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  /**
   * 3. UPDATE COUPON (Full replace PUT)
   * Endpoint: PUT /admin/offers/{id}
   * Uses .then(), .catch(), .finally()
   */
  const updateCoupon = useCallback(
    (id, formState, originalRow) => {
      setUpdating(true);
      const requestBody = toCouponRequest(formState, originalRow);

      return adminCouponService
        .updateCoupon(id, requestBody)
        .then((responseDto) => {
          const mapped = mapCoupon(responseDto);
          setCoupons((prev) =>
            prev.map((c) => (c.id === id ? mapped : c))
          );
          showToast(`Coupon ${mapped.code} updated successfully.`);
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminCouponsContext] Error updating coupon:", err);
          const msg = err?.message || "Failed to update coupon.";
          showToast(msg);
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  /**
   * 4. PAUSE / RESUME COUPON
   * Endpoint: PUT /admin/offers/{id}/status?paused={true|false}
   * Uses .then(), .catch(), .finally()
   */
  const setPaused = useCallback(
    (id, shouldPause) => {
      setUpdating(true);

      return adminCouponService
        .setPaused(id, shouldPause)
        .then((responseDto) => {
          const mapped = mapCoupon(responseDto);
          setCoupons((prev) =>
            prev.map((c) => (c.id === id ? mapped : c))
          );
          showToast(
            shouldPause
              ? `Coupon ${mapped.code} paused.`
              : `Coupon ${mapped.code} resumed.`
          );
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminCouponsContext] Error toggling pause status:", err);
          const msg = err?.message || "Failed to update coupon status.";
          showToast(msg);
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  /**
   * 5. DELETE COUPON
   * Endpoint: DELETE /admin/offers/{id}
   * Uses .then(), .catch(), .finally()
   */
  const deleteCoupon = useCallback(
    (id, code) => {
      setUpdating(true);

      return adminCouponService
        .deleteCoupon(id)
        .then((res) => {
          setCoupons((prev) => prev.filter((c) => c.id !== id));
          showToast(res?.message || `Coupon ${code || ""} deleted successfully.`);
          return res;
        })
        .catch((err) => {
          console.error("[AdminCouponsContext] Error deleting coupon:", err);
          const msg = err?.message || "Failed to delete coupon.";
          showToast(msg);
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [showToast]
  );

  // Dynamic calculations from current loaded coupons
  const dynamicKpis = useMemo(() => computeCouponKpis(coupons), [coupons]);
  const dynamicTabs = useMemo(() => computeCouponTabs(coupons), [coupons]);
  const dynamicDistribution = useMemo(
    () => computeCouponDistribution(coupons),
    [coupons]
  );
  const dynamicTopPerforming = useMemo(
    () => computeTopPerformingCoupons(coupons, 10),
    [coupons]
  );
  const dynamicActivities = useMemo(
    () => computeRecentCouponActivities(coupons),
    [coupons]
  );

  const value = {
    coupons,
    setCoupons,
    loading,
    updating,
    error,
    toast,
    showToast,
    refreshData: loadInitialData,
    createCoupon,
    updateCoupon,
    setPaused,
    deleteCoupon,
    dynamicKpis,
    dynamicTabs,
    dynamicDistribution,
    dynamicTopPerforming,
    dynamicActivities,
  };

  return (
    <AdminCouponsContext.Provider value={value}>
      {children}
    </AdminCouponsContext.Provider>
  );
}

export function useAdminCoupons() {
  const context = useContext(AdminCouponsContext);
  if (!context) {
    throw new Error(
      "useAdminCoupons must be used within an AdminCouponsProvider"
    );
  }
  return context;
}

export default AdminCouponsContext;
