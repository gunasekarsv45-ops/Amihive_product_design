import React, { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AccessDenied from "../components/Admin/Universal/AccessDenied";
import { firstAllowedPath } from "../utils/roles";

/**
 * Wrap an admin page. ADMIN always passes. A custom-role user passes only when
 * the role has at least read access to that page's module; otherwise they see
 * the Access Denied page.
 */
export default function PermissionGuard({ page, children }) {
  const { role, permissions, getPageAccess, refreshAccess } = useAuth();

  // Pick up permission changes made by an admin while this user is logged in
  useEffect(() => {
    if (role === "STAFF") refreshAccess();
  }, [page, role, refreshAccess]);

  if (role === "ADMIN") return children;
  if (getPageAccess(page) >= 1) return children;

  // Landing on /dashboard without Dashboard access: send them to their first allowed page
  if (page === "Dashboard") {
    const first = firstAllowedPath(role, permissions);
    if (first) return <Navigate to={first} replace />;
  }

  return <AccessDenied page={page} />;
}