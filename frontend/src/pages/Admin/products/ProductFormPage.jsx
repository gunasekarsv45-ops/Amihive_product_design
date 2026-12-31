import React, { useMemo } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import ProductModal from "../../../components/Admin/Products/ProductModal";
import { AdminProductProvider, useAdminProducts } from "../../../context/AdminProductContext";
import { buildCategoryTaxonomy, buildCatalogPathTaxonomy } from "../../../components/Admin/Products/ProductsShared";

function ProductFormPageInner() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const { products, categories, subcategories, createProduct, updateProduct } = useAdminProducts();

  const existingProduct = useMemo(() => {
    if (location.state?.product) return location.state.product;
    if (!id) return null;
    return products.find((p) => String(p.id) === String(id)) || null;
  }, [location.state, id, products]);

  const categoryTaxonomy = useMemo(
    () => buildCategoryTaxonomy(categories, subcategories),
    [categories, subcategories]
  );
  const catalogPathTaxonomy = useMemo(
    () => buildCatalogPathTaxonomy(categories, subcategories),
    [categories, subcategories]
  );

  const handleSave = async (payload) => {
    try {
      if (existingProduct?.id || id) {
        await updateProduct(existingProduct?.id || id, payload);
      } else {
        await createProduct(payload);
      }
      navigate("/products");
    } catch (err) {
      console.error("Save product failed:", err);
      throw err;
    }
  };

  return (
    <ProductModal
      key={existingProduct?.id || id || "new-product"}
      isPage
      product={existingProduct}
      categoryTaxonomy={categoryTaxonomy}
      catalogPathTaxonomy={catalogPathTaxonomy}
      onClose={() => navigate("/products")}
      onSave={handleSave}
    />
  );
}

export default function ProductFormPage() {
  return (
    <AdminProductProvider>
      <ProductFormPageInner />
    </AdminProductProvider>
  );
}
