import React from 'react';
import { AdminSkeletonShimmer, AdminSidebarSkeleton, AdminTopbarSkeleton } from './AdminLayoutSkeleton';

export function InventoryContentSkeleton() {
  return (
    <div className="p-6 lg:p-8 flex flex-col gap-6 w-full font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <AdminSkeletonShimmer className="h-7 w-56" rounded="rounded-lg" />
          <AdminSkeletonShimmer className="h-4 w-72" rounded="rounded-md" />
        </div>
        <div className="flex items-center gap-3">
          <AdminSkeletonShimmer className="h-10 w-32" rounded="rounded-xl" />
          <AdminSkeletonShimmer className="h-10 w-36" rounded="rounded-xl" />
        </div>
      </div>

      {/* 6 Inventory KPI Cards matching page layout */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <AdminSkeletonShimmer className="h-4 w-20" rounded="rounded-md" />
              <AdminSkeletonShimmer className="w-7 h-7" rounded="rounded-lg" />
            </div>
            <AdminSkeletonShimmer className="h-7 w-16" rounded="rounded-lg" />
          </div>
        ))}
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden flex flex-col">
        <div className="p-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <AdminSkeletonShimmer className="h-10 w-64" rounded="rounded-xl" />
            <AdminSkeletonShimmer className="h-10 w-40" rounded="rounded-xl" />
          </div>
          <AdminSkeletonShimmer className="h-10 w-32" rounded="rounded-xl" />
        </div>

        <div className="divide-y divide-gray-100">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <AdminSkeletonShimmer className="w-10 h-10 shrink-0" rounded="rounded-xl" />
                <div className="flex flex-col gap-1.5">
                  <AdminSkeletonShimmer className="h-4 w-40" rounded="rounded-md" />
                  <AdminSkeletonShimmer className="h-3 w-24" rounded="rounded-md" />
                </div>
              </div>
              <AdminSkeletonShimmer className="h-4 w-28 hidden md:block" rounded="rounded-md" />
              <AdminSkeletonShimmer className="h-6 w-20" rounded="rounded-full" />
              <AdminSkeletonShimmer className="h-8 w-20" rounded="rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function InventoryAdminSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAF8FF] flex font-sans">
      <AdminSidebarSkeleton />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbarSkeleton />

        <main className="w-full">
          <InventoryContentSkeleton />
        </main>
      </div>
    </div>
  );
}
