import React from 'react';
import { CustomerSkeletonItem, CustomerHeaderSkeleton, CustomerFooterSkeleton } from './HomeSkeleton';

export function ProfilePanelSkeleton() {
  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 flex flex-col gap-6 shadow-xs">
      {/* Panel Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 gap-3">
        <div className="flex flex-col gap-1">
          <CustomerSkeletonItem className="h-6 w-48" rounded="rounded-md" />
          <CustomerSkeletonItem className="h-4 w-72" rounded="rounded-md" />
        </div>
        <CustomerSkeletonItem className="h-9 w-32" rounded="rounded-lg" />
      </div>

      {/* 3 Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="p-4 rounded-2xl bg-gray-50 border border-gray-200 flex flex-col gap-2">
            <CustomerSkeletonItem className="w-6 h-6" rounded="rounded-md" />
            <CustomerSkeletonItem className="h-7 w-16" rounded="rounded-md" />
            <CustomerSkeletonItem className="h-3.5 w-24" rounded="rounded-md" />
          </div>
        ))}
      </div>

      {/* Recent Orders List Card */}
      <div className="flex flex-col gap-4 pt-4 border-t border-gray-200">
        <CustomerSkeletonItem className="h-5 w-36" rounded="rounded-md" />
        {[1, 2].map((i) => (
          <div key={i} className="p-4 rounded-2xl border border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <CustomerSkeletonItem className="w-16 h-16 shrink-0" rounded="rounded-xl" />
              <div className="flex flex-col gap-1.5">
                <CustomerSkeletonItem className="h-4 w-40" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-3 w-28" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-4 w-20" rounded="rounded-md" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <CustomerSkeletonItem className="h-6 w-24" rounded="rounded-full" />
              <CustomerSkeletonItem className="h-8 w-24" rounded="rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProfileSkeleton() {
  return (
    <div className="w-full min-h-screen bg-transparent flex flex-col font-sans">
      <CustomerHeaderSkeleton />

      <main className="w-full flex-1 pt-24 sm:pt-28 md:pt-32 pb-12">
        <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-4 flex flex-col gap-6">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 py-2">
            <CustomerSkeletonItem className="h-4 w-14" rounded="rounded-md" />
            <span className="text-gray-300">/</span>
            <CustomerSkeletonItem className="h-4 w-24" rounded="rounded-md" />
          </div>

          {/* Account Layout: Nav Sidebar + Content Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Account Nav Left */}
            <aside className="lg:col-span-4 bg-white rounded-3xl p-6 border border-gray-200 flex flex-col gap-6 shadow-xs">
              {/* User Bio Card */}
              <div className="flex items-center gap-4 pb-6 border-b border-gray-200">
                <CustomerSkeletonItem className="w-14 h-14 shrink-0" rounded="rounded-full" />
                <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                  <CustomerSkeletonItem className="h-5 w-32" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-3.5 w-44" rounded="rounded-md" />
                </div>
              </div>

              {/* Navigation Menu List */}
              <div className="flex flex-col gap-1.5">
                {[
                  { name: 'Account overview', active: true },
                  { name: 'Profile information' },
                  { name: 'My orders' },
                  { name: 'Manage addresses' },
                  { name: 'Payments and wallet' },
                  { name: 'My wishlist' },
                  { name: 'Coupons and rewards' },
                  { name: 'Notifications' },
                  { name: 'Login and security' },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-between p-3 rounded-xl ${
                      item.active ? 'bg-gray-100' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <CustomerSkeletonItem className="w-5 h-5 shrink-0" rounded="rounded-md" />
                      <CustomerSkeletonItem className="h-4 w-36" rounded="rounded-md" />
                    </div>
                    <CustomerSkeletonItem className="w-4 h-4" rounded="rounded-md" />
                  </div>
                ))}
              </div>

              {/* Logout button */}
              <div className="pt-4 border-t border-gray-200">
                <CustomerSkeletonItem className="h-10 w-full" rounded="rounded-xl" />
              </div>
            </aside>

            {/* Account Panel Right */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 flex flex-col gap-6 shadow-xs">
                {/* Panel Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 gap-3">
                  <div className="flex flex-col gap-1">
                    <CustomerSkeletonItem className="h-6 w-48" rounded="rounded-md" />
                    <CustomerSkeletonItem className="h-4 w-72" rounded="rounded-md" />
                  </div>
                  <CustomerSkeletonItem className="h-9 w-32" rounded="rounded-lg" />
                </div>

                {/* 3 Metric Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="p-4 rounded-2xl bg-gray-50 border border-gray-200 flex flex-col gap-2">
                      <CustomerSkeletonItem className="w-6 h-6" rounded="rounded-md" />
                      <CustomerSkeletonItem className="h-7 w-16" rounded="rounded-md" />
                      <CustomerSkeletonItem className="h-3.5 w-24" rounded="rounded-md" />
                    </div>
                  ))}
                </div>

                {/* Recent Orders List Card */}
                <div className="flex flex-col gap-4 pt-4 border-t border-gray-200">
                  <CustomerSkeletonItem className="h-5 w-36" rounded="rounded-md" />
                  {[1, 2].map((i) => (
                    <div key={i} className="p-4 rounded-2xl border border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <CustomerSkeletonItem className="w-16 h-16 shrink-0" rounded="rounded-xl" />
                        <div className="flex flex-col gap-1.5">
                          <CustomerSkeletonItem className="h-4 w-40" rounded="rounded-md" />
                          <CustomerSkeletonItem className="h-3 w-28" rounded="rounded-md" />
                          <CustomerSkeletonItem className="h-4 w-20" rounded="rounded-md" />
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <CustomerSkeletonItem className="h-6 w-24" rounded="rounded-full" />
                        <CustomerSkeletonItem className="h-8 w-24" rounded="rounded-lg" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <CustomerFooterSkeleton />
    </div>
  );
}
