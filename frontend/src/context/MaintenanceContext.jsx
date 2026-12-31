import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import apiClient from "../services/auth/apiClient";

/**
 * MaintenanceContext
 * ─────────────────
 * Polls GET /api/home/store-info every 60 s to check whether the admin has
 * toggled maintenance mode on. Keeps the check lightweight: only reads the
 * public store-info endpoint — no admin JWT required.
 *
 * Provides:
 *   maintenanceMode  {boolean}  — true  → show maintenance page
 *   storeName        {string}   — store branding for the maintenance page
 *   loading          {boolean}  — initial fetch in progress
 *   refresh()        {function} — manual re-check
 */

const MaintenanceContext = createContext(null);

const POLL_INTERVAL_MS = 60_000; // re-check every 60 seconds

export function MaintenanceProvider({ children }) {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [storeName, setStoreName] = useState("AMIHIVE");
  const [loading, setLoading] = useState(true);
  const intervalRef = useRef(null);

  /**
   * GET /api/home/store-info
   * Reads maintenanceMode and storeName from the public store-info endpoint.
   * Uses .then(), .catch(), .finally() — consistent with the rest of the codebase.
   * On network failure we silently keep current state so transient errors
   * never incorrectly block customers.
   */
  const fetchStatus = useCallback(
    (isInitial = false) => {
      if (isInitial) setLoading(true);

      return apiClient
        .get("/home/store-info")
        .then((res) => {
          const data = res.data?.data || res.data || {};
          setMaintenanceMode(Boolean(data.maintenanceMode));
          if (data.storeName) setStoreName(data.storeName);
        })
        .catch(() => {
          // Silently swallow errors — a network blip must never lock out customers.
        })
        .finally(() => {
          if (isInitial) setLoading(false);
        });
    },
    []
  );

  useEffect(() => {
    fetchStatus(true);
    intervalRef.current = setInterval(() => fetchStatus(false), POLL_INTERVAL_MS);
    return () => clearInterval(intervalRef.current);
  }, [fetchStatus]);

  return (
    <MaintenanceContext.Provider
      value={{
        maintenanceMode,
        storeName,
        loading,
        refresh: () => fetchStatus(false),
      }}
    >
      {children}
    </MaintenanceContext.Provider>
  );
}

export function useMaintenance() {
  const ctx = useContext(MaintenanceContext);
  if (!ctx) throw new Error("useMaintenance must be used within a MaintenanceProvider");
  return ctx;
}

export default MaintenanceContext;
