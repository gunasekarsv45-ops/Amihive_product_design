import React from "react";

export default function SettingsSkeleton() {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(360px,1fr))] gap-5">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="p-[22px] bg-white rounded-xl border border-[#DDE9E4] shadow-[0_4px_14px_rgba(18,59,58,0.04)]"
        >
          <div className="skeleton-shimmer w-[140px] h-[18px] rounded mb-2" />
          <div className="skeleton-shimmer w-[70%] h-3 rounded mb-5" />
          <div className="flex flex-col gap-3.5">
            <div className="skeleton-shimmer w-full h-[38px] rounded-lg" />
            <div className="skeleton-shimmer w-full h-[38px] rounded-lg" />
            <div className="skeleton-shimmer w-[60%] h-[38px] rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}
