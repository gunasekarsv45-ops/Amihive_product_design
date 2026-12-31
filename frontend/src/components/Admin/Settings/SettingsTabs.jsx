import React from "react";
import { tabs } from "./SettingsShared";

export default function SettingsTabs({ active, onChange }) {
  return (
    <div
      className="flex items-center gap-1 overflow-x-auto overflow-y-hidden border-t border-[#E8EFEA] bg-transparent pt-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[1050px]:justify-between min-[1050px]:w-full"
      role="tablist"
      aria-label="Settings sections"
    >
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          className={`h-[50px] max-md:h-11 px-3.5 max-md:px-3 border-0 bg-transparent flex items-center gap-2 relative whitespace-nowrap text-xs font-bold tracking-[0.05em] uppercase cursor-pointer transition-colors shrink-0 ${
            active === id
              ? "text-[#123B3A] font-extrabold after:content-[''] after:absolute after:left-2.5 after:right-2.5 after:bottom-0 after:h-[3px] after:rounded-full after:bg-[#123B3A]"
              : "text-[#707776] hover:text-[#123B3A] hover:bg-[#123B3A]/[0.04] hover:rounded-t-lg"
          }`}
          onClick={() => onChange(id)}
          role="tab"
          aria-selected={active === id}
        >
          <Icon className="text-base shrink-0" />
          {label}
        </button>
      ))}
    </div>
  );
}
