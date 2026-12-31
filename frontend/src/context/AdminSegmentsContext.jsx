import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import adminSegmentService, {
  mapSegmentResponse,
  formatSegmentDate,
  formatSegmentTime,
} from "../services/Admin/adminSegmentService";

const AdminSegmentsContext = createContext(null);

export function AdminSegmentsProvider({ children }) {
  const [segments, setSegments] = useState([]);
  const [kpis, setKpis] = useState({
    totalSegments: 0,
    activeSegments: 0,
    totalCustomers: 0,
    avgSegmentSize: 0,
    campaignsSent: 0,
  });
  const [activities, setActivities] = useState([]);
  const [topPerforming, setTopPerforming] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState("");

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(window.__segmentCtxToast);
    window.__segmentCtxToast = setTimeout(() => setToast(""), 3000);
  }, []);

  /**
   * 1. LOAD INITIAL DATA ON PAGE LOAD
   * Runs Promise.all([ getAllSegments(), getSegmentKpis(), getActivities() ])
   * Using .then(), .catch(), .finally()
   */
  const loadInitialData = useCallback(() => {
    setLoading(true);
    setError(null);

    Promise.all([
      adminSegmentService.getAllSegments(),
      adminSegmentService.getSegmentKpis(),
      adminSegmentService.getActivities(),
      adminSegmentService.getTopPerformingSegments(),
    ])
      .then(([segmentsRes, kpisRes, activitiesRes, topPerfRes]) => {
        // 1. Map segments list
        const rawList = Array.isArray(segmentsRes)
          ? segmentsRes
          : segmentsRes?.data && Array.isArray(segmentsRes.data)
          ? segmentsRes.data
          : [];
        const mappedList = rawList.map(mapSegmentResponse).filter(Boolean);
        setSegments(mappedList);

        // 2. Set KPIs
        if (kpisRes) {
          setKpis({
            totalSegments: kpisRes.totalSegments ?? mappedList.length,
            activeSegments: kpisRes.activeSegments ?? mappedList.filter((s) => s.status === "Active").length,
            totalCustomers: kpisRes.totalCustomers ?? 0,
            avgSegmentSize: kpisRes.avgSegmentSize ? Math.round(kpisRes.avgSegmentSize) : 0,
            campaignsSent: kpisRes.campaignsSent ?? 0,
          });
        } else {
          // Client fallback
          const total = mappedList.length;
          const active = mappedList.filter((s) => s.status === "Active").length;
          const totalCust = mappedList.reduce((acc, s) => acc + (s.customers || 0), 0);
          setKpis({
            totalSegments: total,
            activeSegments: active,
            totalCustomers: totalCust,
            avgSegmentSize: total > 0 ? Math.round(totalCust / total) : 0,
            campaignsSent: 0,
          });
        }

        // 3. Set Activities
        if (Array.isArray(activitiesRes)) {
          setActivities(activitiesRes);
        }

        // 4. Set Top Performing
        if (Array.isArray(topPerfRes)) {
          setTopPerforming(topPerfRes);
        }
      })
      .catch((err) => {
        console.error("[AdminSegmentsContext] Error loading initial data:", err);
        if (err?.status === 401) {
          window.location.href = "/login";
          return;
        }
        if (err?.status === 403) {
          setError("Admin access required. Please log in with administrative privileges.");
        } else {
          setError(err?.message || "Failed to load segment records from server.");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Mount effect
  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  /**
   * Helper: Reload auxiliary data after mutation
   * Uses .then(), .catch()
   */
  const reloadAll = useCallback(() => {
    return Promise.all([
      adminSegmentService.getAllSegments(),
      adminSegmentService.getSegmentKpis(),
      adminSegmentService.getActivities(),
      adminSegmentService.getTopPerformingSegments(),
    ])
      .then(([segmentsRes, kpisRes, activitiesRes, topPerfRes]) => {
        const rawList = Array.isArray(segmentsRes)
          ? segmentsRes
          : segmentsRes?.data && Array.isArray(segmentsRes.data)
          ? segmentsRes.data
          : [];
        const mappedList = rawList.map(mapSegmentResponse).filter(Boolean);
        setSegments(mappedList);

        if (kpisRes) {
          setKpis({
            totalSegments: kpisRes.totalSegments ?? mappedList.length,
            activeSegments: kpisRes.activeSegments ?? mappedList.filter((s) => s.status === "Active").length,
            totalCustomers: kpisRes.totalCustomers ?? 0,
            avgSegmentSize: kpisRes.avgSegmentSize ? Math.round(kpisRes.avgSegmentSize) : 0,
            campaignsSent: kpisRes.campaignsSent ?? 0,
          });
        }

        if (Array.isArray(activitiesRes)) {
          setActivities(activitiesRes);
        }

        if (Array.isArray(topPerfRes)) {
          setTopPerforming(topPerfRes);
        }
      })
      .catch((err) => {
        console.warn("[AdminSegmentsContext] Failed to reload auxiliary data:", err?.message);
      });
  }, []);

  /**
   * 2. CREATE CUSTOM SEGMENT
   * Endpoint: POST /api/admin/segments
   * Uses .then(), .catch(), .finally()
   */
  const createSegment = useCallback(
    (payload) => {
      setUpdating(true);
      return adminCustomerSegmentCreate(payload)
        .then((createdDto) => {
          showToast("Segment created successfully.");
          return reloadAll().then(() => createdDto);
        })
        .catch((err) => {
          console.error("[AdminSegmentsContext] Error creating segment:", err);
          showToast(err?.message || "Failed to create segment.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [reloadAll, showToast]
  );

  const adminCustomerSegmentCreate = (payload) => {
    const formattedPayload = {
      name: payload.name?.trim(),
      description: payload.description?.trim() || "",
      criteria: payload.criteria?.trim() || payload.condition?.trim() || "",
      status: String(payload.status || "ACTIVE").toUpperCase(),
      estimatedCustomers: Number(payload.estimatedCustomers ?? payload.customers ?? 0),
      icon: (payload.icon || "vip").toLowerCase(),
    };
    return adminSegmentService.createSegment(formattedPayload);
  };

  /**
   * 3. UPDATE CUSTOM SEGMENT
   * Endpoint: PUT /api/admin/segments/{id}
   * Uses .then(), .catch(), .finally()
   */
  const updateSegment = useCallback(
    (id, payload) => {
      setUpdating(true);
      const formattedPayload = {
        name: payload.name?.trim(),
        description: payload.description?.trim() || "",
        criteria: payload.criteria?.trim() || payload.condition?.trim() || "",
        status: String(payload.status || "ACTIVE").toUpperCase(),
        estimatedCustomers: Number(payload.estimatedCustomers ?? payload.customers ?? 0),
        icon: (payload.icon || "vip").toLowerCase(),
      };

      return adminSegmentService
        .updateSegment(id, formattedPayload)
        .then((updatedDto) => {
          showToast("Segment updated successfully.");
          return reloadAll().then(() => updatedDto);
        })
        .catch((err) => {
          console.error("[AdminSegmentsContext] Error updating segment:", err);
          showToast(err?.message || "Failed to update segment.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [reloadAll, showToast]
  );

  /**
   * 4. UPDATE SEGMENT STATUS
   * Endpoint: PUT /api/admin/segments/{id}/status
   * Uses .then(), .catch(), .finally()
   */
  const updateSegmentStatus = useCallback(
    (id, newStatus) => {
      setUpdating(true);
      const upperStatus = String(newStatus || "ACTIVE").toUpperCase();
      return adminSegmentService
        .updateSegmentStatus(id, upperStatus)
        .then((updatedDto) => {
          showToast(`Segment status updated to ${upperStatus}.`);
          return reloadAll().then(() => updatedDto);
        })
        .catch((err) => {
          console.error("[AdminSegmentsContext] Error updating segment status:", err);
          showToast(err?.message || "Failed to update segment status.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [reloadAll, showToast]
  );

  /**
   * 5. DELETE SEGMENT
   * Endpoint: DELETE /api/admin/segments/{id}
   * Uses .then(), .catch(), .finally()
   */
  const deleteSegment = useCallback(
    (id, segmentName = "") => {
      setUpdating(true);
      return adminSegmentService
        .deleteSegment(id)
        .then(() => {
          showToast(`${segmentName || "Segment"} deleted successfully.`);
          return reloadAll();
        })
        .catch((err) => {
          console.error("[AdminSegmentsContext] Error deleting segment:", err);
          const msg =
            err?.message ||
            "Failed to delete segment. Please ensure associated campaigns are removed first.";
          showToast(msg);
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [reloadAll, showToast]
  );

  /**
   * 6. FETCH OVERVIEW MODAL REPORT
   * Endpoint: GET /api/admin/segments/analytics/overview
   * Uses .then(), .catch(), .finally()
   */
  const fetchOverviewModal = useCallback(() => {
    return adminSegmentService
      .getSegmentOverview()
      .then((data) => {
        setOverview(data);
        return data;
      })
      .catch((err) => {
        console.warn("[AdminSegmentsContext] Error loading overview modal:", err?.message);
        throw err;
      });
  }, []);

  /**
   * 7. FETCH TOP PERFORMING MODAL
   * Endpoint: GET /api/admin/segments/analytics/top-performing
   * Uses .then(), .catch(), .finally()
   */
  const fetchTopPerformingModal = useCallback(() => {
    return adminSegmentService
      .getTopPerformingSegments()
      .then((data) => {
        setTopPerforming(data);
        return data;
      })
      .catch((err) => {
        console.warn("[AdminSegmentsContext] Error loading top performing:", err?.message);
        throw err;
      });
  }, []);

  /**
   * 8. FETCH ACTIVITIES MODAL (Up to 50)
   * Endpoint: GET /api/admin/segments/activities
   * Uses .then(), .catch(), .finally()
   */
  const fetchActivitiesModal = useCallback(() => {
    return adminSegmentService
      .getActivities()
      .then((data) => {
        setActivities(data);
        return data;
      })
      .catch((err) => {
        console.warn("[AdminSegmentsContext] Error loading activities:", err?.message);
        throw err;
      });
  }, []);

  /**
   * 9. COMPUTE DYNAMIC TOP CUSTOMER SEGMENTS DONUT SLICES (Part 6)
   * Take 4 biggest customerCount rows, put the rest into "Others".
   * Percent = Math.round(share).
   * Legend: Math.round(share) + '% (' + count + ')'
   */
  const dynamicDonutDistribution = useMemo(() => {
    if (segments.length === 0) return [];

    const sorted = [...segments].sort(
      (a, b) => (Number(b.customers) || 0) - (Number(a.customers) || 0)
    );

    const colors = ["#7c4dff", "#fd661d", "#0056c3", "#16a34a", "#10172f"];
    const top4 = sorted.slice(0, 4);
    const rest = sorted.slice(4);

    const items = top4.map((s, idx) => {
      const shareVal = s.rawShare != null ? Math.round(s.rawShare) : 0;
      const countVal = Number(s.customers) || 0;
      return {
        label: s.name,
        percent: `${shareVal}% (${countVal.toLocaleString("en-IN")})`,
        color: colors[idx % colors.length],
      };
    });

    if (rest.length > 0) {
      const othersCount = rest.reduce((sum, s) => sum + (Number(s.customers) || 0), 0);
      const othersShare = rest.reduce((sum, s) => sum + (Number(s.rawShare) || 0), 0);
      items.push({
        label: "Others",
        percent: `${Math.round(othersShare)}% (${othersCount.toLocaleString("en-IN")})`,
        color: "#10172f",
      });
    }

    return items;
  }, [segments]);

  const value = {
    segments,
    kpis,
    activities,
    topPerforming,
    overview,
    loading,
    updating,
    error,
    toast,
    showToast,
    dynamicDonutDistribution,
    refreshData: loadInitialData,
    reloadAll,
    createSegment,
    updateSegment,
    updateSegmentStatus,
    deleteSegment,
    fetchOverviewModal,
    fetchTopPerformingModal,
    fetchActivitiesModal,
  };

  return (
    <AdminSegmentsContext.Provider value={value}>
      {children}
    </AdminSegmentsContext.Provider>
  );
}

/**
 * Custom Hook: useAdminSegments
 */
export function useAdminSegments() {
  const context = useContext(AdminSegmentsContext);
  if (!context) {
    throw new Error("useAdminSegments must be used within an AdminSegmentsProvider");
  }
  return context;
}

export default AdminSegmentsContext;
