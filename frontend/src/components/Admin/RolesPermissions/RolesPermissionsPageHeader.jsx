import React from "react";
import { FiDownload, FiPlus } from "react-icons/fi";

export default function RolesPermissionsPageHeader({ onExport, onCreateRole }) {
  return (
    <div className="flex justify-between items-end gap-5 mb-[22px] max-md:flex-col max-md:items-stretch max-md:gap-3 max-md:mb-4">
      <div>
        <h1 className="text-[30px] max-md:text-[22px] tracking-[-0.02em] font-extrabold leading-[1.2] m-0 text-[#191b23]">
          Roles &amp; Permissions Management
        </h1>
        <p className="m-[6px_0_0] text-[13.5px] max-md:text-xs text-[#424753] font-medium leading-[1.4]">
          Manage user roles, module permissions and access controls across the system.
        </p>
      </div>
      <div className="flex items-center gap-2.5 max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:w-full">
        <button
          className="h-[42px] max-md:h-[38px] rounded-[10px] px-[18px] max-md:px-2.5 inline-flex items-center justify-center gap-[9px] text-[13px] max-md:text-xs font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] whitespace-nowrap shrink-0 max-md:w-full"
          type="button"
          onClick={onExport}
        >
          <FiDownload size={15} /> Export
        </button>
        <button
          className="h-[42px] max-md:h-[38px] rounded-[10px] px-[18px] max-md:px-2.5 inline-flex items-center justify-center gap-[9px] text-[13px] max-md:text-xs font-bold cursor-pointer transition-all duration-180 border-0 bg-[#fd661d] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510] whitespace-nowrap shrink-0 max-md:w-full"
          type="button"
          onClick={onCreateRole}
        >
          <FiPlus size={15} /> Create Role
        </button>
      </div>
    </div>
  );
}
