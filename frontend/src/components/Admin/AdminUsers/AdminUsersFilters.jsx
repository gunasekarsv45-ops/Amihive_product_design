import React from "react";
import { FiFilter, FiSearch } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import MasterDatePicker from "../Universal/MasterDatePicker";

export const defaultAdminUsersTabs = [
  ["All Users", 0],
  ["Active", 0],
  ["Inactive", 0],
];

export const defaultRoleFilterOptions = [
  { value: "All Roles", label: "All Roles" },
  "Admin",
  "Manager",
  "Support",
];

export default function AdminUsersFilters({
  tabs = defaultAdminUsersTabs,
  activeTab,
  onTabChange,
  search,
  onSearchChange,
  role,
  onRoleChange,
  dateFilter,
  onDateFilterChange,
  onApplyFilters,
}) {
  return (
    <>
      <div className="flex gap-0.5 overflow-x-auto px-2.5 border-b border-[#ededf8] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map(([label, count]) => (
          <button
            key={label}
            type="button"
            className={`h-11 border-0 bg-transparent px-3 text-xs font-extrabold relative whitespace-nowrap cursor-pointer transition-colors duration-180 flex items-center ${
              activeTab === label
                ? "text-[#0056c3] after:content-[''] after:absolute after:left-2 after:right-2 after:bottom-0 after:h-[2px] after:bg-[#0056c3]"
                : "text-[#191b23] hover:text-[#0056c3]"
            }`}
            onClick={() => onTabChange(label)}
          >
            {label}
            <b
              className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeTab === label
                  ? "bg-[#e7efff] text-[#0056c3]"
                  : "bg-[#ededf8] text-[#191b23]"
              }`}
            >
              {count}
            </b>
          </button>
        ))}
      </div>

      <div className="flex justify-between items-center p-3 gap-2 flex-wrap max-md:p-2.5 relative z-30 [&:has([data-dropdown-open='true'])]:!z-[999999]">
        <div className="flex items-center gap-2 flex-1 min-w-[200px] max-md:w-full">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#191b23] text-sm pointer-events-none" />
            <input
              type="text"
              placeholder="Search by name, email, or role..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full h-[38px] pl-9 pr-3 border border-[#c2c6d5] rounded-lg bg-white outline-none text-xs font-medium text-[#191b23] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap max-md:w-full max-md:justify-between">
          <MasterDropdown
            options={defaultRoleFilterOptions}
            value={role}
            onChange={onRoleChange}
          />
          <MasterDatePicker
            value={dateFilter}
            onChange={onDateFilterChange}
          />
          <button
            type="button"
            className="h-[38px] px-3.5 border border-[#c2c6d5] rounded-lg bg-white text-[#191b23] text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors"
            onClick={onApplyFilters}
          >
            <FiFilter size={13} />
            Filter
          </button>
        </div>
      </div>
    </>
  );
}
