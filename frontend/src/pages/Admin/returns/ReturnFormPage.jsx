import React from "react";
import { useNavigate } from "react-router-dom";
import ReturnCreateModal from "../../../components/Admin/Returns/ReturnCreateModal";
import { AdminReturnsProvider, useAdminReturns } from "../../../context/AdminReturnsContext";

function ReturnFormPageInner() {
  const navigate = useNavigate();
  const { createReturn, orders } = useAdminReturns();

  return (
    <ReturnCreateModal
      isPage
      orders={orders}
      onClose={() => navigate("/returns")}
      onCreate={async (payload) => {
        await createReturn(payload);
        navigate("/returns");
      }}
    />
  );
}

export default function ReturnFormPage() {
  return (
    <AdminReturnsProvider>
      <ReturnFormPageInner />
    </AdminReturnsProvider>
  );
}
