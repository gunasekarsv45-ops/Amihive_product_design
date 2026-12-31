
import React from "react";
import { SegmentsPageContent } from "../../../components/Admin/Segments";
import { AdminSegmentsProvider } from "../../../context/AdminSegmentsContext";

export default function SegmentsManagement() {
  return (
    <AdminSegmentsProvider>
      <div className="segments-scope w-full max-w-[100vw] max-md:overflow-x-clip bg-[#faf8ff] text-[#191b23] font-['Manrope',system-ui,sans-serif]">
        <SegmentsPageContent />
      </div>
    </AdminSegmentsProvider>
  );
}

// Backward-compatibility re-exports
export * from "../../../components/Admin/Segments";
