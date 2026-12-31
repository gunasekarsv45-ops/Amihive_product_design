import React from "react";
import { FiFileText, FiPlus } from "react-icons/fi";

export default function IntegrationsPageHeader({ onViewLogs, onAddIntegration }) {
  return (
    <section className="flex items-end justify-between gap-5 mb-[22px] max-md:flex-col max-md:items-stretch max-md:gap-3 max-md:mb-4">
      <div>
        <h1 className="m-0 text-[30px] max-md:text-[22px] font-extrabold leading-[1.2] tracking-[-0.02em] text-[#191b23]">
          Integration Management
        </h1>
        <p className="mt-1.5 mb-0 text-[#667085] text-[13.5px] font-medium">
          Connect and manage third-party services and platforms.
        </p>
      </div>

      <div className="flex items-center gap-2.5 max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:w-full">
        <button
          className="h-[42px] max-md:h-[38px] px-[18px] max-md:px-2.5 rounded-[10px] inline-flex items-center justify-center gap-[9px] text-[13px] max-md:text-[12px] font-bold cursor-pointer transition-all duration-180 border border-[#c2c6d5] bg-white text-[#191b23] shadow-[0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#f8f9fe] hover:border-[#0056c3] hover:text-[#0056c3] max-md:w-full"
          type="button"
          onClick={onViewLogs}
        >
          <FiFileText /> View Logs
        </button>
        <button
          className="h-[42px] max-md:h-[38px] px-[18px] max-md:px-2.5 rounded-[10px] inline-flex items-center justify-center gap-[9px] text-[13px] max-md:text-[12px] font-bold cursor-pointer transition-all duration-180 border-0 bg-[#fd661d] text-white shadow-[0_4px_10px_rgba(253,102,29,0.25)] hover:bg-[#e25510] max-md:w-full"
          type="button"
          onClick={onAddIntegration}
        >
          <FiPlus /> Add Integration
        </button>
      </div>
    </section>
  );
}
