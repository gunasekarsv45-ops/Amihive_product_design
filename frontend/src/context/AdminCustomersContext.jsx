import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import adminCustomerService, {
  mapCustomerResponse,
  formatCustomerDate,
  formatRelativeTime,
  getCustomerInitials,
} from "../services/Admin/adminCustomerService";

const AdminCustomersContext = createContext(null);

export function AdminCustomersProvider({ children }) {
  const [customers, setCustomers] = useState([]);
  const [kpis, setKpis] = useState({
    totalCustomers: 0,
    activeCustomers: 0,
    newCustomersLast30Days: 0,
    avgCustomerSpend: 0,
    openSupportTickets: 0,
  });
  const [segments, setSegments] = useState([]);
  const [recentSignups, setRecentSignups] = useState([]);
  const [modalSignups, setModalSignups] = useState([]);
  const [loadingModalSignups, setLoadingModalSignups] = useState(false);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState("");

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(window.__cstCtxToast);
    window.__cstCtxToast = setTimeout(() => setToast(""), 3000);
  }, []);

  /**
   * Helper: Map a RecentSignupResponse item into UI tuple / object format
   */
  const mapSignupItem = useCallback((s) => {
    const name = s.name || "Customer";
    const email = s.email || "";
    const time = formatRelativeTime(s.joined);
    const initials = getCustomerInitials(name);
    return [name, email, time, initials, s.id, s.phone, s.joined];
  }, []);

  /**
   * Helper: Reload auxiliary analytics (KPIs, Segments, Locations, Signups)
   * Runs using .then(), .catch()
   */
  const reloadAuxiliaryData = useCallback(() => {
    Promise.all([
      adminCustomerService.getCustomerKpis(),
      adminCustomerService.getSegmentCounts(),
      adminCustomerService.getCustomersByLocation(),
      adminCustomerService.getRecentSignups(8),
    ])
      .then(([kpiData, segData, locData, signupsData]) => {
        if (kpiData) {
          setKpis({
            totalCustomers: kpiData.totalCustomers ?? 0,
            activeCustomers: kpiData.activeCustomers ?? 0,
            newCustomersLast30Days: kpiData.newCustomersLast30Days ?? 0,
            avgCustomerSpend: kpiData.avgCustomerSpend ?? 0,
            openSupportTickets: kpiData.openSupportTickets ?? 0,
          });
        }
        if (Array.isArray(segData)) {
          setSegments(segData);
        }
        if (Array.isArray(locData)) {
          setLocations(locData);
        }
        if (Array.isArray(signupsData)) {
          setRecentSignups(signupsData.map(mapSignupItem));
        }
      })
      .catch((err) => {
        console.warn("[AdminCustomersContext] Error refreshing auxiliary analytics:", err?.message);
      });
  }, [mapSignupItem]);

  /**
   * 1. LOAD ALL INITIAL CUSTOMERS DATA ON PAGE LOAD
   * Using Promise.all + .then(), .catch(), .finally()
   */
  const loadInitialData = useCallback(() => {
    setLoading(true);
    setError(null);

    Promise.all([
      adminCustomerService.getAllCustomers(),
      adminCustomerService.getCustomerKpis(),
      adminCustomerService.getSegmentCounts(),
      adminCustomerService.getRecentSignups(8),
      adminCustomerService.getCustomersByLocation(),
    ])
      .then(([customersRes, kpiRes, segRes, signupsRes, locRes]) => {
        // 1. Map customers list (sort newest joined first by default)
        const rawList = Array.isArray(customersRes)
          ? customersRes
          : customersRes?.data && Array.isArray(customersRes.data)
          ? customersRes.data
          : [];

        const mappedList = rawList
          .map(mapCustomerResponse)
          .filter(Boolean)
          .sort((a, b) => {
            const timeA = a.rawJoined ? new Date(a.rawJoined).getTime() : 0;
            const timeB = b.rawJoined ? new Date(b.rawJoined).getTime() : 0;
            return timeB - timeA;
          });

        setCustomers(mappedList);

        // 2. Set KPIs
        if (kpiRes) {
          setKpis({
            totalCustomers: kpiRes.totalCustomers ?? mappedList.length,
            activeCustomers: kpiRes.activeCustomers ?? mappedList.filter((c) => c.status === "Active").length,
            newCustomersLast30Days: kpiRes.newCustomersLast30Days ?? mappedList.filter((c) => c.segment === "New").length,
            avgCustomerSpend: kpiRes.avgCustomerSpend ?? 0,
            openSupportTickets: kpiRes.openSupportTickets ?? 0,
          });
        } else {
          // Client fallback if KPIs endpoint returns empty
          const total = mappedList.length;
          const active = mappedList.filter((c) => c.status === "Active").length;
          const newCust = mappedList.filter((c) => c.segment === "New").length;
          const totalSpent = mappedList.reduce((sum, c) => sum + (c.spent || 0), 0);
          setKpis({
            totalCustomers: total,
            activeCustomers: active,
            newCustomersLast30Days: newCust,
            avgCustomerSpend: total > 0 ? Math.round(totalSpent / total) : 0,
            openSupportTickets: 0,
          });
        }

        // 3. Set Segments
        if (Array.isArray(segRes)) {
          setSegments(segRes);
        }

        // 4. Set Recent Signups
        if (Array.isArray(signupsRes)) {
          setRecentSignups(signupsRes.map(mapSignupItem));
        }

        // 5. Set Geographic Location Data
        if (Array.isArray(locRes)) {
          setLocations(locRes);
        }
      })
      .catch((err) => {
        console.error("[AdminCustomersContext] Failed to load customers initial data:", err);
        if (err?.status === 401) {
          window.location.href = "/login";
          return;
        }
        if (err?.status === 403) {
          setError("Admin access required. Please log in with administrative privileges.");
        } else {
          setError(err?.message || "Failed to load customer records from server.");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [mapSignupItem]);

  // Initial fetch on mount
  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  /**
   * 2. ADD CUSTOMER
   * Endpoint: POST /api/admin/customers
   * Uses .then(), .catch(), .finally()
   */
  const addCustomer = useCallback(
    (payload) => {
      setUpdating(true);
      return adminCustomerService
        .createCustomer(payload)
        .then((createdDto) => {
          const mapped = mapCustomerResponse(createdDto);
          setCustomers((prev) => [mapped, ...prev]);
          reloadAuxiliaryData();
          showToast("Customer created successfully. A password setup email has been sent.");
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminCustomersContext] Error creating customer:", err);
          const msg =
            err?.status === 409
              ? "Email already registered. Please use another email address."
              : err?.message || "Failed to create customer.";
          showToast(msg);
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [reloadAuxiliaryData, showToast]
  );

  /**
   * 3. UPDATE CUSTOMER
   * Endpoint: PUT /api/admin/customers/{id}
   * If status changed, automatically calls block / unblock
   * Uses .then(), .catch(), .finally()
   */
  const updateCustomer = useCallback(
    (id, payload, targetStatus = null) => {
      setUpdating(true);
      return adminCustomerService
        .updateCustomer(id, payload)
        .then((updatedDto) => {
          const mapped = mapCustomerResponse(updatedDto);

          // If status change is requested alongside the update
          if (targetStatus && targetStatus !== mapped.status) {
            const statusAction =
              targetStatus === "Inactive"
                ? adminCustomerService.blockCustomer(id)
                : adminCustomerService.unblockCustomer(id);

            return statusAction
              .then((statusDto) => {
                const finalMapped = mapCustomerResponse(statusDto);
                setCustomers((prev) =>
                  prev.map((c) => (c.id === finalMapped.id ? finalMapped : c))
                );
                reloadAuxiliaryData();
                showToast(`Customer ${finalMapped.name} configuration updated successfully.`);
                return finalMapped;
              })
              .catch((statusErr) => {
                setCustomers((prev) =>
                  prev.map((c) => (c.id === mapped.id ? mapped : c))
                );
                reloadAuxiliaryData();
                showToast(`Customer profile saved, but status update failed: ${statusErr.message}`);
                return mapped;
              });
          }

          setCustomers((prev) =>
            prev.map((c) => (c.id === mapped.id ? mapped : c))
          );
          reloadAuxiliaryData();
          showToast(`Customer ${mapped.name} configuration updated successfully.`);
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminCustomersContext] Error updating customer:", err);
          const msg =
            err?.status === 409
              ? "Email already registered by another customer."
              : err?.message || "Failed to update customer.";
          showToast(msg);
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [reloadAuxiliaryData, showToast]
  );

  /**
   * 4. SET INACTIVE (BLOCK CUSTOMER)
   * Endpoint: PUT /api/admin/customers/{id}/block
   * Uses .then(), .catch(), .finally()
   */
  const blockCustomer = useCallback(
    (id) => {
      setUpdating(true);
      return adminCustomerService
        .blockCustomer(id)
        .then((blockedDto) => {
          const mapped = mapCustomerResponse(blockedDto);
          setCustomers((prev) =>
            prev.map((c) => (c.id === mapped.id ? mapped : c))
          );
          reloadAuxiliaryData();
          showToast(`Customer ${mapped.name} set to Inactive.`);
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminCustomersContext] Error blocking customer:", err);
          showToast(err?.message || "Failed to block customer.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [reloadAuxiliaryData, showToast]
  );

  /**
   * 5. SET ACTIVE (UNBLOCK CUSTOMER)
   * Endpoint: PUT /api/admin/customers/{id}/unblock
   * Uses .then(), .catch(), .finally()
   */
  const unblockCustomer = useCallback(
    (id) => {
      setUpdating(true);
      return adminCustomerService
        .unblockCustomer(id)
        .then((unblockedDto) => {
          const mapped = mapCustomerResponse(unblockedDto);
          setCustomers((prev) =>
            prev.map((c) => (c.id === mapped.id ? mapped : c))
          );
          reloadAuxiliaryData();
          showToast(`Customer ${mapped.name} set to Active.`);
          return mapped;
        })
        .catch((err) => {
          console.error("[AdminCustomersContext] Error unblocking customer:", err);
          showToast(err?.message || "Failed to unblock customer.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [reloadAuxiliaryData, showToast]
  );

  /**
   * 6. DELETE CUSTOMER (Soft Delete)
   * Endpoint: DELETE /api/admin/customers/{id}
   * Uses .then(), .catch(), .finally()
   */
  const deleteCustomer = useCallback(
    (id, customerName = "") => {
      setUpdating(true);
      return adminCustomerService
        .deleteCustomer(id)
        .then(() => {
          setCustomers((prev) => prev.filter((c) => c.id !== id));
          reloadAuxiliaryData();
          showToast(`Customer ${customerName || id} deleted.`);
        })
        .catch((err) => {
          console.error("[AdminCustomersContext] Error deleting customer:", err);
          showToast(err?.message || "Failed to delete customer.");
          throw err;
        })
        .finally(() => {
          setUpdating(false);
        });
    },
    [reloadAuxiliaryData, showToast]
  );

  /**
   * 7. FETCH EXTENDED RECENT SIGNUPS (For Modal View All)
   * Endpoint: GET /api/admin/customers/recent-signups?limit=50
   * Uses .then(), .catch(), .finally()
   */
  const fetchRecentSignupsModal = useCallback(
    (limit = 50) => {
      setLoadingModalSignups(true);
      adminCustomerService
        .getRecentSignups(limit)
        .then((resData) => {
          if (Array.isArray(resData)) {
            setModalSignups(resData.map(mapSignupItem));
          }
        })
        .catch((err) => {
          console.warn("[AdminCustomersContext] Error fetching modal signups:", err?.message);
        })
        .finally(() => {
          setLoadingModalSignups(false);
        });
    },
    [mapSignupItem]
  );

  /**
   * 8. COMPUTE DYNAMIC PIE CHART SEGMENTS DATA
   * Formatted as [ [label, percent + "% (" + count + ")", color], ... ]
   */
  const dynamicSegmentsChartData = useMemo(() => {
    const total = kpis.totalCustomers || customers.length || 0;
    if (total === 0) {
      return [
        ["VIP", "0% (0)", "#7c4dff"],
        ["Repeat", "0% (0)", "#ff6b00"],
        ["New", "0% (0)", "#2d7deb"],
        ["Inactive", "0% (0)", "#10172f"],
      ];
    }

    if (Array.isArray(segments) && segments.length > 0) {
      const colors = {
        VIP: "#7c4dff",
        Repeat: "#ff6b00",
        New: "#2d7deb",
        Inactive: "#10172f",
      };

      return segments.map((item) => {
        const segName = item.segment || "New";
        const count = Number(item.count || 0);
        const pct = Math.round((count / total) * 100);
        const color = colors[segName] || "#0056c3";
        return [segName, `${pct}% (${count})`, color];
      });
    }

    // Fallback computed directly from loaded rows
    const vip = customers.filter((c) => c.segment === "VIP").length;
    const repeat = customers.filter((c) => c.segment === "Repeat").length;
    const newCust = customers.filter((c) => c.segment === "New").length;
    const inactive = customers.filter((c) => c.status === "Inactive" || c.segment === "Inactive").length;

    const vipPct = Math.round((vip / total) * 100);
    const repeatPct = Math.round((repeat / total) * 100);
    const newPct = Math.round((newCust / total) * 100);
    const inactivePct = Math.max(0, 100 - vipPct - repeatPct - newPct);

    return [
      ["VIP", `${vipPct}% (${vip})`, "#7c4dff"],
      ["Repeat", `${repeatPct}% (${repeat})`, "#ff6b00"],
      ["New", `${newPct}% (${newCust})`, "#2d7deb"],
      ["Inactive", `${inactivePct}% (${inactive})`, "#10172f"],
    ];
  }, [segments, customers, kpis.totalCustomers]);

  const value = {
    customers,
    kpis,
    segments,
    recentSignups,
    modalSignups,
    loadingModalSignups,
    locations,
    loading,
    updating,
    error,
    toast,
    showToast,
    dynamicSegmentsChartData,
    refreshData: loadInitialData,
    reloadAuxiliaryData,
    addCustomer,
    updateCustomer,
    blockCustomer,
    unblockCustomer,
    deleteCustomer,
    fetchRecentSignupsModal,
  };

  return (
    <AdminCustomersContext.Provider value={value}>
      {children}
    </AdminCustomersContext.Provider>
  );
}

/**
 * Custom Hook: useAdminCustomers
 */
export function useAdminCustomers() {
  const context = useContext(AdminCustomersContext);
  if (!context) {
    throw new Error("useAdminCustomers must be used within an AdminCustomersProvider");
  }
  return context;
}

export default AdminCustomersContext;
