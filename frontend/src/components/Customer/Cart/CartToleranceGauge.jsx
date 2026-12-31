import React from "react";

export default function CartToleranceGauge({ totalItems = 0 }) {
  if (totalItems <= 0) return null;

  return (
    <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm mb-space-lg border border-outline-variant/15">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-space-lg">
        <div className="flex-1">
          <div className="flex items-center gap-space-sm mb-space-xs">
            <span className="font-label-sm text-label-sm uppercase tracking-widest bg-secondary-fixed text-on-secondary-fixed px-space-xs py-0.5 rounded font-mono font-bold">
              ORDER MANIFEST
            </span>
            <span className="text-outline text-label-sm font-mono tracking-widest">
              AUTHENTICATED TIMEPIECES
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight font-bold mb-space-xs">
            Shopping Cart Manifest
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            <span className="text-primary font-semibold">
              {totalItems} {totalItems === 1 ? "Timepiece" : "Timepieces"}
            </span>{" "}
            allocated and secured for dispatch verification.
          </p>
        </div>

        {/* Authenticity Certificate Badge */}
        <div className="flex items-center gap-space-md bg-surface-container-low p-space-md rounded-xl min-w-[240px] border border-outline-variant/10">
          <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-secondary shrink-0">
            <span className="material-symbols-outlined text-[26px]">verified</span>
          </div>
          <div className="flex flex-col">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline font-semibold">
              AUTHENTICITY ASSURED
            </span>
            <span className="font-headline-sm text-[16px] text-primary font-bold font-mono">
              100% Certified
            </span>
            <span className="font-label-sm text-[11px] text-on-secondary-container">
              Verified Atelier Standard
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
