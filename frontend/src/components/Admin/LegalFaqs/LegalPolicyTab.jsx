import React from "react";
import {
  FiChevronDown,
  FiChevronUp,
  FiPlus,
  FiRefreshCw,
  FiTrash2,
} from "react-icons/fi";
import { useAdminLegalFaqs } from "../../../context/AdminLegalFaqContext";
import { DEFAULT_POLICIES } from "../../../services/Admin/adminLegalFaqService";

const POLICY_LIST = [
  { key: "terms", label: "Terms of Service", tag: "Agreement" },
  { key: "privacy", label: "Privacy Policy", tag: "Data Security" },
  { key: "refund", label: "7-Day Return & Refund", tag: "Inspection" },
  { key: "compliance", label: "Artisan Compliance", tag: "Verification" },
  { key: "about", label: "About Us", tag: "Horology" },
];

export default function LegalPolicyTab() {
  const {
    policies,
    activePolicyKey,
    setActivePolicyKey,
    updatePolicyMetadata,
    updatePolicySection,
    addPolicySection,
    deletePolicySection,
    movePolicySection,
    resetSinglePolicy,
  } = useAdminLegalFaqs();

  const currentPolicy =
    policies[activePolicyKey] || DEFAULT_POLICIES[activePolicyKey];

  return (
    <div className="flex flex-col gap-5">
      {/* Policy Selector Pills Navigation */}
      <div className="bg-white p-4 rounded-[14px] border border-[#e3e1e8] shadow-[0_4px_14px_rgba(0,0,0,0.04)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {POLICY_LIST.map((pol) => {
            const isActive = activePolicyKey === pol.key;
            const polData = policies[pol.key] || DEFAULT_POLICIES[pol.key];

            return (
              <button
                key={pol.key}
                type="button"
                onClick={() => setActivePolicyKey(pol.key)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] text-xs font-bold whitespace-nowrap transition-all duration-180 cursor-pointer border ${
                  isActive
                    ? "bg-[#0056c3] text-white border-[#0056c3] shadow-[0_4px_10px_rgba(0,86,195,0.25)]"
                    : "bg-white text-[#424753] border-[#c2c6d5] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
                }`}
              >
                <span>{pol.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10.5px] font-extrabold ${
                    isActive
                      ? "bg-white/25 text-white"
                      : "bg-[#e3e1e8] text-[#191b23]"
                  }`}
                >
                  {(polData?.sections || []).length} Clauses
                </span>
              </button>
            );
          })}
        </div>

        {/* Action buttons for active policy */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => resetSinglePolicy(activePolicyKey)}
            className="h-[38px] px-3.5 rounded-[10px] border border-[#c2c6d5] text-xs font-bold text-[#737785] bg-white hover:bg-red-50 hover:text-red-700 hover:border-red-300 transition-colors cursor-pointer"
            title="Reset this policy to standard template"
          >
            Reset Template
          </button>
        </div>
      </div>

      {/* Policy Metadata & Header Card */}
      <div className="bg-white rounded-[14px] border border-[#e3e1e8] p-5 shadow-[0_4px_14px_rgba(0,0,0,0.04)] flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#e3e1e8]">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0056c3] bg-[#eff6ff] border border-[#dbeafe] px-2.5 py-0.5 rounded-full inline-block mb-1">
              {currentPolicy.badge || "Legal Document"}
            </span>
            <h2 className="text-xl font-extrabold text-[#191b23] tracking-tight">
              {currentPolicy.title}
            </h2>
            <p className="text-xs text-[#737785] mt-0.5 font-medium">
              {currentPolicy.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-[10.5px] font-bold text-[#737785] uppercase tracking-wider mb-1">
                Version Tag
              </label>
              <input
                type="text"
                value={currentPolicy.version || "1.0"}
                onChange={(e) =>
                  updatePolicyMetadata(activePolicyKey, "version", e.target.value)
                }
                className="w-24 h-[38px] px-2.5 rounded-[8px] border border-[#c2c6d5] text-xs font-bold text-[#191b23] bg-[#faf8ff] focus:bg-white focus:outline-none focus:border-[#0056c3]"
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-[#737785] uppercase tracking-wider mb-1">
                Last Updated Date
              </label>
              <input
                type="text"
                value={currentPolicy.lastUpdated || "October 2026"}
                onChange={(e) =>
                  updatePolicyMetadata(activePolicyKey, "lastUpdated", e.target.value)
                }
                className="w-36 h-[38px] px-2.5 rounded-[8px] border border-[#c2c6d5] text-xs font-bold text-[#191b23] bg-[#faf8ff] focus:bg-white focus:outline-none focus:border-[#0056c3]"
              />
            </div>
          </div>
        </div>

        {/* Document Title & Subtitle inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          <div>
            <label className="block text-xs font-bold text-[#191b23] uppercase tracking-wider mb-1">
              Document Display Title
            </label>
            <input
              type="text"
              value={currentPolicy.title || ""}
              onChange={(e) =>
                updatePolicyMetadata(activePolicyKey, "title", e.target.value)
              }
              className="w-full h-[42px] px-3.5 rounded-[10px] border border-[#c2c6d5] text-xs font-medium text-[#191b23] bg-white focus:outline-none focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#191b23] uppercase tracking-wider mb-1">
              Legal Scope / Subtitle
            </label>
            <input
              type="text"
              value={currentPolicy.subtitle || ""}
              onChange={(e) =>
                updatePolicyMetadata(activePolicyKey, "subtitle", e.target.value)
              }
              className="w-full h-[42px] px-3.5 rounded-[10px] border border-[#c2c6d5] text-xs font-medium text-[#191b23] bg-white focus:outline-none focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
            />
          </div>
        </div>
      </div>

      {/* Clauses / Policy Articles List */}
      <div className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-[#191b23]">
              Document Clauses &amp; Policy Sections
            </h3>
            <p className="text-xs text-[#737785]">
              Add, reorder, or edit the individual articles rendered in the customer modal
            </p>
          </div>
          <button
            type="button"
            onClick={() => addPolicySection(activePolicyKey)}
            className="h-[38px] px-4 rounded-[10px] bg-[#0056c3] hover:bg-[#004094] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-[0_4px_10px_rgba(0,86,195,0.25)]"
          >
            <FiPlus />
            <span>Add New Clause</span>
          </button>
        </div>

        {(currentPolicy.sections || []).map((section, index) => {
          return (
            <div
              key={section.id || index}
              className="bg-white rounded-[14px] border border-[#e3e1e8] p-5 shadow-[0_4px_14px_rgba(0,0,0,0.04)] transition-all hover:border-[#0056c3]/40 flex flex-col gap-3"
            >
              {/* Clause Header Row */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <span className="w-7 h-7 rounded-[8px] bg-[#eff6ff] text-[#0056c3] font-extrabold text-xs flex items-center justify-center shrink-0">
                    {index + 1}
                  </span>
                  <input
                    type="text"
                    value={section.heading || ""}
                    onChange={(e) =>
                      updatePolicySection(
                        activePolicyKey,
                        section.id,
                        "heading",
                        e.target.value
                      )
                    }
                    placeholder="Clause Title (e.g. 1. Atelier Agreement)"
                    className="w-full h-[38px] px-3 rounded-[8px] border border-[#c2c6d5] text-xs font-bold text-[#191b23] bg-[#faf8ff] focus:bg-white focus:outline-none focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
                  />
                </div>

                {/* Reorder and Delete Controls */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => movePolicySection(activePolicyKey, index, -1)}
                    className="p-1.5 rounded-lg text-xs text-[#737785] hover:bg-[#f3f3fe] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    title="Move clause up"
                  >
                    <FiChevronUp />
                  </button>
                  <button
                    type="button"
                    disabled={index === (currentPolicy.sections || []).length - 1}
                    onClick={() => movePolicySection(activePolicyKey, index, 1)}
                    className="p-1.5 rounded-lg text-xs text-[#737785] hover:bg-[#f3f3fe] hover:text-[#0056c3] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    title="Move clause down"
                  >
                    <FiChevronDown />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      deletePolicySection(activePolicyKey, section.id)
                    }
                    className="p-1.5 rounded-lg text-xs text-red-600 hover:bg-red-50 cursor-pointer ml-1"
                    title="Delete clause"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>

              {/* Clause Body Textarea */}
              <div>
                <textarea
                  rows={3}
                  value={section.content || ""}
                  onChange={(e) =>
                    updatePolicySection(
                      activePolicyKey,
                      section.id,
                      "content",
                      e.target.value
                    )
                  }
                  placeholder="Enter detailed legal and operational terms for this clause..."
                  className="w-full p-3.5 rounded-[10px] border border-[#c2c6d5] text-xs font-medium text-[#424753] leading-relaxed bg-[#faf8ff] focus:bg-white focus:outline-none focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 resize-y"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
