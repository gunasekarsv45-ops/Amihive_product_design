
import React from "react";
import { ReturnsPageContent } from "../../../components/Admin/Returns";
import { AdminReturnsProvider } from "../../../context/AdminReturnsContext";

export default function ReturnsManagement() {
  return (
    <AdminReturnsProvider>
      <div className="w-full max-w-[100vw] max-md:overflow-x-clip bg-[#faf8ff] text-[#191b23]">
        <ReturnsPageContent />
      </div>
    </AdminReturnsProvider>
  );
}
