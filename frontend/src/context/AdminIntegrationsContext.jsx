import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import {
  FiAlertCircle,
  FiCheck,
  FiLink,
  FiPauseCircle,
  FiRefreshCw,
} from "react-icons/fi";
import adminIntegrationService, {
  dtoToIntegration,
} from "../services/Admin/adminIntegrationService";

const AdminIntegrationsContext = createContext(null);

export function AdminIntegrationsProvider({ children }) {
  const [integrations, setIntegrations] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    failed: 0,
  });
  const [loading, setLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState("");

  const showToast = useCallback((message) => {
    setToast(message);
    clearTimeout(window.__adminIntegrationsToastTimer);
    window.__adminIntegrationsToastTimer = setTimeout(() => setToast(""), 3000);
  }, []);

  /**
   * Endpoint 1: GET /api/admin/integrations
   * Fetch integrations with optional status and keyword filtering.
   * Uses .then(), .catch(), .finally()
   */
  const fetchIntegrations = useCallback((params = {}) => {
    setLoading(true);
    setError(null);

    return adminIntegrationService
      .getIntegrations(params)
      .then((data) => {
        const list = Array.isArray(data)
          ? data.map(dtoToIntegration).filter(Boolean)
          : [];
        setIntegrations(list);
        return list;
      })
      .catch((err) => {
        console.error("[AdminIntegrationsContext] Error fetching integrations:", err);
        if (err?.status === 401) {
          window.location.href = "/login";
          return;
        }
        if (err?.status === 403) {
          setError("Admin access required. Please log in with an administrator account.");
          showToast("Admin access required.");
        } else {
          setError(err?.message || "Failed to load integrations from server.");
          showToast(err?.message || "Failed to load integrations.");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [showToast]);

  /**
   * Endpoint 2: GET /api/admin/integrations/summary
   * KPI counters: total, active, inactive, failed.
   * Uses .then(), .catch(), .finally()
   */
  const fetchSummary = useCallback(() => {
    setSummaryLoading(true);

    return adminIntegrationService
      .getSummary()
      .then((data) => {
        if (data && typeof data === "object") {
          setSummary({
            total: Number(data.total ?? 0),
            active: Number(data.active ?? 0),
            inactive: Number(data.inactive ?? 0),
            failed: Number(data.failed ?? 0),
          });
        }
        return data;
      })
      .catch((err) => {
        console.error("[AdminIntegrationsContext] Error fetching summary:", err);
        if (err?.status !== 401 && err?.status !== 403) {
          showToast(err?.message || "Failed to load integrations summary.");
        }
      })
      .finally(() => {
        setSummaryLoading(false);
      });
  }, [showToast]);

  /**
   * Refreshes both list and summary on mount.
   */
  useEffect(() => {
    fetchIntegrations();
    fetchSummary();
  }, [fetchIntegrations, fetchSummary]);

  /**
   * Endpoint 3: GET /api/admin/integrations/{id}
   * Refresh a single integration detail record.
   * Uses .then(), .catch(), .finally()
   */
  const fetchIntegrationById = useCallback((id) => {
    return adminIntegrationService
      .getIntegrationById(id)
      .then((data) => {
        const item = dtoToIntegration(data);
        if (item) {
          setIntegrations((prev) =>
            prev.map((it) => (it.id === item.id ? item : it))
          );
        }
        return item;
      })
      .catch((err) => {
        console.error(`[AdminIntegrationsContext] Error fetching integration ${id}:`, err);
        showToast(err?.message || "Failed to fetch integration details.");
        throw err;
      });
  }, [showToast]);

  /**
   * Endpoint 4: POST /api/admin/integrations
   * Add a new integration.
   * Uses .then(), .catch(), .finally()
   */
  const createIntegration = useCallback(
    (formData) => {
      setActionLoading(true);

      return adminIntegrationService
        .createIntegration(formData)
        .then((data) => {
          const created = dtoToIntegration(data);
          if (created) {
            setIntegrations((prev) => [created, ...prev]);
            setSelectedId(created.id);
          }
          fetchSummary();
          showToast(`${created?.name || "Integration"} created successfully.`);
          return created;
        })
        .catch((err) => {
          console.error("[AdminIntegrationsContext] Error creating integration:", err);
          showToast(err?.message || "Failed to add integration.");
          throw err;
        })
        .finally(() => {
          setActionLoading(false);
        });
    },
    [fetchSummary, showToast]
  );

  /**
   * Endpoint 5: PUT /api/admin/integrations/{id}
   * Edit integration configuration.
   * Uses .then(), .catch(), .finally()
   */
  const updateIntegration = useCallback(
    (id, formData) => {
      setActionLoading(true);

      return adminIntegrationService
        .updateIntegration(id, formData)
        .then((data) => {
          const updated = dtoToIntegration(data);
          if (updated) {
            setIntegrations((prev) =>
              prev.map((it) => (it.id === updated.id ? updated : it))
            );
          }
          fetchSummary();
          showToast(`${updated?.name || "Integration"} configuration saved.`);
          return updated;
        })
        .catch((err) => {
          console.error(`[AdminIntegrationsContext] Error updating integration ${id}:`, err);
          showToast(err?.message || "Failed to update integration configuration.");
          throw err;
        })
        .finally(() => {
          setActionLoading(false);
        });
    },
    [fetchSummary, showToast]
  );

  /**
   * Endpoint 6: PUT /api/admin/integrations/{id}/status
   * Activate / Deactivate / mark Failed.
   * Uses .then(), .catch(), .finally()
   */
  const updateIntegrationStatus = useCallback(
    (id, status) => {
      setActionLoading(true);

      return adminIntegrationService
        .updateIntegrationStatus(id, status)
        .then((data) => {
          const updated = dtoToIntegration(data);
          if (updated) {
            setIntegrations((prev) =>
              prev.map((it) => (it.id === updated.id ? updated : it))
            );
          }
          fetchSummary();
          showToast(`Status updated to ${status}.`);
          return updated;
        })
        .catch((err) => {
          console.error(`[AdminIntegrationsContext] Error updating status for ${id}:`, err);
          showToast(err?.message || "Failed to update status.");
          throw err;
        })
        .finally(() => {
          setActionLoading(false);
        });
    },
    [fetchSummary, showToast]
  );

  /**
   * Endpoint 7: DELETE /api/admin/integrations/{id}
   * Hard delete (disconnect) integration.
   * Uses .then(), .catch(), .finally()
   */
  const deleteIntegration = useCallback(
    (target) => {
      const targetId = target?.id || target;
      const targetName = target?.name || "Integration";
      setActionLoading(true);

      return adminIntegrationService
        .deleteIntegration(targetId)
        .then(() => {
          setIntegrations((prev) => prev.filter((it) => it.id !== targetId));
          if (selectedId === targetId) {
            setSelectedId(null);
          }
          fetchSummary();
          showToast(`${targetName} disconnected.`);
        })
        .catch((err) => {
          console.error(`[AdminIntegrationsContext] Error deleting integration ${targetId}:`, err);
          showToast(err?.message || "Failed to delete integration.");
          throw err;
        })
        .finally(() => {
          setActionLoading(false);
        });
    },
    [selectedId, fetchSummary, showToast]
  );

  /**
   * Dynamically formatted KPI items matching the summary response
   */
  const kpis = useMemo(() => {
    return [
      ["Total Integrations", String(summary.total ?? integrations.length), "", "", "purple", FiLink],
      ["Active Integrations", String(summary.active ?? 0), "", "", "success", FiCheck],
      ["Inactive Integrations", String(summary.inactive ?? 0), "", "", "warning", FiPauseCircle],
      ["Failed Integrations", String(summary.failed ?? 0), "", "", "danger", FiAlertCircle],
      ["Successful Syncs", "0", "", "", "trust", FiRefreshCw],
    ];
  }, [summary, integrations.length]);

  /**
   * Dynamically computed categories list from current integrations
   */
  const categories = useMemo(() => {
    const set = new Set(integrations.map((item) => item.category).filter(Boolean));
    return Array.from(set);
  }, [integrations]);

  /**
   * Dynamically computed category distribution for Donut chart
   */
  const categoryDistribution = useMemo(() => {
    if (!integrations.length) return [];
    const counts = {};
    integrations.forEach((item) => {
      const cat = item.category || "Other";
      counts[cat] = (counts[cat] || 0) + 1;
    });

    const categoryColors = {
      "E-commerce": "#0d9488",
      Payments: "#7c3aed",
      Shipping: "#0284c7",
      Marketing: "#d97706",
      Analytics: "#4338ca",
      Communication: "#db2777",
      Advertising: "#ea580c",
      Other: "#64748b",
    };

    return Object.entries(counts).map(([label, value]) => ({
      label,
      value,
      color: categoryColors[label] || "#64748b",
    }));
  }, [integrations]);

  const selectedIntegration = useMemo(
    () => integrations.find((it) => it.id === selectedId) || null,
    [integrations, selectedId]
  );

  const value = {
    integrations,
    setIntegrations,
    summary,
    loading,
    summaryLoading,
    actionLoading,
    selectedId,
    setSelectedId,
    selectedIntegration,
    kpis,
    categories,
    categoryDistribution,
    error,
    toast,
    showToast,
    fetchIntegrations,
    fetchSummary,
    fetchIntegrationById,
    createIntegration,
    updateIntegration,
    updateIntegrationStatus,
    deleteIntegration,
  };

  return (
    <AdminIntegrationsContext.Provider value={value}>
      {children}
    </AdminIntegrationsContext.Provider>
  );
}

export function useAdminIntegrations() {
  const context = useContext(AdminIntegrationsContext);
  if (!context) {
    throw new Error("useAdminIntegrations must be used within an AdminIntegrationsProvider");
  }
  return context;
}

export default AdminIntegrationsContext;