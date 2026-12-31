import React, { useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import AddCategoryModal from "../../../components/Admin/Products/AddCategoryModal";
import AddSubCategoryModal from "../../../components/Admin/Products/AddSubCategoryModal";
import { AdminProductProvider, useAdminProducts } from "../../../context/AdminProductContext";
import { buildCategoryTaxonomy, buildCatalogPathTaxonomy } from "../../../components/Admin/Products/ProductsShared";

function CategoryFormPageInner({ mode = "category" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { categories, subcategories, createCategory, createSubcategory } = useAdminProducts();

  const categoryTaxonomy = useMemo(
    () => buildCategoryTaxonomy(categories, subcategories),
    [categories, subcategories]
  );
  const catalogPathTaxonomy = useMemo(
    () => buildCatalogPathTaxonomy(categories, subcategories),
    [categories, subcategories]
  );

  const defaultParent = location.state?.parentCat || "";

  const handleSaveCategory = async ({
    categoryName,
    catalogSection,
    description,
    badgeTag = "Active",
    status = "Active",
    imageUrl = "",
    addToShowcase = true,
    showcaseStatus = "Published",
    showcaseDescription = "",
    sortOrder = 1,
  }) => {
    await createCategory({
      name: categoryName,
      description: description || catalogSection || "",
      catalogSection: catalogSection || "General",
      badgeTag: badgeTag || "Active",
      status: status || "Active",
      active: status !== "Archived",
      imageUrl: imageUrl || "",
      addToShowcase,
      showcaseStatus,
      showcaseDescription: showcaseDescription || description || "",
      sortOrder: Number(sortOrder) || 1,
    });
    navigate("/categories");
  };

  const handleSaveSubCategory = async ({
    parentCat,
    subCat,
    catalogSection,
    catalogSubPath,
    description,
  }) => {
    const parentObj = categories.find((c) => c.name === parentCat);
    const parentId = parentObj?.id || 1;

    await createSubcategory(parentId, {
      name: subCat,
      catalogSection: catalogSection || "Clothing",
      catalogSubPath: catalogSubPath || subCat,
      description: description || "",
    });
    navigate("/categories");
  };

  if (mode === "subcategory") {
    return (
      <AddSubCategoryModal
        isPage
        categoryTaxonomy={categoryTaxonomy}
        catalogPathTaxonomy={catalogPathTaxonomy}
        defaultParent={defaultParent}
        onClose={() => navigate("/categories")}
        onSave={handleSaveSubCategory}
      />
    );
  }

  return (
    <AddCategoryModal
      isPage
      catalogPathTaxonomy={catalogPathTaxonomy}
      onClose={() => navigate("/categories")}
      onSave={handleSaveCategory}
    />
  );
}

export default function CategoryFormPage({ mode = "category" }) {
  return (
    <AdminProductProvider>
      <CategoryFormPageInner mode={mode} />
    </AdminProductProvider>
  );
}
