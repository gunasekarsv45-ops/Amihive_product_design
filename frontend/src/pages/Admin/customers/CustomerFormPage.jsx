import React, { useMemo } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import CustomerAddModal from "../../../components/Admin/Customers/CustomerAddModal";
import CustomerEditModal from "../../../components/Admin/Customers/CustomerEditModal";
import { AdminCustomersProvider, useAdminCustomers } from "../../../context/AdminCustomersContext";

function CustomerFormPageInner({ mode = "add" }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const { customers, createCustomer, updateCustomer } = useAdminCustomers();

  const existingCustomer = useMemo(() => {
    if (location.state?.customer) return location.state.customer;
    if (!id) return null;
    return customers.find((c) => String(c.id) === String(id)) || null;
  }, [location.state, id, customers]);

  if (mode === "edit" || id) {
    return (
      <CustomerEditModal
        key={existingCustomer?.id || id || "edit-customer"}
        isPage
        customer={existingCustomer}
        onClose={() => navigate("/customers")}
        onSave={async (payload, status) => {
          await updateCustomer(existingCustomer?.id || id, payload, status);
          navigate("/customers");
        }}
      />
    );
  }

  return (
    <CustomerAddModal
      isPage
      onClose={() => navigate("/customers")}
      onAdd={async (payload) => {
        await createCustomer(payload);
        navigate("/customers");
      }}
    />
  );
}

export default function CustomerFormPage({ mode = "add" }) {
  return (
    <AdminCustomersProvider>
      <CustomerFormPageInner mode={mode} />
    </AdminCustomersProvider>
  );
}
