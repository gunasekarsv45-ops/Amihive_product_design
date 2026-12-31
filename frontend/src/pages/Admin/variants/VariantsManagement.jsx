import React from "react";
import { VariantsPageContent } from "../../../components/Admin/Variants";
import { AdminProductProvider } from "../../../context/AdminProductContext";

function VariantsManagementInner() {
  return (
    <div className="w-full min-w-0 max-w-[100vw] bg-[#faf8ff] text-[#191b23]">
      <VariantsPageContent />
    </div>
  );
}

export default function VariantsManagement() {
  return (
    <AdminProductProvider>
      <VariantsManagementInner />
    </AdminProductProvider>
  );
}
