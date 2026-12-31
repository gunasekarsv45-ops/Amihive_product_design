import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import storeHealthService from "../services/Admin/storeHealthService";

const StoreHealthContext = createContext(null);

export function StoreHealthProvider({ children }) {
  const [healthData, setHealthData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Endpoint 1: GET /api/admin/store-health
   * Fetches live store health metrics using .then(), .catch(), .finally()
   */
  const refreshHealth = useCallback(() => {
    setLoading(true);
    setError(null);

    return storeHealthService
      .getStoreHealth()
      .then((data) => {
        if (data && typeof data === "object") {
          setHealthData(data);
        }
        return data;
      })
      .catch((err) => {
        console.error("[StoreHealthContext] Error fetching store health:", err);
        const status = err?.status;
        if (status === 401) {
          setError("Authentication required to view store health.");
        } else if (status === 403) {
          setError("Admin access required.");
        } else {
          setError(err?.message || "Failed to load store health.");
        }
        // In case of a database outage, keep overallStatus as DOWN if disconnected
        setHealthData((prev) => ({
          ...(prev || {}),
          overallStatus: "DOWN",
          databaseConnected: false,
        }));
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  /**
   * Load health on mount
   */
  useEffect(() => {
    let token = null;
    try {
      const stored =
        JSON.parse(sessionStorage.getItem("amihive_auth")) ||
        JSON.parse(localStorage.getItem("amihive_auth"));
      token = stored?.token;
      // Only call if user is admin
      if (stored?.role === "ADMIN") {
        refreshHealth();
      } else {
        setLoading(false);
      }
    } catch {
      setLoading(false);
    }
  }, [refreshHealth]);

  /**
   * Computed visual properties according to the Store Health API guide rules:
   * DOWN: Database query failed (databaseConnected is false)
   * DEGRADED: > 10 products out of stock, or > 20 returns pending
   * GOOD: >= 1 product out of stock, or >= 1 pending return
   * EXCELLENT: 0 products out of stock, and 0 pending returns
   */
  const statusInfo = useMemo(() => {
    const rawStatus = healthData?.overallStatus
      ? String(healthData.overallStatus).toUpperCase()
      : "EXCELLENT";

    const isConnected = healthData?.databaseConnected !== false;
    const effectiveStatus = !isConnected ? "DOWN" : rawStatus;

    const isOperational =
      (effectiveStatus === "EXCELLENT" || effectiveStatus === "GOOD") && isConnected;

    const labelMap = {
      EXCELLENT: "Excellent",
      GOOD: "Good",
      DEGRADED: "Degraded",
      DOWN: "Down",
    };

    const colorMap = {
      EXCELLENT: "#b7efc2",
      GOOD: "#b7efc2",
      DEGRADED: "#fcd34d",
      DOWN: "#fca5a5",
    };

    const trackColorMap = {
      EXCELLENT: "#2fd56b",
      GOOD: "#2fd56b",
      DEGRADED: "#f59e0b",
      DOWN: "#ef4444",
    };

    const trackWidthMap = {
      EXCELLENT: "100%",
      GOOD: "75%",
      DEGRADED: "40%",
      DOWN: "10%",
    };

    return {
      statusRaw: effectiveStatus,
      statusLabel: labelMap[effectiveStatus] || "Good",
      statusColor: colorMap[effectiveStatus] || "#b7efc2",
      trackColor: trackColorMap[effectiveStatus] || "#2fd56b",
      trackWidth: trackWidthMap[effectiveStatus] || "100%",
      isOperational,
      databaseConnected: isConnected,
      checkedAt: healthData?.checkedAt || null,
    };
  }, [healthData]);

  const value = {
    healthData,
    loading,
    error,
    refreshHealth,
    ...statusInfo,
  };

  return (
    <StoreHealthContext.Provider value={value}>
      {children}
    </StoreHealthContext.Provider>
  );
}

export function useStoreHealth() {
  const context = useContext(StoreHealthContext);
  if (!context) {
    throw new Error("useStoreHealth must be used within a StoreHealthProvider");
  }
  return context;
}

export default StoreHealthContext;
