import React from "react";
import { AdminDashboardProvider } from "../../../context/AdminDashboardContext";
import DashboardPageContent from "../../../components/Admin/Dashboard/DashboardPageContent";

export default function AdminDashboard() {
  return (
    <AdminDashboardProvider>
      <div className="w-full min-w-0 max-w-[100vw] bg-[#faf8ff] text-[#191b23] font-['Manrope',system-ui,sans-serif]">
        <DashboardPageContent />
      </div>
    </AdminDashboardProvider>
  );
}

// Backward-compatibility exports
export * from "../../../components/Admin/Dashboard/DashboardShared";
export * from "../../../context/AdminDashboardContext";
