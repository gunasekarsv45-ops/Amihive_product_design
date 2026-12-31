
import React from "react";
import { BannersPageContent } from "../../../components/Admin/Banners";
import { AdminBannersProvider } from "../../../context/AdminBannersContext";

export default function BannersManagement() {
  return (
    <AdminBannersProvider>
      <div
        className="
          banner-scope
          w-full min-w-0 max-w-[100vw]
          bg-[#faf8ff] text-[#191b23]
          font-['Manrope',system-ui,sans-serif]
        "
      >
        <BannersPageContent />
      </div>
    </AdminBannersProvider>
  );
}

// Backward-compatibility re-exports
export * from "../../../components/Admin/Banners";
export * from "../../../context/AdminBannersContext";