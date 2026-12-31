import React from "react";
import { FiSearch, FiFilter } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import MasterDatePicker from "../Universal/MasterDatePicker";
import {
  REVIEWS_TABS,
  RATING_FILTER_OPTIONS,
  PRODUCT_FILTER_OPTIONS,
  STATUS_FILTER_OPTIONS,
} from "./ReviewsShared";

export default function ReviewsFilters({
  tabs = REVIEWS_TABS,
  tab,
  setTab,
  search,
  setSearch,
  rating,
  setRating,
  product,
  setProduct,
  productOptions = PRODUCT_FILTER_OPTIONS,
  status,
  setStatus,
  dateFilter,
  setDateFilter,
  onApplyFilters,
}) {
  return (
    <>
      <div className="flex gap-0.5 overflow-x-auto px-2.5 border-b border-[#ededf8] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map(([label, count]) => (
          <button
            key={label}
            className={`h-11 border-0 bg-transparent px-3 text-xs font-extrabold relative whitespace-nowrap cursor-pointer transition-colors duration-180 flex items-center gap-1.25 ${
              tab === label
                ? "text-[#0056c3] after:content-[''] after:absolute after:left-2 after:right-2 after:bottom-0 after:h-[2px] after:bg-[#0056c3]"
                : "text-[#191b23] hover:text-[#0056c3]"
            }`}
            onClick={() => setTab(label)}
          >
            {label}
            <b
              className={`ml-1.25 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                tab === label
                  ? "bg-[#e7efff] text-[#0056c3]"
                  : "bg-[#ededf8] text-[#191b23]"
              }`}
            >
              {count}
            </b>
          </button>
        ))}
      </div>

      <div className="p-3 flex items-center gap-2 flex-wrap border-b border-[#ededf8] relative z-30 [&:has([data-dropdown-open='true'])]:!z-[999999] max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:p-2.5">
        <label className="h-[38px] border border-[#c2c6d5] rounded-lg bg-white flex items-center gap-2 px-2.5 text-xs font-extrabold text-[#191b23] flex-[1_1_220px] max-w-[300px] max-md:col-span-2 max-md:max-w-full max-md:w-full">
          <FiSearch className="text-[#424753] shrink-0" size={15} />
          <input
            className="border-0 outline-0 w-full bg-transparent text-xs font-extrabold text-[#191b23] placeholder:text-[#424753]/60"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reviews, reviewers, products..."
          />
        </label>

        <MasterDropdown
          options={RATING_FILTER_OPTIONS}
          value={rating}
          onChange={setRating}
        />

        <MasterDropdown
          options={productOptions}
          value={product}
          onChange={setProduct}
        />

        <MasterDropdown
          options={STATUS_FILTER_OPTIONS}
          value={status}
          onChange={setStatus}
        />

        <MasterDatePicker
          value={dateFilter}
          onChange={setDateFilter}
          rightAlign
        />

        <button
          className="h-[38px] border border-[#c2c6d5] bg-white rounded-lg px-3 flex items-center gap-1.75 text-xs font-extrabold text-[#191b23] cursor-pointer transition-all hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] max-md:col-span-2 max-md:w-full max-md:justify-center"
          type="button"
          onClick={onApplyFilters}
        >
          <FiFilter size={14} /> Filters
        </button>
      </div>
    </>
  );
}
