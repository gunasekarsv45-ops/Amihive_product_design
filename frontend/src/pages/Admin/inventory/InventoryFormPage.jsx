import React, { useMemo } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import {
  AdminInventoryProvider,
  useAdminInventory,
} from "../../../context/AdminInventoryContext";
import InventoryProductModal from "../../../components/Admin/Inventory/InventoryProductModal";
import VendorModal from "../../../components/Admin/Inventory/Vendors/VendorModal";
import POCreateModal from "../../../components/Admin/Inventory/PurchaseOrders/POCreateModal";

function InventoryFormPageInner({ mode = "product" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  // Determine active form: prop mode takes priority, followed by query param or location state
  const activeMode =
    mode !== "product"
      ? mode
      : searchParams.get("tab") ||
        (searchParams.get("type") === "vendor"
          ? "vendor"
          : searchParams.get("type") === "po"
          ? "po"
          : location.state?.tab || "product");

  const {
    inventory,
    vendors,
    addInventoryItem,
    createVendor,
    createPurchaseOrderWorkflow,
    showToast,
  } = useAdminInventory();

  // Dynamically extract unique categories and warehouses from loaded inventory
  const dynamicCategories = useMemo(() => {
    const set = new Set(inventory.map((x) => x.category).filter(Boolean));
    return ["All Categories", ...Array.from(set)];
  }, [inventory]);

  const dynamicWarehouses = useMemo(() => {
    const set = new Set(inventory.map((x) => x.warehouse).filter(Boolean));
    return ["All Warehouses", ...Array.from(set)];
  }, [inventory]);

  const handleSaveProduct = async (productData) => {
    try {
      if (addInventoryItem) {
        await addInventoryItem(productData);
      }
      navigate("/inventory", { state: { mainTab: "products" } });
    } catch (err) {
      console.error("Failed to add inventory product:", err);
      showToast?.(err?.message || "Failed to add inventory product", "error");
    }
  };

  const handleSaveVendor = async (vendorData) => {
    try {
      if (createVendor) {
        await createVendor(vendorData);
      }
      navigate("/inventory", { state: { mainTab: "vendors" } });
    } catch (err) {
      console.error("Failed to create vendor:", err);
      showToast?.(err?.message || "Failed to create vendor", "error");
    }
  };

  const handleCreatePO = async (poData) => {
    try {
      if (createPurchaseOrderWorkflow) {
        await createPurchaseOrderWorkflow(poData);
      }
      navigate("/inventory", { state: { mainTab: "purchase_orders" } });
    } catch (err) {
      console.error("Failed to create purchase order:", err);
      showToast?.(err?.message || "Failed to create purchase order", "error");
    }
  };

  if (activeMode === "vendor") {
    return (
      <VendorModal
        isPage
        vendor={null}
        onClose={() => navigate("/inventory", { state: { mainTab: "vendors" } })}
        onSave={handleSaveVendor}
      />
    );
  }

  if (activeMode === "po") {
    return (
      <POCreateModal
        isPage
        vendors={vendors}
        products={inventory}
        onClose={() =>
          navigate("/inventory", { state: { mainTab: "purchase_orders" } })
        }
        onCreate={handleCreatePO}
      />
    );
  }

  return (
    <InventoryProductModal
      isPage
      categories={dynamicCategories}
      warehouses={dynamicWarehouses}
      vendors={vendors}
      onClose={() => navigate("/inventory", { state: { mainTab: "products" } })}
      onCreate={handleSaveProduct}
    />
  );
}

export default function InventoryFormPage({ mode = "product" }) {
  return (
    <AdminInventoryProvider>
      <InventoryFormPageInner mode={mode} />
    </AdminInventoryProvider>
  );
}
