import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  homePathFor,
  isPanelRole,
  normalizeRole,
  readStoredSession,
} from "../utils/roles";
import AdminSkeletonLoader from "../components/Admin/Universal/MasterSkeletonLoader";

export default function AuthRoute({ role, publicOnly = false }) {
  const location = useLocation(); // re-check on every navigation
  const { currentUser, sessionReady } = useAuth();

  // After a refresh the user is re-loaded from the server first
  if (!sessionReady) {
    if (publicOnly) return <Outlet />;
    if (role === "ADMIN" || isPanelRole(normalizeRole(readStoredSession()?.role))) {
      return <AdminSkeletonLoader loading={true} template="admin-dashboard" />;
    }
    return (
      <div className="min-h-screen w-full flex flex-col bg-[#faf8ff] animate-pulse">
        <div className="h-16 w-full bg-white border-b border-[#e3e1e8] px-6 flex items-center justify-between">
          <div className="h-6 w-32 bg-[#0056c3]/15 rounded" />
          <div className="h-8 w-8 bg-[#0056c3]/10 rounded-full" />
        </div>
        <div className="flex-1 max-w-5xl w-full mx-auto p-6 sm:p-8 space-y-6">
          <div className="h-8 w-48 bg-[#0056c3]/15 rounded-lg" />
          <div className="h-4 w-72 bg-[#737785]/15 rounded" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-36 bg-white rounded-2xl border border-[#e3e1e8] p-5 space-y-3">
                <div className="h-5 w-24 bg-[#0056c3]/10 rounded" />
                <div className="h-8 w-16 bg-[#0056c3]/20 rounded-md" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const userRole = normalizeRole(currentUser?.role); // USER | ADMIN | STAFF
  const storageHasToken = Boolean(readStoredSession()?.token);

  // Storage cleared elsewhere (401 handler, header logout) = logged out
  if (!storageHasToken || !currentUser?.token || !userRole) {
    return publicOnly ? <Outlet /> : <Navigate to="/login" state={{ from: location }} replace />;
  }

  const destination = homePathFor(userRole, currentUser.permissions);

  if (publicOnly) return <Navigate to={destination} replace />;

  // Routes guarded with role="ADMIN" are the admin panel: ADMIN and STAFF both enter
  const allowed = role === "ADMIN" ? isPanelRole(userRole) : userRole === role;

  if (!allowed) return <Navigate to={destination} replace />;
  return <Outlet />;
}