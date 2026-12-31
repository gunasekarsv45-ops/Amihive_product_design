
import React from "react";
import { CouponsPageContent } from "../../../components/Admin/Coupons";
import { AdminCouponsProvider } from "../../../context/AdminCouponsContext";

export default function CouponsManagement() {
  return (
    <AdminCouponsProvider>
      <div
        className="
          coupons-scope
          w-full min-w-0 max-w-[100vw]
          bg-[#faf8ff] text-[#191b23]
          font-['Manrope',system-ui,sans-serif]
        "
      >
        <CouponsPageContent />
      </div>
    </AdminCouponsProvider>
  );
}

// Backward-compatibility re-exports
export * from "../../../components/Admin/Coupons";
