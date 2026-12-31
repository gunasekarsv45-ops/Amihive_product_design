
import React from "react";
import { OrdersPageContent } from "../../../components/Admin/Orders";
import { AdminOrdersProvider } from "../../../context/AdminOrdersContext";

// Orders page content
function OrdersManagementInner() {
  return (
    <div className="w-full min-w-0 max-w-[100vw] bg-[#faf8ff] text-[#191b23]">
      <OrdersPageContent />
    </div>
  );
}

export default function OrdersManagement() {
  return (
    <AdminOrdersProvider>
      <OrdersManagementInner />
    </AdminOrdersProvider>
  );
}
