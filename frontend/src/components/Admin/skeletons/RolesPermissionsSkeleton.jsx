import React from 'react';
import { AdminSkeletonShimmer, AdminSidebarSkeleton, AdminTopbarSkeleton } from './AdminLayoutSkeleton';

export default function RolesPermissionsSkeleton() {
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Roles Sidebar Left */}
            <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-gray-200 shadow-2xs flex flex-col gap-3">
              <AdminSkeletonShimmer className="h-5 w-28 mb-2" rounded="rounded-md" />
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="p-3.5 rounded-xl border border-gray-100 flex items-center justify-between">
                  <div className="flex flex-col gap-1">
                    <AdminSkeletonShimmer className="h-4 w-32" rounded="rounded-md" />
                    <AdminSkeletonShimmer className="h-3 w-20" rounded="rounded-md" />
                  </div>
                  <AdminSkeletonShimmer className="w-5 h-5" rounded="rounded-md" />
                </div>
              ))}
            </div>

            {/* Matrix Table Right */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden flex flex-col">
              <div className="p-5 border-b border-gray-200 flex items-center justify-between">
                <div className="flex flex-col gap-1">
                  <AdminSkeletonShimmer className="h-5 w-40" rounded="rounded-md" />
                  <AdminSkeletonShimmer className="h-3.5 w-60" rounded="rounded-md" />
                </div>
                <AdminSkeletonShimmer className="h-9 w-28" rounded="rounded-lg" />
              </div>

              <div className="divide-y divide-gray-100">
                {['Dashboard', 'Orders', 'Catalog', 'Customers', 'Marketing', 'Finances'].map((mod, i) => (
                  <div key={i} className="p-4 flex items-center justify-between gap-4">
                    <AdminSkeletonShimmer className="h-4 w-28" rounded="rounded-md" />
                    <div className="flex items-center gap-6">
                      {[1, 2, 3, 4].map((c) => (
                        <div key={c} className="flex items-center gap-1.5">
                          <AdminSkeletonShimmer className="w-4 h-4" rounded="rounded-sm" />
                          <AdminSkeletonShimmer className="h-3 w-10 hidden sm:block" rounded="rounded-md" />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
