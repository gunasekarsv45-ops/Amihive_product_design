
import React from "react";
import { InventoryPageContent } from "../../../components/Admin/Inventory";
import { AdminInventoryProvider } from "../../../context/AdminInventoryContext";

export default function InventoryManagement() {
  return (
    <AdminInventoryProvider>
      <div
        className="
          inventory-scope
          w-full min-w-0 max-w-[100vw]
          bg-[#faf8ff] text-[#191b23]
          font-['Manrope',system-ui,sans-serif]
        "
      >
        <InventoryPageContent />
      </div>
    </AdminInventoryProvider>
  );
}

// Backward-compatibility exports
export * from "../../../components/Admin/Inventory/InventoryShared";
