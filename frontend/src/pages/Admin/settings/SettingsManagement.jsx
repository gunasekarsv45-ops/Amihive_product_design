
import React, { useRef } from "react";
import { SettingsPageContent, AdminSettingsProvider } from "../../../components/Admin/Settings";

export default function SettingsManagement() {
  const navHandlerRef = useRef(null);

  return (
    <div className="settings-scope w-full max-w-[100vw] max-md:overflow-x-clip bg-[#F7F6F2] text-[#171B1B] font-['Manrope',system-ui,sans-serif]">
      <AdminSettingsProvider>
        <SettingsPageContent navHandlerRef={navHandlerRef} />
      </AdminSettingsProvider>
    </div>
  );
}

// Re-export components and datasets for backwards compatibility
export * from "../../../components/Admin/Settings";
