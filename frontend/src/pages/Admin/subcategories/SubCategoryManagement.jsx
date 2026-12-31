import React from "react";
import { SubCategoriesPageContent } from "../../../components/Admin/SubCategories";
import { AdminProductProvider } from "../../../context/AdminProductContext";
import { AdminSubCategoryProvider } from "../../../context/AdminSubCategoryContext";

function SubCategoryManagementInner() {
  return (
    <div className="w-full min-w-0 max-w-[100vw] bg-[#faf8ff] text-[#191b23]">
      <SubCategoriesPageContent />
    </div>
  );
}

export default function SubCategoryManagement() {
  return (
    <AdminProductProvider>
      <AdminSubCategoryProvider>
        <SubCategoryManagementInner />
      </AdminSubCategoryProvider>
    </AdminProductProvider>
  );
}
