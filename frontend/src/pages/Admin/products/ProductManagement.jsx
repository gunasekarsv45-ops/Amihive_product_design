
import React from "react";
import { ProductsPageContent } from "../../../components/Admin/Products";
import { AdminProductProvider } from "../../../context/AdminProductContext";

// Products page content
function ProductsManagementInner() {
  return (
    <div className="w-full min-w-0 max-w-[100vw] bg-[#faf8ff] text-[#191b23]">
      <ProductsPageContent />
    </div>
  );
}

export default function ProductsManagement() {
  return (
    <AdminProductProvider>
      <ProductsManagementInner />
    </AdminProductProvider>
  );
}

// Backward-compatibility exports
export * from "../../../components/Admin/Products/ProductsShared";
export * from "../../../context/AdminProductContext";
