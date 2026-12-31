import React from "react";
import { FiSearch, FiFilter, FiDownload } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import { SEGMENT_TABS, SEGMENT_STATUS_OPTIONS, SEGMENT_TYPE_OPTIONS } from "./SegmentsShared";

export default function SegmentsFilters({
  tab,
  setTab,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  typeFilter,
  setTypeFilter,
  onApplyFilters = () => {},
  onExport = () => {},
  tabs = SEGMENT_TABS,
}) {
  return (
    <>
      <div className="h-12 border-b border-[#edf0f6] flex items-end px-3.5 max-[650px]:px-1.5 gap-1 max-[650px]:gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map(([tabName, count]) => {
          const isActive = tab === tabName;
          return (
            <button
              type="button"
              key={tabName}
              className={`h-12 border-0 bg-transparent px-3.5 max-[650px]:px-2.5 text-xs max-[650px]:text-[11.5px] font-extrabold relative whitespace-nowrap cursor-pointer transition-colors duration-200 inline-flex items-center ${
                isActive
                  ? "text-[#0056c3] after:content-[''] after:absolute after:bottom-0 after:left-2 after:right-2 after:h-[2px] after:bg-[#0056c3]"
                  : "text-[#47516b] hover:text-[#10172f]"
              }`}
              onClick={() => setTab(tabName)}
            >
              {tabName}{" "}
              <b
                className={`ml-1.5 rounded-full px-2 py-0.5 text-[10.5px] font-bold transition-all duration-200 ${
                  isActive ? "bg-[#e7efff] text-[#0056c3]" : "bg-[#ededf8] text-[#424753]"
                }`}
              >
                {count}
              </b>
            </button>
          );
        })}
      </div>

      <div className="p-[12px_14px] max-[650px]:p-[10px_12px] flex items-center gap-2 border-b border-[#edf0f6] flex-wrap max-[650px]:grid max-[650px]:grid-cols-2 max-[650px]:gap-2 max-[650px]:w-full box-border relative z-30 [&:has([data-dropdown-open='true'])]:!z-[999999]">
        <div className="h-[38px] min-w-[220px] flex-1 max-w-[320px] border border-[#dfe4ef] rounded-lg flex items-center gap-2 px-[11px] bg-white max-[650px]:col-span-full max-[650px]:w-full max-[650px]:max-w-none box-border">
          <FiSearch size={15} color="#667085" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search segments by name..."
            className="border-0 outline-none min-w-0 flex-1 text-xs font-semibold bg-transparent text-[#10172f] placeholder-[#667085]"
          />
        </div>

        <MasterDropdown
          options={SEGMENT_STATUS_OPTIONS}
          value={statusFilter}
          onChange={setStatusFilter}
          className="max-[650px]:w-full max-[650px]:min-w-0 max-[650px]:block box-border"
        />

        <MasterDropdown
          options={SEGMENT_TYPE_OPTIONS}
          value={typeFilter}
          onChange={setTypeFilter}
          className="max-[650px]:w-full max-[650px]:min-w-0 max-[650px]:block box-border"
        />

        <button
          type="button"
          className="h-[34px] border border-[#dfe4ef] bg-white rounded-lg px-3 inline-flex items-center gap-[7px] text-xs font-extrabold text-[#191b23] cursor-pointer transition-all duration-200 hover:bg-[#fff5f0] hover:border-[#fd661d] hover:text-[#fd661d] hover:-translate-y-px max-[650px]:w-full max-[650px]:min-w-0 max-[650px]:h-[38px] max-[650px]:px-2.5 max-[650px]:text-[11.5px] max-[650px]:justify-center box-border"
          onClick={onApplyFilters}
        >
          <FiFilter size={14} /> Filters
        </button>

        <div className="flex-1 max-[650px]:hidden" />

        <button
          type="button"
          className="h-[34px] border border-[#dfe4ef] bg-white rounded-lg px-3 inline-flex items-center gap-[7px] text-xs font-extrabold text-[#191b23] cursor-pointer transition-all duration-200 hover:bg-[#fff5f0] hover:border-[#fd661d] hover:text-[#fd661d] hover:-translate-y-px max-[650px]:w-full max-[650px]:min-w-0 max-[650px]:h-[38px] max-[650px]:px-2.5 max-[650px]:text-[11.5px] max-[650px]:justify-center box-border"
          onClick={onExport}
        >
          <FiDownload size={14} /> Export
        </button>
      </div>
    </>
  );
}
