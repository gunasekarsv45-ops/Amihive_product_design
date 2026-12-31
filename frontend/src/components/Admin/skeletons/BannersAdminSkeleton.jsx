import React from 'react';
import { AdminSkeletonShimmer, AdminSidebarSkeleton, AdminTopbarSkeleton } from './AdminLayoutSkeleton';

export function BannersContentSkeleton() {
  return (
    <div className="p-6 lg:p-8 flex flex-col gap-6 font-['Manrope',system-ui,sans-serif]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <AdminSkeletonShimmer className="h-7 w-56" rounded="rounded-lg" />
          <AdminSkeletonShimmer className="h-4 w-64" rounded="rounded-md" />
        </div>
        <AdminSkeletonShimmer className="h-10 w-36 bg-[#0056c3]/20" rounded="rounded-xl" />
      </div>

      {/* Banner Position Tabs */}
      <div className="flex items-center gap-3 overflow-x-auto pb-1">
        {['Home Sweeping Hero', 'Mid-page Ribbon', 'Category Marquee', 'Seasonal Announcement'].map((tab, i) => (
          <AdminSkeletonShimmer key={i} className="h-9 w-40 shrink-0" rounded="rounded-xl" />
        ))}
      </div>

      {/* Banner Preview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#c2c6d5]/70 shadow-sm overflow-hidden flex flex-col">
            <AdminSkeletonShimmer className="h-48 w-full" rounded="rounded-none" />
            <div className="p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <AdminSkeletonShimmer className="h-5 w-48" rounded="rounded-md" />
                <AdminSkeletonShimmer className="w-10 h-6" rounded="rounded-full" />
              </div>
              <AdminSkeletonShimmer className="h-3.5 w-64" rounded="rounded-md" />
              <div className="flex items-center justify-between pt-3 border-t border-[#ededf8]">
                <AdminSkeletonShimmer className="h-4 w-32" rounded="rounded-md" />
                <div className="flex items-center gap-2">
                  <AdminSkeletonShimmer className="w-8 h-8" rounded="rounded-lg" />
                  <AdminSkeletonShimmer className="w-8 h-8" rounded="rounded-lg" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BannersAdminSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAF8FF] flex font-sans">
      <AdminSidebarSkeleton />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbarSkeleton />

        <main className="w-full">
          <BannersContentSkeleton />
        </main>
      </div>
    </div>
  );
}
