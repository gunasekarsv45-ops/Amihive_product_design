import React from "react";
import { FiSave } from "react-icons/fi";

export default function SettingsPageHeader({ dirty, onSave }) {
  return (
    <div className="flex justify-between items-center gap-3.5 mb-4 max-[480px]:flex-col max-[480px]:items-start max-[480px]:gap-2.5">
      <div>
        <div className="flex items-center gap-1.5 mb-1.5">
          <span className="text-[11px] leading-[14px] font-bold tracking-[0.06em] uppercase text-[#34745F]">
            Administration &amp; Control
          </span>
        </div>
        <h1 className="text-[clamp(28px,3.2vw,34px)] max-md:text-[22px] tracking-[-0.02em] font-extrabold leading-[1.2] m-0 text-[#171B1B]">
          Settings Management
        </h1>
        <p className="m-[6px_0_0] text-sm max-md:text-xs text-[#707776] leading-[22px] font-normal">
          Manage your store preferences, configurations, integrations, and access rules.
        </p>
      </div>
      <button
        className="h-[42px] max-md:h-[38px] px-5 max-md:px-4 rounded-[10px] bg-[#34745F] text-white inline-flex items-center gap-2 text-xs font-bold tracking-[0.06em] uppercase shadow-[0_4px_12px_rgba(52,116,95,0.22)] cursor-pointer transition-all duration-180 shrink-0 hover:bg-[#2C604F] hover:shadow-[0_6px_16px_rgba(52,116,95,0.32)] disabled:opacity-55 disabled:cursor-not-allowed disabled:bg-[#94a3b8] disabled:shadow-none max-[480px]:w-full max-[480px]:justify-center"
        type="button"
        onClick={onSave}
        disabled={!dirty}
        title={dirty ? "Save current changes" : "Settings are already saved"}
      >
        <FiSave size={16} /> Save Changes
      </button>
    </div>
  );
}
