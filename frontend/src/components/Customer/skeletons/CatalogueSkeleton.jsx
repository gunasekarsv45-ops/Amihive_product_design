import React from 'react';
import { CustomerSkeletonItem, CustomerHeaderSkeleton, CustomerFooterSkeleton } from './HomeSkeleton';

export default function CatalogueSkeleton() {
  return (
    <div className="w-full min-h-screen bg-transparent flex flex-col font-sans">
      <CustomerHeaderSkeleton />

      <main className="w-full flex-1 pt-[82px] sm:pt-[92px] pb-12">
        <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-4 flex flex-col gap-6">
          {/* Breadcrumb row */}
          <div className="flex items-center gap-2 py-2">
            <CustomerSkeletonItem className="h-4 w-14" rounded="rounded-md" />
            <span className="text-gray-300">/</span>
            <CustomerSkeletonItem className="h-4 w-20" rounded="rounded-md" />
            <span className="text-gray-300">/</span>
            <CustomerSkeletonItem className="h-4 w-28" rounded="rounded-md" />
          </div>

          {/* Category Scroller Strip */}
          <div className="flex items-center gap-3 overflow-hidden py-1">
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <CustomerSkeletonItem
                key={i}
                className="h-10 w-32 shrink-0 border border-gray-200"
                rounded="rounded-full"
              />
            ))}
          </div>

          {/* Filter Bar with Sort and Count */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-3 flex-wrap">
              <CustomerSkeletonItem className="h-5 w-36" rounded="rounded-md" />
              <div className="flex items-center gap-2">
                <CustomerSkeletonItem className="h-7 w-28" rounded="rounded-full" />
                <CustomerSkeletonItem className="h-7 w-24" rounded="rounded-full" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <CustomerSkeletonItem className="h-9 w-44" rounded="rounded-lg" />
              <CustomerSkeletonItem className="h-9 w-9" rounded="rounded-lg" />
            </div>
          </div>

          {/* Main Content Area: Sidebar + Products Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left Filter Sidebar */}
            <aside className="lg:col-span-3 bg-white p-6 rounded-2xl border border-gray-200 flex flex-col gap-6 shadow-xs hidden lg:flex">
              <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                <CustomerSkeletonItem className="h-5 w-24" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-4 w-16" rounded="rounded-md" />
              </div>

              {/* Category Filter Group */}
              <div className="flex flex-col gap-3">
                <CustomerSkeletonItem className="h-4 w-28" rounded="rounded-md" />
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CustomerSkeletonItem className="w-4 h-4" rounded="rounded-sm" />
                      <CustomerSkeletonItem className="h-3.5 w-24" rounded="rounded-md" />
                    </div>
                    <CustomerSkeletonItem className="h-3 w-6" rounded="rounded-full" />
                  </div>
                ))}
              </div>

              {/* Price Range Slider */}
              <div className="flex flex-col gap-3 pt-4 border-t border-gray-200">
                <CustomerSkeletonItem className="h-4 w-24" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-2 w-full" rounded="rounded-full" />
                <div className="flex items-center justify-between pt-1">
                  <CustomerSkeletonItem className="h-6 w-16" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-6 w-16" rounded="rounded-md" />
                </div>
              </div>

              {/* Brand Filter */}
              <div className="flex flex-col gap-3 pt-4 border-t border-gray-200">
                <CustomerSkeletonItem className="h-4 w-28" rounded="rounded-md" />
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-2">
                    <CustomerSkeletonItem className="w-4 h-4" rounded="rounded-sm" />
                    <CustomerSkeletonItem className="h-3.5 w-28" rounded="rounded-md" />
                  </div>
                ))}
              </div>

              {/* Movement Filter */}
              <div className="flex flex-col gap-3 pt-4 border-t border-gray-200">
                <CustomerSkeletonItem className="h-4 w-28" rounded="rounded-md" />
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-2">
                    <CustomerSkeletonItem className="w-4 h-4" rounded="rounded-sm" />
                    <CustomerSkeletonItem className="h-3.5 w-28" rounded="rounded-md" />
                  </div>
                ))}
              </div>
            </aside>

            {/* Right Product Grid */}
            <div className="lg:col-span-9 flex flex-col gap-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-white rounded-2xl p-4 border border-gray-200 flex flex-col gap-4 shadow-xs">
                    {/* Dial Image Silhouette */}
                    <div className="relative aspect-square w-full">
                      <CustomerSkeletonItem className="w-full h-full" rounded="rounded-xl" />
                      <div className="absolute top-3 left-3">
                        <CustomerSkeletonItem className="h-5 w-20" rounded="rounded-full" />
                      </div>
                      <div className="absolute top-3 right-3">
                        <CustomerSkeletonItem className="w-8 h-8" rounded="rounded-full" />
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="flex flex-col gap-1.5">
                      <CustomerSkeletonItem className="h-3.5 w-28" rounded="rounded-md" />
                      <CustomerSkeletonItem className="h-5 w-44" rounded="rounded-md" />
                      <CustomerSkeletonItem className="h-3.5 w-36" rounded="rounded-md" />
                    </div>

                    {/* Price and CTA */}
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-auto">
                      <div className="flex flex-col gap-1">
                        <CustomerSkeletonItem className="h-6 w-24" rounded="rounded-md" />
                        <CustomerSkeletonItem className="h-3 w-16" rounded="rounded-md" />
                      </div>
                    </div>
                    <CustomerSkeletonItem className="h-10 w-full" rounded="rounded-lg" />
                  </div>
                ))}
              </div>

              {/* Pagination Row */}
              <div className="flex items-center justify-center gap-2 py-4">
                <CustomerSkeletonItem className="w-9 h-9" rounded="rounded-lg" />
                <CustomerSkeletonItem className="w-9 h-9" rounded="rounded-lg" />
                <CustomerSkeletonItem className="w-9 h-9" rounded="rounded-lg" />
                <CustomerSkeletonItem className="w-9 h-9" rounded="rounded-lg" />
              </div>
            </div>
          </div>
        </div>
      </main>

      <CustomerFooterSkeleton />
    </div>
  );
}
