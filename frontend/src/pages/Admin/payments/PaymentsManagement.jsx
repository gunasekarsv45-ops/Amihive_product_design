
import React from "react";
import { PaymentsPageContent } from "../../../components/Admin/Payments";
import { AdminPaymentsProvider } from "../../../context/AdminPaymentsContext";

export default function PaymentsManagement() {
  return (
    <AdminPaymentsProvider>
      <div className="payments-scope w-full max-w-[100vw] max-md:overflow-x-clip bg-[#faf8ff] text-[#191b23] font-['Manrope',system-ui,sans-serif]">
        <PaymentsPageContent />
      </div>
    </AdminPaymentsProvider>
  );
}

// Backward-compatibility re-exports
export * from "../../../components/Admin/Payments";
export * from "../../../context/AdminPaymentsContext";
