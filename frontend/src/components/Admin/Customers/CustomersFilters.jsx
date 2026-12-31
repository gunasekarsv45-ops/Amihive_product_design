import React from "react";
import { FiSearch, FiFilter, FiDownload } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import MasterDatePicker from "../Universal/MasterDatePicker";
import { CUSTOMER_TABS, SEGMENT_OPTIONS, STATUS_OPTIONS } from "./CustomersShared";

export default function CustomersFilters({
  tab,
  setTab,
  search,
  setSearch,
  segment,
  setSegment,
  status,
  setStatus,
  dateFilter,
  setDateFilter,
  onApplyFilters = () => {},
  onExport = () => {},
  tabs = CUSTOMER_TABS,
}) {
  return (
    <>
      <div className="flex gap-0.5 overflow-x-auto px-2.5 border-b border-[#ededf8] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map(([x, count]) => (
          <button
            type="button"
            className={`relative h-11 border-0 bg-transparent px-3 text-xs font-extrabold whitespace-nowrap cursor-pointer inline-flex items-center transition-colors duration-150 ${
              tab === x
                ? "text-[#0056c3] after:content-[''] after:absolute after:left-2 after:right-2 after:bottom-0 after:h-[2px] after:bg-[#0056c3]"
                : "text-[#10172f] hover:text-[#0056c3]"
            }`}
            key={x}
            onClick={() => setTab(x)}
          >
            {x}{" "}
            <b
              className={`ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold transition-colors duration-150 ${
                tab === x ? "bg-[#e7efff] text-[#0056c3]" : "bg-[#ededf8] text-[#191b23]"
              }`}
            >
              {count.toLocaleString("en-IN")}
            </b>
          </button>
        ))}
      </div>

      <div className="p-3 flex items-center gap-2 flex-wrap border-b border-[#ededf8] relative z-30 [&:has([data-dropdown-open='true'])]:!z-[999999] max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:p-2.5 max-md:w-full">
        <label className="h-[38px] border border-[#c2c6d5] focus-within:border-[#0056c3] rounded-lg bg-white flex items-center gap-2 px-2.5 text-xs font-semibold text-[#191b23] flex-[1_1_240px] max-w-[320px] max-md:col-span-2 max-md:max-w-full max-md:w-full max-md:flex-none max-md:h-[38px] transition-colors duration-150">
          <FiSearch className="text-[#667085] shrink-0" />
          <input
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border-0 outline-none bg-transparent text-xs font-semibold text-[#191b23] placeholder:text-[#667085]"
          />
        </label>
        <div className="max-md:w-full max-md:min-w-0 [&_.master-dropdown-trigger]:max-md:w-full [&_.master-dropdown-trigger]:max-md:h-[38px] [&_.master-dropdown-trigger]:max-md:flex [&_.master-dropdown-trigger]:max-md:justify-between">
          <MasterDropdown
            options={SEGMENT_OPTIONS}
            value={segment}
            onChange={setSegment}
          />
        </div>
        <div className="max-md:w-full max-md:min-w-0 [&_.master-dropdown-trigger]:max-md:w-full [&_.master-dropdown-trigger]:max-md:h-[38px] [&_.master-dropdown-trigger]:max-md:flex [&_.master-dropdown-trigger]:max-md:justify-between">
          <MasterDropdown
            options={STATUS_OPTIONS}
            value={status}
            onChange={setStatus}
          />
        </div>
        <div className="max-md:w-full max-md:min-w-0 [&_.master-date-trigger]:max-md:w-full [&_.master-date-trigger]:max-md:h-[38px] [&_.master-date-trigger]:max-md:flex [&_.master-date-trigger]:max-md:justify-between">
          <MasterDatePicker
            value={dateFilter}
            onChange={setDateFilter}
          />
        </div>
        <button
          type="button"
          className="h-[38px] border border-[#c2c6d5] bg-white rounded-lg px-3 flex items-center justify-center gap-1.5 text-xs font-extrabold text-[#191b23] cursor-pointer hover:bg-[#f8f9fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors duration-150 max-md:w-full max-md:justify-center"
          onClick={onApplyFilters}
        >
          <FiFilter /> Filters
        </button>
        <button
          type="button"
          className="h-[38px] border border-[#c2c6d5] bg-white rounded-lg px-3 flex items-center justify-center gap-1.5 text-xs font-extrabold text-[#191b23] cursor-pointer hover:bg-[#f8f9fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors duration-150 max-md:w-full max-md:justify-center"
          onClick={onExport}
        >
          <FiDownload /> Export
        </button>
      </div>
    </>
  );
}
