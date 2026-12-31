import React from "react";
import { FiSearch, FiFilter } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import MasterDatePicker from "../Universal/MasterDatePicker";
import { ORDER_TABS } from "./OrdersShared";

export default function OrdersFilters({
  tab,
  setTab,
  counts,
  displayTotal,
  search,
  setSearch,
  paymentFilter,
  setPaymentFilter,
  statusFilter,
  setStatusFilter,
  dateFilter,
  setDateFilter,
  shippingFilter,
  setShippingFilter,
  onApplyFilters,
}) {
  return (
    <>
      <div className="flex gap-0.5 overflow-x-auto px-2.5 border-b border-[#ededf8] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {ORDER_TABS.map((x) => {
          const isActive = tab === x;
          return (
            <button
              type="button"
              className={`h-11 border-0 bg-transparent px-3 text-xs font-extrabold cursor-pointer relative whitespace-nowrap transition-colors duration-150 ${
                isActive
                  ? "text-[#0056c3] after:content-[''] after:absolute after:left-2 after:right-2 after:bottom-0 after:h-[2px] after:bg-[#0056c3]"
                  : "text-[#191b23] hover:text-[#0056c3]"
              }`}
              onClick={() => setTab(x)}
              key={x}
            >
              {x}
              <b className="ml-1.25 px-1.5 py-0.75 rounded-full bg-[#ededf8] text-[10px] font-extrabold text-[#191b23]">
                {x === "All" ? displayTotal : counts[x] || 0}
              </b>
            </button>
          );
        })}
      </div>

      <div className="p-3 flex items-center gap-2 flex-wrap border-b border-[#ededf8] relative z-30 [&:has([data-dropdown-open='true'])]:!z-[999999] max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:p-2.5 max-md:w-full">
        <label className="h-[38px] border border-[#c2c6d5] rounded-lg bg-white flex items-center gap-2 px-2.5 text-xs font-extrabold text-[#191b23] flex-[1_1_240px] max-w-[320px] max-md:col-span-2 max-md:max-w-full max-md:w-full max-md:flex-none max-md:h-[38px]">
          <FiSearch className="text-[#424753] shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, customer, email..."
            className="border-0 outline-none w-full bg-transparent text-xs font-extrabold text-[#191b23] placeholder:text-[#737785] placeholder:font-normal"
          />
        </label>
        <div className="max-md:w-full max-md:min-w-0 [&_.master-dropdown-trigger]:max-md:w-full [&_.master-dropdown-trigger]:max-md:h-[38px] [&_.master-dropdown-trigger]:max-md:flex [&_.master-dropdown-trigger]:max-md:justify-between">
          <MasterDropdown
            options={[{ value: "All", label: "All Payment" }, "Paid", "Pending", "Refunded"]}
            value={paymentFilter}
            onChange={setPaymentFilter}
          />
        </div>
        <div className="max-md:w-full max-md:min-w-0 [&_.master-dropdown-trigger]:max-md:w-full [&_.master-dropdown-trigger]:max-md:h-[38px] [&_.master-dropdown-trigger]:max-md:flex [&_.master-dropdown-trigger]:max-md:justify-between">
          <MasterDropdown
            options={[
              { value: "All", label: "All Statuses" },
              "Pending",
              "Processing",
              "Shipped",
              "Delivered",
              "Cancelled",
            ]}
            value={statusFilter}
            onChange={setStatusFilter}
          />
        </div>
        <div className="max-md:w-full max-md:min-w-0 [&_.master-date-trigger]:max-md:w-full [&_.master-date-trigger]:max-md:h-[38px] [&_.master-date-trigger]:max-md:flex [&_.master-date-trigger]:max-md:justify-between">
          <MasterDatePicker value={dateFilter} onChange={setDateFilter} />
        </div>
        <div className="max-md:w-full max-md:min-w-0 [&_.master-dropdown-trigger]:max-md:w-full [&_.master-dropdown-trigger]:max-md:h-[38px] [&_.master-dropdown-trigger]:max-md:flex [&_.master-dropdown-trigger]:max-md:justify-between">
          <MasterDropdown
            options={[{ value: "All", label: "All Shipping" }, "Standard", "Express", "COD"]}
            value={shippingFilter}
            onChange={setShippingFilter}
          />
        </div>
        <button
          type="button"
          className="h-[38px] border border-[#c2c6d5] bg-white rounded-lg px-3 flex items-center gap-1.75 text-xs font-extrabold text-[#191b23] cursor-pointer hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors max-md:col-span-2 max-md:w-full max-md:justify-center"
          onClick={onApplyFilters}
        >
          <FiFilter /> Filters
        </button>
      </div>
    </>
  );
}
