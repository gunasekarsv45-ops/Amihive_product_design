import React from 'react';
import { AdminSkeletonShimmer, AdminSidebarSkeleton, AdminTopbarSkeleton } from './AdminLayoutSkeleton';

export default function SettingsAdminSkeleton() {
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
            <AdminSkeletonShimmer className="h-10 w-36 bg-primary/20" rounded="rounded-xl" />
          </div>

          {/* Settings Tabs */}
          <div className="flex items-center gap-3 overflow-x-auto pb-1 border-b border-gray-200">
            {['General Store Info', 'Regional & Currency', 'Logistics & Dispatch', 'Taxes & GSTIN', 'Security & API'].map((t, i) => (
              <AdminSkeletonShimmer key={i} className="h-9 w-36 shrink-0" rounded="rounded-xl" />
            ))}
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs p-8 flex flex-col gap-6 max-w-4xl">
            <div className="flex flex-col gap-1 pb-4 border-b border-gray-100">
              <AdminSkeletonShimmer className="h-5 w-48" rounded="rounded-md" />
              <AdminSkeletonShimmer className="h-4 w-72" rounded="rounded-md" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="flex flex-col gap-2">
                  <AdminSkeletonShimmer className="h-4 w-28" rounded="rounded-md" />
                  <AdminSkeletonShimmer className="h-11 w-full border border-gray-200" rounded="rounded-xl" />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex flex-col gap-1">
                <AdminSkeletonShimmer className="h-4 w-40" rounded="rounded-md" />
                <AdminSkeletonShimmer className="h-3 w-56" rounded="rounded-md" />
              </div>
              <AdminSkeletonShimmer className="w-12 h-6" rounded="rounded-full" />
            </div>

            <div className="flex justify-end pt-4">
              <AdminSkeletonShimmer className="h-10 w-36 bg-primary/20" rounded="rounded-xl" />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
