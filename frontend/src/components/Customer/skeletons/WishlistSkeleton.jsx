import React from 'react';
import { CustomerSkeletonItem, CustomerHeaderSkeleton, CustomerFooterSkeleton } from './HomeSkeleton';

export default function WishlistSkeleton() {
  return (
    <div className="w-full min-h-screen bg-transparent flex flex-col font-sans">
      <CustomerHeaderSkeleton />

      <main className="w-full flex-1 pt-[82px] sm:pt-[92px] pb-12">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-10 py-4 flex flex-col gap-6">
          {/* Breadcrumb Bar */}
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-2">
              <CustomerSkeletonItem className="h-4 w-14" rounded="rounded-md" />
              <span className="text-gray-300">/</span>
              <CustomerSkeletonItem className="h-4 w-28" rounded="rounded-md" />
            </div>
            <div className="flex items-center gap-3">
              <CustomerSkeletonItem className="h-8 w-24" rounded="rounded-lg" />
              <CustomerSkeletonItem className="h-8 w-32" rounded="rounded-lg" />
            </div>
          </div>

          {/* Vault Hero Gauge / Summary Card */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xs">
            <div className="flex flex-col gap-2">
              <CustomerSkeletonItem className="h-4 w-32" rounded="rounded-full" />
              <CustomerSkeletonItem className="h-8 w-64" rounded="rounded-md" />
              <CustomerSkeletonItem className="h-4 w-80" rounded="rounded-md" />
            </div>
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 flex flex-col gap-1 min-w-[120px]">
                <CustomerSkeletonItem className="h-3 w-16" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-6 w-12" rounded="rounded-md" />
              </div>
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 flex flex-col gap-1 min-w-[140px]">
                <CustomerSkeletonItem className="h-3 w-20" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-6 w-24" rounded="rounded-md" />
              </div>
            </div>
          </div>

          {/* Toolbar / Category Tabs Filter */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-2">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {[1, 2, 3, 4].map((tab) => (
                <CustomerSkeletonItem
                  key={tab}
                  className={`h-9 ${tab === 1 ? 'w-28' : 'w-24'}`}
                  rounded="rounded-full"
                />
              ))}
            </div>
            <div className="flex items-center gap-3">
              <CustomerSkeletonItem className="h-9 w-36" rounded="rounded-xl" />
              <CustomerSkeletonItem className="h-9 w-20" rounded="rounded-xl" />
            </div>
          </div>

          {/* Wishlist Products Grid Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col shadow-xs"
              >
                {/* Product Image placeholder */}
                <CustomerSkeletonItem className="aspect-[4/3] w-full" rounded="rounded-none" />

                {/* Body Details */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-center">
                      <CustomerSkeletonItem className="h-3 w-20" rounded="rounded-md" />
                      <CustomerSkeletonItem className="h-3 w-16" rounded="rounded-md" />
                    </div>
                    <CustomerSkeletonItem className="h-5 w-4/5" rounded="rounded-md" />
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
        </div>
      </main>

      <CustomerFooterSkeleton />
    </div>
  );
}
