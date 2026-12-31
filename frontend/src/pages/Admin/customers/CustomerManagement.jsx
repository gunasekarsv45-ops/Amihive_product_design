
import React from "react";
import { CustomersPageContent, customersStyles } from "../../../components/Admin/Customers";
import { AdminCustomersProvider } from "../../../context/AdminCustomersContext";

export default function CustomerManagement() {
  return (
    <AdminCustomersProvider>
      <div
        className="
          w-full min-w-0 max-w-[100vw]
          max-md:overflow-x-clip
          min-h-screen
          bg-[#faf8ff] text-[#191b23]
          font-['Manrope',system-ui,sans-serif]
        "
      >
        

        <CustomersPageContent />
      </div>
    </AdminCustomersProvider>
  );
}

// Backward-compatibility re-exports
export * from "../../../components/Admin/Customers";
