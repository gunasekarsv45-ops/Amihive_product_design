import React, { useMemo } from "react";
import { FiFilter, FiSearch } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";

export function IntegrationTabs({ active, onChange, counts }) {
  const tabs = [
    { label: "All", count: counts?.all ?? 0 },
    { label: "Active", count: counts?.active ?? 0 },
    { label: "Inactive", count: counts?.inactive ?? 0 },
    { label: "Failed", count: counts?.failed ?? 0 },
  ];

  return (
    <div className="flex gap-0.5 overflow-x-auto px-2.5 border-b border-[#ededf8] bg-white [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {tabs.map((tab) => {
        const isActive = active === tab.label;
        return (
          <button
            key={tab.label}
            type="button"
            className={`h-11 border-0 bg-transparent px-3 text-xs font-extrabold relative whitespace-nowrap cursor-pointer inline-flex items-center transition-colors duration-150 ${
              isActive
                ? "text-[#0056c3] after:content-[''] after:absolute after:left-2 after:right-2 after:bottom-0 after:h-0.5 after:bg-[#0056c3]"
                : "text-[#191b23] hover:text-[#0056c3]"
            }`}
            onClick={() => onChange(tab.label)}
          >
            {tab.label}
            <b
              className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                isActive ? "bg-[#e7efff] text-[#004094]" : "bg-[#ededf8] text-[#191b23]"
              }`}
            >
              {tab.count}
            </b>
          </button>
        );
      })}
    </div>
  );
}

export function IntegrationFilters({
  category,
  setCategory,
  search,
  setSearch,
  failedOnly,
  setFailedOnly,
  categories,
  onToast,
}) {
  const categoryOptions = useMemo(
    () => [
      { value: "All Categories", label: "All Categories" },
      ...categories.map((c) => ({ value: c, label: c })),
    ],
    [categories]
  );

  return (
    <div className="p-3 flex items-center gap-2 flex-wrap border-b border-[#ededf8] bg-white max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:w-full">
      <label className="h-[38px] border border-[#c2c6d5] rounded-lg bg-white flex items-center gap-2 px-2.5 text-xs font-extrabold text-[#191b23] flex-1 max-w-[320px] max-md:max-w-full max-md:col-span-2 transition-all duration-180 focus-within:border-[#0056c3] focus-within:shadow-[0_0_0_3px_rgba(0,86,195,0.1)]">
        <FiSearch style={{ fontSize: 14, color: "#667085", flexShrink: 0 }} />
        <input
          className="border-0 outline-none w-full bg-transparent text-xs font-extrabold text-[#191b23] placeholder:text-[#667085] placeholder:font-normal"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search integrations..."
        />
      </label>

      <MasterDropdown
        value={category}
        onChange={(val) => setCategory(val)}
        options={categoryOptions}
      />

      <button
        className={`h-[38px] border border-[#c2c6d5] bg-white rounded-lg px-3 flex items-center justify-center gap-[7px] text-xs font-extrabold text-[#191b23] cursor-pointer transition-all duration-180 hover:bg-[#f8f9fe] hover:border-[#0056c3] max-md:w-full ${
          failedOnly ? "!border-[#e5484d] !text-[#e5484d] !bg-[#fff8f9]" : ""
        }`}
        type="button"
        onClick={() => {
          setFailedOnly((v) => !v);
          if (onToast)
            onToast(
              !failedOnly
                ? "Filter active: Showing failed integrations."
                : "Filter reset: Showing all."
            );
        }}
      >
        <FiFilter /> Filters
      </button>
    </div>
  );
}

export default function IntegrationsFiltersGroup(props) {
  return (
    <>
      <IntegrationTabs
        active={props.activeTab}
        onChange={props.onTabChange}
        counts={props.counts}
      />
      <IntegrationFilters {...props} />
    </>
  );
}
