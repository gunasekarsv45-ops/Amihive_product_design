import React from "react";
import { CustomerSkeletonItem } from "../skeletons/HomeSkeleton";

export default function ProductCardSkeleton({ className = "" }) {
  return (
    <div
      className={`w-[240px] sm:w-[260px] min-w-[240px] sm:min-w-[260px] max-w-[260px] flex-shrink-0 flex flex-col h-full rounded-2xl bg-white border border-gray-200 shadow-xs overflow-hidden select-none ${className}`}
    >
      {/* Visual Asset Container - Matches ProductCard: edge-to-edge aspect-square w-full */}
      <div className="relative aspect-square w-full overflow-hidden flex-shrink-0">
        <CustomerSkeletonItem className="w-full h-full" rounded="rounded-none" />
      </div>

      {/* Content Area - Matches ProductCard: p-4 flex flex-col flex-1 justify-between */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        {/* Top Product Information */}
        <div className="flex flex-col gap-1.5">
          {/* Rating Row Placeholder */}
          <div className="min-h-[16px] flex items-center">
            <CustomerSkeletonItem className="h-3 w-16" rounded="rounded-md" />
          </div>

          {/* Title Placeholder */}
          <CustomerSkeletonItem className="h-4 sm:h-4.5 w-4/5" rounded="rounded-md" />

          {/* Brand / Subtitle Placeholder */}
          <CustomerSkeletonItem className="h-3 sm:h-3.5 w-1/2" rounded="rounded-md" />
        </div>

        {/* Bottom Section: Price & Action */}
        <div className="mt-auto pt-2 border-t border-gray-100 flex flex-col gap-3">
          <CustomerSkeletonItem className="h-6 w-24" rounded="rounded-md" />
          <CustomerSkeletonItem className="w-full h-10" rounded="rounded-lg" />
        </div>
      </div>
    </div>
  );
}
