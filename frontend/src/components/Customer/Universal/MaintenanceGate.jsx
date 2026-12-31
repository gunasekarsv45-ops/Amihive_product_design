import React from "react";
import { Outlet } from "react-router-dom";
import { useMaintenance } from "../../../context/MaintenanceContext";
import MaintenancePage from "../../../pages/Customer/errorpages/MaintenancePage";
import { isPanelRole, normalizeRole, readStoredSession } from "../../../utils/roles";

/**
 * MaintenanceGate
 * ───────────────
 * A route-level wrapper that intercepts customer-facing <Outlet /> pages.
 * When the admin enables Maintenance Mode (read from the MaintenanceContext)
 * every customer route is replaced with <MaintenancePage />.
 *
 * Admin / staff panel roles bypass this gate so they can manage the store
 * (including shared dispatcher routes like /orders, /payments, /coupons, /products)
 * and preview changes while maintenance mode is active.
 *
 * Usage in App.jsx:
 *   <Route element={<MaintenanceGate />}>
 *     ...all customer routes...
 *   </Route>
 */
export default function MaintenanceGate() {
  const { maintenanceMode, storeName, loading } = useMaintenance();
  const sessionRole = normalizeRole(readStoredSession()?.role);

  // Panel roles (ADMIN / STAFF) bypass maintenance mode completely
  if (isPanelRole(sessionRole)) {
    return <Outlet />;
  }

  // While the first fetch is in flight, render nothing extra so the normal
  // skeleton loaders handle the visual state.
  if (loading) return <Outlet />;

  if (maintenanceMode) {
    return <MaintenancePage storeName={storeName} />;
  }

  return <Outlet />;
}
