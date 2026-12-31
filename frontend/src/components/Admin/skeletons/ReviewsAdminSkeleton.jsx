import React from 'react';
import { AdminSkeletonShimmer, AdminSidebarSkeleton, AdminTopbarSkeleton } from './AdminLayoutSkeleton';

export default function ReviewsAdminSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAF8FF] flex font-sans">
      <AdminSidebarSkeleton />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbarSkeleton />

        <main className="p-6 lg:p-8 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-2">
              <AdminSkeletonShimmer className="h-7 w-56" rounded="rounded-lg" />
              <AdminSkeletonShimmer className="h-4 w-72" rounded="rounded-md" />
            </div>
            <AdminSkeletonShimmer className="h-10 w-36" rounded="rounded-xl" />
          </div>

          {/* Rating Summary Card */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-2xs grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-4 flex flex-col items-center justify-center text-center gap-2 border-r border-gray-100">
              <AdminSkeletonShimmer className="h-12 w-20" rounded="rounded-lg" />
              <AdminSkeletonShimmer className="h-4 w-28" rounded="rounded-md" />
              <AdminSkeletonShimmer className="h-3 w-36" rounded="rounded-md" />
            </div>
            <div className="md:col-span-8 flex flex-col gap-2">
              {[5, 4, 3, 2, 1].map((s) => (
                <div key={s} className="flex items-center gap-3">
                  <AdminSkeletonShimmer className="h-3 w-12" rounded="rounded-md" />
                  <AdminSkeletonShimmer className="h-2.5 flex-1" rounded="rounded-full" />
                  <AdminSkeletonShimmer className="h-3 w-8" rounded="rounded-md" />
                </div>
              ))}
            </div>
          </div>

          {/* Reviews List */}
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-2xs flex flex-col gap-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <AdminSkeletonShimmer className="w-10 h-10 shrink-0" rounded="rounded-full" />
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <AdminSkeletonShimmer className="h-4 w-28" rounded="rounded-md" />
                        <AdminSkeletonShimmer className="h-4 w-16" rounded="rounded-full" />
                      </div>
                      <AdminSkeletonShimmer className="h-3 w-36" rounded="rounded-md" />
                    </div>
                  </div>
                  <AdminSkeletonShimmer className="h-4 w-24" rounded="rounded-md" />
                </div>
                <AdminSkeletonShimmer className="h-4 w-48" rounded="rounded-md" />
                <AdminSkeletonShimmer className="h-3.5 w-full" rounded="rounded-md" />
                <AdminSkeletonShimmer className="h-3.5 w-4/5" rounded="rounded-md" />
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <AdminSkeletonShimmer className="h-6 w-20" rounded="rounded-full" />
                  <div className="flex items-center gap-2">
                    <AdminSkeletonShimmer className="h-8 w-20" rounded="rounded-lg" />
                    <AdminSkeletonShimmer className="h-8 w-20" rounded="rounded-lg" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
