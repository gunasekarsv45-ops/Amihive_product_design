import React from "react";

export default function WishlistVaultHero({
  totalItems = 0,
  totalValue = 0,
}) {
  return (
    <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm mb-space-lg border border-outline-variant/15">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-space-lg">
        {/* Left Side: Editorial Typography */}
        <div className="flex-1">
          <div className="flex items-center gap-space-sm mb-space-xs">
            <span className="font-label-sm text-label-sm uppercase tracking-widest bg-secondary-fixed text-on-secondary-fixed px-space-xs py-0.5 rounded font-mono font-bold">
              PATRON VAULT REGISTRY
            </span>
            <span className="text-outline text-label-sm font-mono tracking-widest">
              ISO 1413 / ESCROW PROTECTED
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight font-bold mb-space-xs">
            Curated Acquisition Wishlist
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl leading-relaxed">
            Private collector reserve •{" "}
            <span className="text-primary font-medium">
              {totalItems} {totalItems === 1 ? "Timepiece" : "Timepieces"} Curated for Priority Allocation
            </span>
            . Synchronized with live atelier bench records, complimentary insured shipping, and guaranteed 100% provenance.
          </p>
        </div>

        {/* Right Side: Architectural Horological Dial Accent */}
        <div className="flex items-center gap-space-md bg-surface-container-low p-space-md rounded-xl w-full sm:w-auto min-w-0 sm:min-w-[300px] border border-outline-variant/10 shadow-xs">
          {/* Dial Arc */}
          <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
            <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
              <circle
                className="text-surface-container-highest"
                cx="32"
                cy="32"
                fill="none"
                r="28"
                stroke="currentColor"
                strokeWidth="3.5"
              />
              <circle
                className="text-secondary transition-all duration-700"
                cx="32"
                cy="32"
                fill="none"
                r="28"
                stroke="#C7A66A"
                strokeDasharray="175.9"
                strokeDashoffset={Math.max(0, 175.9 - (totalItems * 35))}
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-label-sm text-[12px] font-bold text-primary font-mono leading-none">
                {totalItems}
              </span>
              <span className="font-label-sm text-[8px] text-outline font-mono mt-0.5">
                CURATED
              </span>
            </div>
          </div>

          {/* Metric Details */}
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5 font-label-sm text-[10px] text-outline uppercase font-mono tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
              ESTIMATED PORTFOLIO VALUE
            </div>
            <div className="font-headline-sm text-headline-sm font-bold text-primary font-mono">
              ₹{totalValue.toLocaleString("en-IN")}
            </div>
            <div className="text-[11px] text-on-surface-variant flex items-center gap-1 mt-0.5">
              <span className="material-symbols-outlined text-[14px] text-secondary">
                verified
              </span>
              <span>100% Bench Certified</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
