import React from 'react';
import { CustomerSkeletonItem, CustomerHeaderSkeleton, CustomerFooterSkeleton } from './HomeSkeleton';

export default function TrackOrderSkeleton() {
  return (
    <div className="w-full min-h-screen bg-transparent flex flex-col font-sans">
      <CustomerHeaderSkeleton />

      <main className="w-full flex-1 pt-[82px] sm:pt-[88px] pb-12">
        <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-4 flex flex-col gap-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 py-1.5">
            <CustomerSkeletonItem className="h-4 w-14" rounded="rounded-md" />
            <span className="text-gray-300">/</span>
            <CustomerSkeletonItem className="h-4 w-20" rounded="rounded-md" />
            <span className="text-gray-300">/</span>
            <CustomerSkeletonItem className="h-4 w-28" rounded="rounded-md" />
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-200 flex flex-col gap-8 shadow-xs">
            {/* Panel Head */}
            <div className="flex flex-col gap-2 pb-6 border-b border-gray-200">
              <CustomerSkeletonItem className="h-7 w-48" rounded="rounded-md" />
              <CustomerSkeletonItem className="h-4 w-72" rounded="rounded-md" />
            </div>

            {/* Order Card Container */}
            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200 flex flex-col gap-6">
              {/* Order Meta Header */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-6 border-b border-gray-200">
                <div className="flex flex-col gap-1.5">
                  <CustomerSkeletonItem className="h-3 w-16" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-4 w-28" rounded="rounded-md" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <CustomerSkeletonItem className="h-3 w-16" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-4 w-24" rounded="rounded-md" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <CustomerSkeletonItem className="h-3 w-16" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-4 w-24" rounded="rounded-md" />
                </div>
                <div className="flex items-center justify-end">
                  <CustomerSkeletonItem className="h-6 w-24" rounded="rounded-full" />
                </div>
              </div>

              {/* 3-Column Info: Address, Payment, Courier */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-6 border-b border-gray-200">
                <div className="flex flex-col gap-2">
                  <CustomerSkeletonItem className="h-3.5 w-28" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-4 w-36" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-3.5 w-48" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-3.5 w-32" rounded="rounded-md" />
                </div>
                <div className="flex flex-col gap-2">
                  <CustomerSkeletonItem className="h-3.5 w-20" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-4 w-32" rounded="rounded-md" />
                </div>
                <div className="flex flex-col gap-2">
                  <CustomerSkeletonItem className="h-3.5 w-20" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-4 w-44" rounded="rounded-md" />
                </div>
              </div>

              {/* Stepper Status Indicator */}
              <div className="flex flex-col gap-4 py-4">
                <div className="flex items-center gap-3">
                  <CustomerSkeletonItem className="w-6 h-6" rounded="rounded-full" />
                  <CustomerSkeletonItem className="h-5 w-32" rounded="rounded-md" />
                </div>

                <div className="grid grid-cols-5 gap-2 pt-2">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex flex-col items-center gap-2 text-center">
                      <CustomerSkeletonItem
                        className="w-8 h-8 shrink-0"
                        rounded="rounded-full"
                      />
                      <CustomerSkeletonItem className="h-3 w-16" rounded="rounded-md" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Items Card */}
              <div className="bg-white rounded-xl p-4 border border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <CustomerSkeletonItem className="w-16 h-16 shrink-0" rounded="rounded-xl" />
                  <div className="flex flex-col gap-1.5">
                    <CustomerSkeletonItem className="h-4 w-40" rounded="rounded-md" />
                    <CustomerSkeletonItem className="h-3 w-32" rounded="rounded-md" />
                    <CustomerSkeletonItem className="h-3 w-16" rounded="rounded-md" />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <CustomerSkeletonItem className="h-8 w-32" rounded="rounded-lg" />
                  <CustomerSkeletonItem className="h-8 w-24" rounded="rounded-lg" />
                </div>
              </div>

              {/* Billing Ledger */}
              <div className="p-4 rounded-xl bg-white border border-gray-200 flex flex-col gap-2.5 max-w-sm self-end w-full">
                <div className="flex items-center justify-between">
                  <CustomerSkeletonItem className="h-3.5 w-20" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-3.5 w-20" rounded="rounded-md" />
                </div>
                <div className="flex items-center justify-between">
                  <CustomerSkeletonItem className="h-3.5 w-24" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-3.5 w-12" rounded="rounded-md" />
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <CustomerSkeletonItem className="h-4 w-20" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-5 w-24" rounded="rounded-md" />
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <CustomerSkeletonItem className="h-9 w-44" rounded="rounded-lg" />
                <CustomerSkeletonItem className="h-9 w-32" rounded="rounded-lg" />
              </div>
            </div>
          </div>

          {/* Continue Shopping Skeleton Section */}
          <div className="mt-8 pt-8 border-t border-gray-200 flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-2">
                <CustomerSkeletonItem className="h-4 w-36" rounded="rounded-full" />
                <CustomerSkeletonItem className="h-7 w-64" rounded="rounded-md" />
              </div>
              <CustomerSkeletonItem className="h-8 w-32 hidden sm:block" rounded="rounded-lg" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white rounded-2xl p-4 border border-gray-200 flex flex-col gap-4 shadow-xs">
                  <CustomerSkeletonItem className="w-full aspect-square" rounded="rounded-xl" />
                  <CustomerSkeletonItem className="h-4 w-24" rounded="rounded-full" />
                  <CustomerSkeletonItem className="h-5 w-40" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-3.5 w-28" rounded="rounded-md" />
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-auto">
                    <CustomerSkeletonItem className="h-6 w-20" rounded="rounded-md" />
                  </div>
                  <CustomerSkeletonItem className="h-9 w-full" rounded="rounded-lg" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <CustomerFooterSkeleton />
    </div>
  );
}
