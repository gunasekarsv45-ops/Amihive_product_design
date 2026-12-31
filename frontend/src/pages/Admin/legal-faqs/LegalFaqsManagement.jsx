
import React from "react";
import { LegalFaqsPageContent } from "../../../components/Admin/LegalFaqs";
import {
  AdminLegalFaqProvider,
  useAdminLegalFaqs,
} from "../../../context/AdminLegalFaqContext";

export default function LegalFaqsManagement() {
  return (
    <AdminLegalFaqProvider>
      <div className="legal-faqs-scope w-full max-w-[100vw] max-md:overflow-x-clip bg-[#faf8ff] text-[#191b23] font-['Manrope',system-ui,sans-serif]">
        <LegalFaqsPageContent />
      </div>
    </AdminLegalFaqProvider>
  );
}

export * from "../../../components/Admin/LegalFaqs";
export { AdminLegalFaqProvider, useAdminLegalFaqs };
