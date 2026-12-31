import React from "react";
import { FiSearch, FiFilter } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import MasterDatePicker from "../Universal/MasterDatePicker";
import {
  RETURN_TABS,
  RETURN_REASONS,
  RETURN_CATEGORIES,
} from "./ReturnsShared";

export default function ReturnsFilters({
  tabs = RETURN_TABS,
  activeTab,
  onTabChange,
  counts = {},
  search,
  onSearchChange,
  reason,
  onReasonChange,
  refundStatus,
  onRefundStatusChange,
  dateFilter,
  onDateFilterChange,
  category,
  onCategoryChange,
  onOpenMoreFilters,
}) {
  return (
    <>
      <div className="flex gap-0.5 overflow-x-auto px-2.5 border-b border-[#ededf8] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-[650px]:px-1.5 max-[650px]:gap-0.5">
        {tabs.map((x) => (
          <button
            key={x}
            className={`h-[44px] border-0 bg-transparent px-3 text-xs font-extrabold relative whitespace-nowrap cursor-pointer after:absolute after:left-2 after:right-2 after:bottom-0 after:h-0.5 max-[650px]:px-2.5 max-[650px]:text-[11.5px] ${activeTab === x ? "text-[#0056c3] after:bg-[#0056c3] after:content-['']" : "text-[#191b23] after:content-none"}`}
            onClick={() => onTabChange(x)}
          >
            {x}
            <b className="ml-1.5 py-[3px] px-[6px] rounded-full bg-[#ededf8] text-[10px] font-extrabold text-[#191b23]">{counts[x] ?? 0}</b>
          </button>
        ))}
      </div>

      <div className="p-3 flex items-center gap-2 flex-wrap border-b border-[#ededf8] relative z-30 [&:has([data-dropdown-open='true'])]:!z-[999999] max-[650px]:grid max-[650px]:grid-cols-2 max-[650px]:gap-2 max-[650px]:p-[10px_12px]">
        <label className="h-[38px] border border-[#c2c6d5] rounded-lg bg-white flex items-center gap-2 px-2.5 text-xs font-extrabold text-[#191b23] flex-1 min-w-[240px] max-w-[320px] max-[650px]:col-span-2 max-[650px]:max-w-none max-[650px]:w-full max-[650px]:h-[38px]">
          <FiSearch />
          <input
            className="border-0 outline-none w-full bg-transparent text-xs font-extrabold text-[#191b23]"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search return ID, order ID, customer..."
          />
        </label>
        <MasterDropdown
          options={RETURN_REASONS}
          value={reason}
          onChange={onReasonChange}
        />
        <MasterDropdown
          options={["All", "Pending", "Refunded", "-"]}
          value={refundStatus}
          onChange={onRefundStatusChange}
        />
        <MasterDatePicker
          value={dateFilter}
          onChange={onDateFilterChange}
        />
        <MasterDropdown
          options={RETURN_CATEGORIES}
          value={category}
          onChange={onCategoryChange}
        />
        <button
          className="h-[38px] border border-[#c2c6d5] bg-white rounded-lg px-3 flex items-center gap-[7px] text-xs font-extrabold text-[#191b23] cursor-pointer max-[650px]:w-full max-[650px]:h-[38px] max-[650px]:justify-center max-[650px]:text-[11.5px]"
          onClick={onOpenMoreFilters}
        >
          <FiFilter /> Filters
        </button>
      </div>
    </>
  );
}
