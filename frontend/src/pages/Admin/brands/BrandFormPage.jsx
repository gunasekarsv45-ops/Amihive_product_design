import React, { useMemo } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import BrandModal from "../../../components/Admin/Brands/BrandModal";
import { AdminProductProvider, useAdminProducts } from "../../../context/AdminProductContext";

function BrandFormPageInner() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const { brands, createBrand, updateBrand } = useAdminProducts();

  const existingBrand = useMemo(() => {
    if (location.state?.brand) return location.state.brand;
    if (!id) return null;
    return brands.find((b) => String(b.id) === String(id)) || null;
  }, [location.state, id, brands]);

  const handleSave = async (payload) => {
    if (existingBrand?.id || id) {
      await updateBrand(existingBrand?.id || id, payload);
    } else {
      await createBrand(payload);
    }
    navigate("/brands");
  };

  return (
    <BrandModal
      key={existingBrand?.id || id || "new-brand"}
      isPage
      brand={existingBrand}
      onClose={() => navigate("/brands")}
      onSave={handleSave}
    />
  );
}

export default function BrandFormPage() {
  return (
    <AdminProductProvider>
      <BrandFormPageInner />
    </AdminProductProvider>
  );
}
