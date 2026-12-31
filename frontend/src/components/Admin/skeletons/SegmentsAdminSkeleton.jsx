import React from 'react';
import { AdminSkeletonShimmer, AdminSidebarSkeleton, AdminTopbarSkeleton } from './AdminLayoutSkeleton';

export function SegmentsContentSkeleton() {
  return (
    <div className="p-6 lg:p-8 flex flex-col gap-6 w-full font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <AdminSkeletonShimmer className="h-7 w-52" rounded="rounded-lg" />
          <AdminSkeletonShimmer className="h-4 w-72" rounded="rounded-md" />
        </div>
        <AdminSkeletonShimmer className="h-10 w-44" rounded="rounded-xl" />
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="bg-white p-5 rounded-xl border border-gray-200 shadow-2xs flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <AdminSkeletonShimmer className="h-4 w-28" rounded="rounded-md" />
              <AdminSkeletonShimmer className="w-8 h-8" rounded="rounded-lg" />
            </div>
            <AdminSkeletonShimmer className="h-8 w-24" rounded="rounded-lg" />
            <AdminSkeletonShimmer className="h-3 w-36" rounded="rounded-md" />
          </div>
        ))}
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden flex flex-col">
        <div className="p-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4">
          <AdminSkeletonShimmer className="h-10 w-72" rounded="rounded-xl" />
          <div className="flex items-center gap-3">
            <AdminSkeletonShimmer className="h-10 w-32" rounded="rounded-xl" />
            <AdminSkeletonShimmer className="h-10 w-28" rounded="rounded-xl" />
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <AdminSkeletonShimmer className="w-10 h-10 shrink-0" rounded="rounded-full" />
                <div className="flex flex-col gap-1.5">
                  <AdminSkeletonShimmer className="h-4 w-36" rounded="rounded-md" />
                  <AdminSkeletonShimmer className="h-3 w-48" rounded="rounded-md" />
                </div>
              </div>
              <AdminSkeletonShimmer className="h-6 w-20" rounded="rounded-full" />
              <AdminSkeletonShimmer className="h-4 w-24 hidden md:block" rounded="rounded-md" />
              <AdminSkeletonShimmer className="h-8 w-24" rounded="rounded-lg" />
            </div>
          ))}
        </div>
      </div>

      {/* 3 Bottom Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white p-5 rounded-xl border border-gray-200 shadow-2xs h-64 flex flex-col justify-between">
            <AdminSkeletonShimmer className="h-5 w-40" rounded="rounded-md" />
            <AdminSkeletonShimmer className="h-32 w-full" rounded="rounded-xl" />
            <AdminSkeletonShimmer className="h-4 w-24" rounded="rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SegmentsAdminSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAF8FF] flex font-sans">
      <AdminSidebarSkeleton />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbarSkeleton />

        <main className="w-full">
          <SegmentsContentSkeleton />
        </main>
      </div>
    </div>
  );
}
