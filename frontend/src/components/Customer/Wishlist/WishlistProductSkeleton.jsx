import React from "react";
import { CustomerSkeletonItem } from "../skeletons/HomeSkeleton";

export default function WishlistProductSkeleton({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col shadow-xs"
        >
          {/* Image placeholder */}
          <CustomerSkeletonItem className="aspect-[4/3] w-full" rounded="rounded-none" />

          {/* Body placeholder */}
          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex justify-between items-center">
                <CustomerSkeletonItem className="h-3 w-20" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-3 w-16" rounded="rounded-md" />
              </div>
              <CustomerSkeletonItem className="h-5 w-3/4" rounded="rounded-md" />
              <CustomerSkeletonItem className="h-3.5 w-full" rounded="rounded-md" />
              <CustomerSkeletonItem className="h-3.5 w-2/3" rounded="rounded-md" />
            </div>

            <div className="pt-3 border-t border-gray-100">
              <div className="flex justify-between items-end mb-3">
                <div className="space-y-1">
                  <CustomerSkeletonItem className="h-2.5 w-16" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-6 w-24" rounded="rounded-md" />
                </div>
                <CustomerSkeletonItem className="h-4 w-16" rounded="rounded-md" />
              </div>
              <div className="grid grid-cols-6 gap-2">
                <CustomerSkeletonItem className="col-span-4 h-10" rounded="rounded-xl" />
                <CustomerSkeletonItem className="col-span-1 h-10" rounded="rounded-xl" />
                <CustomerSkeletonItem className="col-span-1 h-10" rounded="rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
