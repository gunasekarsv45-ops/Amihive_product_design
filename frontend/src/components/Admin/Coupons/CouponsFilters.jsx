import React from "react";
import { FiSearch, FiFilter, FiDownload } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import {
  COUPON_TABS,
  STATUS_FILTER_OPTIONS,
  TYPE_FILTER_OPTIONS,
} from "./CouponsShared";

export default function CouponsFilters({
  tabs = COUPON_TABS,
  tab,
  setTab,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  typeFilter,
  setTypeFilter,
  onFiltersClick,
  onExportCsv,
}) {
  return (
    <>
      <div className="flex gap-0.5 overflow-x-auto px-2.5 border-b border-[#ededf8] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map(([tabName, count]) => {
          const isActive = tab === tabName;
          return (
            <button
              key={tabName}
              type="button"
              className={`h-11 border-0 bg-transparent px-3 text-xs font-extrabold relative whitespace-nowrap cursor-pointer transition-colors duration-180 inline-flex items-center ${
                isActive
                  ? "text-[#0056c3] after:content-[''] after:absolute after:left-2 after:right-2 after:bottom-0 after:h-[2px] after:bg-[#0056c3]"
                  : "text-[#191b23] hover:text-[#0056c3]"
              }`}
              onClick={() => setTab(tabName)}
            >
              {tabName}
              <b
                className={`ml-1.5 px-1.5 py-[3px] rounded-full text-[10px] font-extrabold transition-all duration-180 ${
                  isActive ? "bg-[#e7efff] text-[#0056c3]" : "bg-[#ededf8] text-[#191b23]"
                }`}
              >
                {count}
              </b>
            </button>
          );
        })}
      </div>

      <div className="p-3 max-md:p-2.5 flex items-center gap-2 flex-wrap border-b border-[#ededf8] relative z-30 [&:has([data-dropdown-open='true'])]:!z-[999999] max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:w-full box-border">
        <div className="h-[38px] border border-[#c2c6d5] rounded-lg bg-white flex items-center gap-2 px-2.5 text-xs font-extrabold text-[#191b23] flex-[1_1_220px] max-w-[300px] max-md:col-span-full max-md:w-full max-md:max-w-none box-border">
          <FiSearch size={15} color="#667085" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search coupons by code or name..."
            className="border-0 outline-none w-full bg-transparent text-xs font-extrabold text-[#191b23] placeholder:text-[#737785] placeholder:font-normal"
          />
        </div>

        <MasterDropdown
          options={STATUS_FILTER_OPTIONS}
          value={statusFilter}
          onChange={setStatusFilter}
        />

        <MasterDropdown
          options={TYPE_FILTER_OPTIONS}
          value={typeFilter}
          onChange={setTypeFilter}
        />

        <button
          className="h-[38px] border border-[#c2c6d5] bg-white rounded-lg px-3 flex items-center gap-1.75 text-xs font-extrabold text-[#191b23] cursor-pointer hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors max-md:w-full max-md:justify-center"
          type="button"
          onClick={onFiltersClick}
        >
          <FiFilter size={14} /> Filters
        </button>

        <div className="flex-1 max-md:hidden" />

        <button
          className="h-[38px] border border-[#c2c6d5] bg-white rounded-lg px-3 flex items-center gap-1.75 text-xs font-extrabold text-[#191b23] cursor-pointer hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors max-md:w-full max-md:justify-center"
          type="button"
          onClick={onExportCsv}
        >
          <FiDownload size={14} /> Export
        </button>
      </div>
    </>
  );
}
