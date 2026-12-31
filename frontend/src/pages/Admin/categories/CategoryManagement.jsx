import React from "react";
import { CategoriesPageContent } from "../../../components/Admin/Categories";
import { AdminProductProvider } from "../../../context/AdminProductContext";

function CategoryManagementInner() {
  return (
    <div className="w-full min-w-0 max-w-[100vw] bg-[#faf8ff] text-[#191b23]">
      <CategoriesPageContent />
    </div>
  );
}

export default function CategoryManagement() {
  return (
    <AdminProductProvider>
      <CategoryManagementInner />
    </AdminProductProvider>
  );
}
