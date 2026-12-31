import React from 'react';
import { CustomerSkeletonItem, CustomerHeaderSkeleton, CustomerFooterSkeleton } from './HomeSkeleton';

export default function HelpSkeleton() {
  return (
    <div className="w-full min-h-screen bg-transparent flex flex-col font-sans">
      <CustomerHeaderSkeleton />

      <main className="w-full flex-1 pt-[96px] sm:pt-[108px] pb-12">
        <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-4 flex flex-col gap-8">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 py-2">
            <CustomerSkeletonItem className="h-4 w-14" rounded="rounded-md" />
            <span className="text-gray-300">/</span>
            <CustomerSkeletonItem className="h-4 w-28" rounded="rounded-md" />
          </div>

          {/* Quick Action Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-5 bg-white rounded-2xl border border-gray-200 flex items-center gap-4 shadow-xs">
                <CustomerSkeletonItem className="w-12 h-12 shrink-0" rounded="rounded-xl" />
                <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                  <CustomerSkeletonItem className="h-4 w-28" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-3 w-36" rounded="rounded-md" />
                </div>
              </div>
            ))}
          </div>

          {/* Main FAQ Section: Sidebar + Accordion */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mt-2">
            {/* Category Filter Sidebar */}
            <aside className="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-200 flex flex-col gap-4 shadow-xs">
              <CustomerSkeletonItem className="h-10 w-full" rounded="rounded-xl" />
              <div className="flex flex-col gap-2 pt-2 border-t border-gray-100">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50">
                    <CustomerSkeletonItem className="h-4 w-32" rounded="rounded-md" />
                    <CustomerSkeletonItem className="h-4 w-8" rounded="rounded-full" />
                  </div>
                ))}
              </div>
            </aside>

            {/* FAQ Accordions List */}
            <div className="lg:col-span-8 flex flex-col gap-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white p-5 rounded-2xl border border-gray-200 flex items-center justify-between shadow-xs">
                  <div className="flex items-center gap-3">
                    <CustomerSkeletonItem className="w-5 h-5 shrink-0" rounded="rounded-md" />
                    <CustomerSkeletonItem className="h-4 w-60 sm:w-80" rounded="rounded-md" />
                  </div>
                  <CustomerSkeletonItem className="w-5 h-5 shrink-0" rounded="rounded-full" />
                </div>
              ))}
            </div>
          </div>

          {/* Support Concierge Contact Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 flex flex-col gap-4 shadow-xs mt-4">
            <div className="flex flex-col gap-2">
              <CustomerSkeletonItem className="h-6 w-48" rounded="rounded-md" />
              <CustomerSkeletonItem className="h-4 w-72" rounded="rounded-md" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <CustomerSkeletonItem className="h-11 w-full" rounded="rounded-xl" />
              <CustomerSkeletonItem className="h-11 w-full" rounded="rounded-xl" />
              <CustomerSkeletonItem className="h-11 w-full" rounded="rounded-xl" />
            </div>
            <CustomerSkeletonItem className="h-24 w-full" rounded="rounded-xl" />
            <CustomerSkeletonItem className="h-11 w-36 self-end" rounded="rounded-xl" />
          </div>
        </div>
      </main>

      <CustomerFooterSkeleton />
    </div>
  );
}
