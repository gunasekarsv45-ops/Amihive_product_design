import React from "react";
import LegalFaqsHeader from "./LegalFaqsHeader";
import FaqManagementTab from "./FaqManagementTab";
import LegalPolicyTab from "./LegalPolicyTab";
import { useAdminLegalFaqs } from "../../../context/AdminLegalFaqContext";
import { DEFAULT_POLICIES } from "../../../services/Admin/adminLegalFaqService";
import { FiCheck, FiX } from "react-icons/fi";

function HorologyShieldIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-[#123B3A]"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <circle cx="12" cy="11" r="3" />
    </svg>
  );
}

export default function LegalFaqsPageContent() {
  const {
    activeTab,
    loading,
    toastMessage,
    previewModalPolicy,
    setPreviewModalPolicy,
    policies,
    storeInfo,
  } = useAdminLegalFaqs();

  if (loading) {
    return (
      <div className="p-6 sm:p-8 space-y-6 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-7 w-48 bg-[#0056c3]/15 rounded-lg" />
            <div className="h-4 w-72 bg-[#737785]/15 rounded" />
          </div>
          <div className="h-10 w-28 bg-[#0056c3]/15 rounded-xl" />
        </div>
        <div className="flex gap-2 border-b border-[#e3e1e8] pb-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-9 w-28 bg-[#0056c3]/10 rounded-lg" />
          ))}
        </div>
        <div className="bg-white rounded-2xl border border-[#e3e1e8] p-6 space-y-4">
          <div className="h-5 w-40 bg-[#0056c3]/15 rounded" />
          <div className="h-32 w-full bg-[#f4f3fa] rounded-xl border border-[#e3e1e8]" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-[1360px] mx-auto w-full">
      <LegalFaqsHeader />

      {activeTab === "faqs" ? <FaqManagementTab /> : <LegalPolicyTab />}

      {/* Customer Legal & Policy Atelier Preview Modal (EXACT Customer-side UI/UX & Colour Palette) */}
      {previewModalPolicy && (
        <div
          className="modal-backdrop fixed inset-0 z-[9999] bg-[#123b3a]/45 backdrop-blur-[6px] flex items-center justify-center p-3 sm:p-4 animate-fade-in"
          onClick={() => setPreviewModalPolicy(null)}
        >
          <div
            className="modal w-full max-w-[620px] animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <article className="modal-container max-h-[85vh] sm:max-h-[600px] w-full mx-auto bg-white rounded-[22px] overflow-hidden flex flex-col shadow-[0_24px_50px_rgba(18,59,58,0.22)] border border-[#123b3a]/[0.1]">
              {/* MODAL HEADER - Customer Atelier Style */}
              <header className="modal-container-header pt-4 px-6 pb-3 border-b border-[#E2EBE8] flex flex-col gap-3 bg-[#FBFBFA] shrink-0">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2.5 font-extrabold text-[1.05rem] text-[#123B3A] tracking-[-0.01em]">
                    <HorologyShieldIcon />
                    <span>Legal &amp; Policy Atelier</span>
                  </span>
                  <button
                    className="p-1.5 border-0 bg-transparent rounded-lg text-[#707776] hover:bg-[#E2EBE8] hover:text-[#123B3A] cursor-pointer transition-colors"
                    onClick={() => setPreviewModalPolicy(null)}
                    type="button"
                    aria-label="Close modal"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 10.586l4.95-4.95 1.414 1.414-4.95 4.95 4.95 4.95-1.414 1.414-4.95-4.95-4.95 4.95-1.414-1.414 4.95-4.95-4.95-4.95L7.05 5.636z" />
                    </svg>
                  </button>
                </div>

                {/* POLICY TAB SELECTOR PILLS - Customer Atelier Style */}
                <nav className="flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden text-[12px] font-bold">
                  {[
                    { key: "terms", label: "Terms of Service" },
                    { key: "privacy", label: "Privacy Policy" },
                    { key: "refund", label: "7-Day Return & Refund" },
                    { key: "compliance", label: "Artisan Compliance" },
                    { key: "about", label: "About Us" },
                  ].map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setPreviewModalPolicy(item.key)}
                      className={`py-1.5 px-3 rounded-lg cursor-pointer whitespace-nowrap transition-all border ${
                        previewModalPolicy === item.key
                          ? "bg-[#123B3A] text-white border-[#123B3A] shadow-sm"
                          : "bg-white text-[#5F6B69] border-[#E2EBE8] hover:bg-[#F2F7F5] hover:text-[#123B3A]"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </nav>
              </header>

              {/* MODAL CONTENT SECTION - Customer Atelier Typography & Scrollbar */}
              <section className="modal-container-body pt-5 px-6 pb-6 overflow-y-auto text-[#424753] text-[0.875rem] leading-[1.68] [&::-webkit-scrollbar]:w-[6px] [&::-webkit-scrollbar-track]:bg-[#f7f6f2] [&::-webkit-scrollbar-thumb]:bg-[#c7a66a] [&::-webkit-scrollbar-thumb]:rounded-[4px] [&_h4]:font-bold [&_h4]:text-[#123b3a] [&_h4]:text-[0.95rem] [&_h4]:mt-4 [&_h4]:mb-1.5 [&_p]:mt-0 [&_p]:mb-2.5">
                {(() => {
                  const pol =
                    policies[previewModalPolicy] ||
                    DEFAULT_POLICIES[previewModalPolicy];
                  return (
                    <div>
                      <div className="mb-4 pb-3 border-b border-[#E2EBE8]">
                        <h3 className="text-[18px] font-extrabold text-[#123B3A] mb-1">
                          {pol?.title}
                        </h3>
                        <p className="text-[12px] text-[#707776]">
                          Last updated: {pol?.lastUpdated} · Version: {pol?.version} · Governing Entity: {storeInfo.storeName}
                        </p>
                      </div>

                      {(pol?.sections || []).map((sec, idx) => (
                        <div key={sec.id || idx}>
                          <h4>{sec.heading}</h4>
                          <p>{sec.content}</p>
                        </div>
                      ))}

                      {/* ContactLine - Customer Atelier Standard */}
                      <div className="mt-5 p-3.5 bg-[#F2F7F5] border border-[#B7D6CE] rounded-xl text-[12px] text-[#123B3A]">
                        <div className="font-bold mb-1 flex items-center gap-1.5">
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 16v-4" />
                            <path d="M12 8h.01" />
                          </svg>
                          <span>Questions or Inquiries? Contact {storeInfo.storeName} Concierge Desk:</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#424753]">
                          <span>
                            Email: <strong className="text-[#123B3A]">{storeInfo.supportEmail}</strong>
                          </span>
                          <span>
                            Phone: <strong className="text-[#123B3A]">{storeInfo.phoneNumber}</strong>
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </section>

              {/* MODAL FOOTER - Customer Atelier Style */}
              <footer className="py-3 px-6 border-t border-[#E2EBE8] bg-[#FBFBFA] flex items-center justify-between shrink-0">
                <span className="text-[11.5px] text-[#707776] hidden sm:inline">
                  Secure encrypted protocol · {storeInfo.storeName}
                </span>
                <div className="flex items-center gap-2.5 ml-auto">
                  <button
                    className="py-2 px-4 rounded-xl bg-[#F7F6F2] border border-[#DDE9E4] font-bold text-[12.5px] text-[#707776] hover:bg-[#E2EBE8] hover:text-[#171B1B] cursor-pointer transition-colors"
                    type="button"
                    onClick={() => setPreviewModalPolicy(null)}
                  >
                    Close
                  </button>
                  <button
                    className="py-2 px-5 rounded-xl bg-[#123B3A] border-0 font-bold text-[12.5px] text-white shadow-[0_4px_12px_rgba(18,59,58,0.2)] hover:bg-[#194E4D] cursor-pointer transition-colors"
                    type="button"
                    onClick={() => setPreviewModalPolicy(null)}
                  >
                    I Acknowledge
                  </button>
                </div>
              </footer>
            </article>
          </div>
        </div>
      )}

      {/* Admin Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[99999] bg-[#191b23] text-white px-4 py-3 rounded-[10px] shadow-2xl text-xs font-semibold flex items-center gap-2.5 animate-fade-in border border-white/10">
          <FiCheck className="text-base text-[#22c55e]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
