import React from "react";
import {
  FiBookOpen,
  FiCheckCircle,
  FiEye,
  FiHelpCircle,
  FiRefreshCw,
  FiSave,
  FiShield,
} from "react-icons/fi";
import { useAdminLegalFaqs } from "../../../context/AdminLegalFaqContext";

export default function LegalFaqsHeader() {
  const {
    activeTab,
    setActiveTab,
    saveAllChanges,
    resetAllToDefaults,
    setPreviewModalPolicy,
    isDirty,
    saving,
    faqs,
    policies,
  } = useAdminLegalFaqs();

  const faqCount = faqs.length;
  const policyCount = Object.keys(policies).length;

  return (
    <div className="flex flex-col gap-5 mb-6">
      {/* Top Header: Title, Description & Action Buttons */}
      <div className="flex justify-between items-end gap-5 max-md:flex-col max-md:items-stretch max-md:gap-3.5">
        <div>
          <h1 className="text-[30px] max-md:text-[22px] tracking-[-0.02em] font-extrabold leading-[1.2] m-0 text-[#191b23]">
            Legal &amp; FAQs Management
          </h1>
          <p className="m-[6px_0_0] text-[13.5px] max-md:text-xs text-[#424753] font-medium leading-[1.4]">
            Manage customer FAQ catalog and the 5 Legal &amp; Policy Atelier agreements with real-time storefront synchronization.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2.5 max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:w-full shrink-0">
          <button
            type="button"
            onClick={() => setPreviewModalPolicy("terms")}
            className="h-[42px] max-md:h-[38px] rounded-[10px] px-4 max-md:px-2.5 inline-flex items-center justify-center gap-2 text-[13px] max-md:text-xs font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] whitespace-nowrap"
            title="Preview customer atelier modal"
          >
            <FiEye className="text-sm text-[#0056c3]" />
            <span>Atelier View</span>
          </button>

          <button
            type="button"
            onClick={resetAllToDefaults}
            disabled={saving}
            className="h-[42px] max-md:h-[38px] rounded-[10px] px-3.5 max-md:px-2.5 inline-flex items-center justify-center gap-2 text-[13px] max-md:text-xs font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#737785] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-red-50 hover:border-red-300 hover:text-red-700 whitespace-nowrap"
            title="Reset to factory defaults"
          >
            <FiRefreshCw className="text-xs" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={saveAllChanges}
            disabled={saving || !isDirty}
            className="h-[42px] max-md:h-[38px] rounded-[10px] px-5 max-md:px-3 inline-flex items-center justify-center gap-2 text-[13px] max-md:text-xs font-bold cursor-pointer transition-all duration-180 border-0 bg-[#0056c3] text-white shadow-[0_4px_12px_rgba(0,86,195,0.25)] hover:bg-[#004094] disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-[#94a3b8] disabled:shadow-none whitespace-nowrap max-md:col-span-2"
          >
            <FiSave className="text-sm" />
            <span>{saving ? "Saving..." : isDirty ? "Save Changes *" : "Saved"}</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-[14px] bg-white border border-[#e3e1e8] shadow-[0_4px_14px_rgba(0,0,0,0.04)] flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-[10px] bg-[#eff6ff] text-[#0056c3] flex items-center justify-center text-xl shrink-0">
            <FiHelpCircle />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-[#737785] uppercase tracking-wider">
              Total FAQs
            </span>
            <strong className="text-xl font-extrabold text-[#191b23] leading-tight block">
              {faqCount}
            </strong>
          </div>
        </div>

        <div className="p-4 rounded-[14px] bg-white border border-[#e3e1e8] shadow-[0_4px_14px_rgba(0,0,0,0.04)] flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-[10px] bg-[#fff7ed] text-[#ea580c] flex items-center justify-center text-xl shrink-0">
            <FiShield />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-[#737785] uppercase tracking-wider">
              Legal Documents
            </span>
            <strong className="text-xl font-extrabold text-[#191b23] leading-tight block">
              {policyCount} Policies
            </strong>
          </div>
        </div>

        <div className="p-4 rounded-[14px] bg-white border border-[#e3e1e8] shadow-[0_4px_14px_rgba(0,0,0,0.04)] flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-[10px] bg-[#ecfdf5] text-[#16a34a] flex items-center justify-center text-xl shrink-0">
            <FiCheckCircle />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-[#737785] uppercase tracking-wider">
              Compliance Status
            </span>
            <strong className="text-sm font-bold text-[#16a34a] leading-tight block">
              Audited &amp; Active
            </strong>
          </div>
        </div>

        <div className="p-4 rounded-[14px] bg-white border border-[#e3e1e8] shadow-[0_4px_14px_rgba(0,0,0,0.04)] flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-[10px] bg-[#f5f3ff] text-[#7c3aed] flex items-center justify-center text-xl shrink-0">
            <FiBookOpen />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-[#737785] uppercase tracking-wider">
              Customer Surface
            </span>
            <strong className="text-sm font-bold text-[#191b23] leading-tight block truncate">
              /help &amp; Store Footer
            </strong>
          </div>
        </div>
      </div>

      {/* Primary Section Switcher Tabs */}
      <div className="flex border-b border-[#e3e1e8] gap-4 mt-1">
        <button
          type="button"
          onClick={() => setActiveTab("faqs")}
          className={`flex items-center gap-2 pb-3.5 px-1 border-b-2 font-bold text-[13.5px] transition-all cursor-pointer ${
            activeTab === "faqs"
              ? "border-[#0056c3] text-[#0056c3]"
              : "border-transparent text-[#737785] hover:text-[#191b23] hover:border-[#c2c6d5]"
          }`}
        >
          <FiHelpCircle className="text-base" />
          <span>FAQ's Catalog</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
              activeTab === "faqs"
                ? "bg-[#eff6ff] text-[#0056c3]"
                : "bg-[#e3e1e8] text-[#424753]"
            }`}
          >
            {faqCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("policies")}
          className={`flex items-center gap-2 pb-3.5 px-1 border-b-2 font-bold text-[13.5px] transition-all cursor-pointer ${
            activeTab === "policies"
              ? "border-[#0056c3] text-[#0056c3]"
              : "border-transparent text-[#737785] hover:text-[#191b23] hover:border-[#c2c6d5]"
          }`}
        >
          <FiShield className="text-base" />
          <span>Legal &amp; Policy Atelier</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
              activeTab === "policies"
                ? "bg-[#fff7ed] text-[#ea580c]"
                : "bg-[#e3e1e8] text-[#424753]"
            }`}
          >
            5 Policies
          </span>
        </button>
      </div>
    </div>
  );
}
