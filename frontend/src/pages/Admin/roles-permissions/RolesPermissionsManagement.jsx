
import React from "react";
import { RolesPermissionsPageContent } from "../../../components/Admin/RolesPermissions";
import { AdminRolesProvider } from "../../../context/AdminRolesContext";

export default function RolesPermissionsManagement() {
  return (
    <div className="roles-scope w-full max-w-[100vw] max-md:overflow-x-clip bg-[#faf8ff] text-[#191b23] font-['Manrope',system-ui,sans-serif]">
      <AdminRolesProvider>
        <RolesPermissionsPageContent />
      </AdminRolesProvider>
    </div>
  );
}

// Re-export components and datasets for backwards compatibility
export * from "../../../components/Admin/RolesPermissions";
