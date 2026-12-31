import React from "react";
import { CustomerSkeletonItem } from "../skeletons/HomeSkeleton";

export default function HomeProductSkeleton({ count = 5 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {[...Array(count)].map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col justify-between shadow-xs"
        >
          <CustomerSkeletonItem className="w-full aspect-square mb-3" rounded="rounded-xl" />
          <div className="space-y-2 mb-3">
            <CustomerSkeletonItem className="w-1/3 h-3" rounded="rounded-md" />
            <CustomerSkeletonItem className="w-4/5 h-4" rounded="rounded-md" />
            <CustomerSkeletonItem className="w-1/2 h-3" rounded="rounded-md" />
          </div>
          <div className="pt-2 border-t border-gray-100 mt-auto flex flex-col gap-2">
            <CustomerSkeletonItem className="w-24 h-6" rounded="rounded-md" />
            <CustomerSkeletonItem className="w-full h-10" rounded="rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}
