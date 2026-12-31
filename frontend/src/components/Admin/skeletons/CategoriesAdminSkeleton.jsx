import React from 'react';
import { AdminSkeletonShimmer, AdminSidebarSkeleton, AdminTopbarSkeleton } from './AdminLayoutSkeleton';

export default function CategoriesAdminSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAF8FF] flex font-sans">
      <AdminSidebarSkeleton />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbarSkeleton />

        <main className="p-6 lg:p-8 flex flex-col gap-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <AdminSkeletonShimmer className="w-8 h-8" rounded="rounded-lg" />
                <AdminSkeletonShimmer className="h-7 w-60" rounded="rounded-lg" />
              </div>
              <AdminSkeletonShimmer className="h-4 w-80" rounded="rounded-md" />
            </div>
            <div className="flex items-center gap-2.5">
              <AdminSkeletonShimmer className="h-9 w-24" rounded="rounded-lg" />
              <AdminSkeletonShimmer className="h-9 w-36" rounded="rounded-lg" />
              <AdminSkeletonShimmer className="h-9 w-32" rounded="rounded-lg" />
            </div>
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-4 max-[1100px]:grid-cols-2 max-[640px]:grid-cols-2 gap-3.5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <AdminSkeletonShimmer className="h-3.5 w-28" rounded="rounded-md" />
                  <AdminSkeletonShimmer className="w-7 h-7" rounded="rounded-lg" />
                </div>
                <AdminSkeletonShimmer className="h-7 w-20" rounded="rounded-lg" />
                <AdminSkeletonShimmer className="h-3 w-36" rounded="rounded-md" />
              </div>
            ))}
          </div>

          {/* Categories Table Container */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden flex flex-col">
            {/* Toolbar */}
            <div className="p-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4 bg-[#fcfdff]">
              <div className="flex items-center gap-2 p-1 bg-gray-100 rounded-lg">
                <AdminSkeletonShimmer className="h-8 w-36" rounded="rounded-md" />
                <AdminSkeletonShimmer className="h-8 w-36" rounded="rounded-md" />
              </div>
              <div className="flex items-center gap-2.5">
                <AdminSkeletonShimmer className="h-9 w-56" rounded="rounded-lg" />
                <AdminSkeletonShimmer className="h-9 w-36" rounded="rounded-lg" />
              </div>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-gray-100">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="px-5 py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-[220px]">
                    <AdminSkeletonShimmer className="w-10 h-10 shrink-0" rounded="rounded-xl" />
                    <div className="flex flex-col gap-1.5">
                      <AdminSkeletonShimmer className="h-4 w-36" rounded="rounded-md" />
                      <AdminSkeletonShimmer className="h-3 w-48" rounded="rounded-md" />
                    </div>
                  </div>
                  <AdminSkeletonShimmer className="h-5 w-16" rounded="rounded-full" />
                  <AdminSkeletonShimmer className="h-5 w-24 hidden md:block" rounded="rounded-md" />
                  <div className="hidden lg:flex items-center gap-1.5 flex-1 max-w-[280px]">
                    <AdminSkeletonShimmer className="h-5 w-16" rounded="rounded-md" />
                    <AdminSkeletonShimmer className="h-5 w-20" rounded="rounded-md" />
                    <AdminSkeletonShimmer className="h-5 w-14" rounded="rounded-md" />
                  </div>
                  <AdminSkeletonShimmer className="h-5 w-16" rounded="rounded-md" />
                  <AdminSkeletonShimmer className="h-6 w-20" rounded="rounded-full" />
                  <div className="flex items-center gap-1.5">
                    <AdminSkeletonShimmer className="w-8 h-8" rounded="rounded-lg" />
                    <AdminSkeletonShimmer className="w-8 h-8" rounded="rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
