
import React from "react";
import {
  IntegrationsPageContent,
  AdminIntegrationsProvider,
} from "../../../components/Admin/Integrations";

export default function IntegrationManagement() {
  return (
    <div className="min-h-screen bg-[#faf8ff] text-[#10172f] font-['Manrope',Inter,ui-sans-serif,system-ui,sans-serif]">
      <AdminIntegrationsProvider>
        <IntegrationsPageContent />
      </AdminIntegrationsProvider>
    </div>
  );
}

// Re-export components and datasets for backwards compatibility
export * from "../../../components/Admin/Integrations";
