import React from 'react';
import { AdminSkeletonShimmer, AdminSidebarSkeleton, AdminTopbarSkeleton } from './AdminLayoutSkeleton';

export default function AnalyticsAdminSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAF8FF] flex font-sans">
      <AdminSidebarSkeleton />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbarSkeleton />

        <main className="p-6 lg:p-8 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-2">
              <AdminSkeletonShimmer className="h-7 w-64" rounded="rounded-lg" />
              <AdminSkeletonShimmer className="h-4 w-72" rounded="rounded-md" />
            </div>
            <div className="flex items-center gap-2">
              <AdminSkeletonShimmer className="h-9 w-24" rounded="rounded-lg" />
              <AdminSkeletonShimmer className="h-9 w-24" rounded="rounded-lg" />
              <AdminSkeletonShimmer className="h-9 w-24" rounded="rounded-lg" />
            </div>
          </div>

          {/* 4 Analytics Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <AdminSkeletonShimmer className="h-4 w-28" rounded="rounded-md" />
                  <AdminSkeletonShimmer className="w-8 h-8" rounded="rounded-lg" />
                </div>
                <AdminSkeletonShimmer className="h-8 w-24" rounded="rounded-lg" />
                <div className="flex items-center gap-2">
                  <AdminSkeletonShimmer className="h-4 w-12" rounded="rounded-full" />
                  <AdminSkeletonShimmer className="h-3 w-28" rounded="rounded-md" />
                </div>
              </div>
            ))}
          </div>

          {/* BI Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-2xs flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <AdminSkeletonShimmer className="h-5 w-48" rounded="rounded-md" />
                <AdminSkeletonShimmer className="h-7 w-20" rounded="rounded-lg" />
              </div>
              <AdminSkeletonShimmer className="h-64 w-full" rounded="rounded-xl" />
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-2xs flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <AdminSkeletonShimmer className="h-5 w-44" rounded="rounded-md" />
                <AdminSkeletonShimmer className="h-7 w-20" rounded="rounded-lg" />
              </div>
              <AdminSkeletonShimmer className="h-64 w-full" rounded="rounded-xl" />
            </div>
          </div>

          {/* Top Selling Products Leaderboard */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs p-6 flex flex-col gap-4">
            <AdminSkeletonShimmer className="h-5 w-48" rounded="rounded-md" />
            <div className="divide-y divide-gray-100">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <AdminSkeletonShimmer className="w-10 h-10 shrink-0" rounded="rounded-lg" />
                    <div className="flex flex-col gap-1">
                      <AdminSkeletonShimmer className="h-4 w-44" rounded="rounded-md" />
                      <AdminSkeletonShimmer className="h-3 w-28" rounded="rounded-md" />
                    </div>
                  </div>
                  <AdminSkeletonShimmer className="h-5 w-24" rounded="rounded-md" />
                  <AdminSkeletonShimmer className="h-5 w-20" rounded="rounded-md" />
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
