import React from "react";
import { BrandsPageContent } from "../../../components/Admin/Brands";
import { AdminProductProvider } from "../../../context/AdminProductContext";

function BrandsManagementInner() {
  return (
    <div className="w-full min-w-0 max-w-[100vw] bg-[#faf8ff] text-[#191b23]">
      <BrandsPageContent />
    </div>
  );
}

export default function BrandsManagement() {
  return (
    <AdminProductProvider>
      <BrandsManagementInner />
    </AdminProductProvider>
  );
}
