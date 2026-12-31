import React from "react";
import { useNavigate } from "react-router-dom";
import OrderCreateModal from "../../../components/Admin/Orders/OrderCreateModal";
import { AdminOrdersProvider, useAdminOrders } from "../../../context/AdminOrdersContext";

function OrderFormPageInner() {
  const navigate = useNavigate();
  // NOTE: the context exposes `products` (the old code read a non-existent
  // `productCatalog`, which left the product dropdown empty).
  const { createOrder, products, customers } = useAdminOrders();

  // Leaves the page ONLY after a real success. On failure createOrder rejects,
  // OrderCreateModal shows the error and the admin stays on the form.
  const handleCreate = (payload) =>
    createOrder(payload).then((created) => {
      const orderNum = created?.orderNumber || created?.id;
      navigate("/orders", {
        state: {
          toast: {
            title: orderNum
              ? `Order #${String(orderNum).replace(/^#/, "")} created successfully`
              : "Order created successfully",
            message: "The new order is now in the Orders list.",
          },
        },
      });
      return created;
    });

  return (
    <OrderCreateModal
      isPage
      productCatalog={products}
      customers={customers}
      onClose={() => navigate("/orders")}
      onCreate={handleCreate}
    />
  );
}

export default function OrderFormPage() {
  return (
    <AdminOrdersProvider>
      <OrderFormPageInner />
    </AdminOrdersProvider>
  );
}