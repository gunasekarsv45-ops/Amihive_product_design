import React from 'react';
import { CustomerSkeletonItem, CustomerHeaderSkeleton, CustomerFooterSkeleton } from './HomeSkeleton';

export default function CartSkeleton() {
  return (
    <div className="w-full min-h-screen bg-transparent flex flex-col font-sans">
      <CustomerHeaderSkeleton />

      <main className="w-full flex-1 pt-[82px] sm:pt-[92px] pb-12">
        <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-4 flex flex-col gap-8">
          {/* Breadcrumb Bar */}
          <div className="flex items-center gap-2 py-2">
            <CustomerSkeletonItem className="h-4 w-14" rounded="rounded-md" />
            <span className="text-gray-300">/</span>
            <CustomerSkeletonItem className="h-4 w-28" rounded="rounded-md" />
          </div>

          {/* Tolerance Gauge / Free Shipping Progress */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-3">
              <CustomerSkeletonItem className="w-8 h-8 shrink-0" rounded="rounded-full" />
              <div className="flex flex-col gap-1.5">
                <CustomerSkeletonItem className="h-4 w-64" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-3 w-40" rounded="rounded-md" />
              </div>
            </div>
            <div className="w-full sm:w-48 flex flex-col gap-1.5">
              <CustomerSkeletonItem className="h-2 w-full" rounded="rounded-full" />
              <CustomerSkeletonItem className="h-3 w-28 self-end" rounded="rounded-md" />
            </div>
          </div>

          {/* Two-Column Cart Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Cart Items List */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="bg-white rounded-3xl p-6 border border-gray-200 flex flex-col gap-6 shadow-xs">
                <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                  <CustomerSkeletonItem className="h-6 w-36" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-4 w-20" rounded="rounded-md" />
                </div>

                {/* Cart Item Rows */}
                {[1, 2].map((i) => (
                  <div key={i} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-4 border-b border-gray-100">
                    <div className="flex items-center gap-4">
                      <CustomerSkeletonItem className="w-20 h-20 sm:w-24 sm:h-24 shrink-0" rounded="rounded-2xl" />
                      <div className="flex flex-col gap-2">
                        <CustomerSkeletonItem className="h-4 w-20" rounded="rounded-full" />
                        <CustomerSkeletonItem className="h-5 w-48" rounded="rounded-md" />
                        <CustomerSkeletonItem className="h-3.5 w-36" rounded="rounded-md" />
                        <CustomerSkeletonItem className="h-5 w-24 sm:hidden" rounded="rounded-md" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between w-full sm:w-auto gap-6 mt-2 sm:mt-0">
                      <CustomerSkeletonItem className="h-10 w-28 border border-gray-200" rounded="rounded-xl" />
                      <CustomerSkeletonItem className="h-6 w-24 hidden sm:block" rounded="rounded-md" />
                      <CustomerSkeletonItem className="w-8 h-8" rounded="rounded-lg" />
                    </div>
                  </div>
                ))}

                {/* Service Checklist */}
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CustomerSkeletonItem className="w-5 h-5" rounded="rounded-sm" />
                    <CustomerSkeletonItem className="h-4 w-60" rounded="rounded-md" />
                  </div>
                  <CustomerSkeletonItem className="h-4 w-16" rounded="rounded-md" />
                </div>
              </div>
            </div>

            {/* Right: Summary Ledger Card */}
            <div className="lg:col-span-4 bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 flex flex-col gap-6 shadow-xs sticky top-28">
              <CustomerSkeletonItem className="h-6 w-40" rounded="rounded-md" />

              <div className="flex flex-col gap-3 py-2 border-y border-gray-200">
                <div className="flex items-center justify-between">
                  <CustomerSkeletonItem className="h-4 w-24" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-4 w-20" rounded="rounded-md" />
                </div>
                <div className="flex items-center justify-between">
                  <CustomerSkeletonItem className="h-4 w-32" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-4 w-14" rounded="rounded-md" />
                </div>
                <div className="flex items-center justify-between">
                  <CustomerSkeletonItem className="h-4 w-28" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-4 w-16" rounded="rounded-md" />
                </div>
              </div>

              {/* Coupon Input Code */}
              <div className="flex items-center gap-2">
                <CustomerSkeletonItem className="h-11 flex-1 border border-gray-200" rounded="rounded-xl" />
                <CustomerSkeletonItem className="h-11 w-24" rounded="rounded-xl" />
              </div>

              {/* Total Row */}
              <div className="flex items-center justify-between pt-2">
                <CustomerSkeletonItem className="h-5 w-24" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-7 w-28" rounded="rounded-md" />
              </div>

              {/* Checkout CTA */}
              <CustomerSkeletonItem className="h-12 w-full shadow-xs" rounded="rounded-xl" />

              {/* Security Footnote */}
              <div className="flex items-center justify-center gap-2 pt-2">
                <CustomerSkeletonItem className="w-4 h-4" rounded="rounded-full" />
                <CustomerSkeletonItem className="h-3 w-48" rounded="rounded-md" />
              </div>
            </div>
          </div>
        </div>
      </main>

      <CustomerFooterSkeleton />
    </div>
  );
}
