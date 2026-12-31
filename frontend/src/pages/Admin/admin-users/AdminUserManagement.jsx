
import React from "react";
import { AdminUsersPageContent } from "../../../components/Admin/AdminUsers";
import { AdminUsersProvider } from "../../../context/AdminUsersContext";

export default function AdminUserManagement() {
  return (
    <AdminUsersProvider>
      <div
        className="
          admin-users-scope
          w-full min-w-0 max-w-[100vw]
          bg-[#faf8ff] text-[#191b23]
          font-['Manrope',system-ui,sans-serif]
        "
      >
        <AdminUsersPageContent />
      </div>
    </AdminUsersProvider>
  );
}

// Re-export components and datasets for backwards compatibility
export * from "../../../components/Admin/AdminUsers";
export { AdminUsersProvider, useAdminUsers } from "../../../context/AdminUsersContext";
