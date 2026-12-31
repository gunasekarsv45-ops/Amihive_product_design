import React from "react";
import {
  AdminSkeletonShimmer,
  AdminSidebarSkeleton,
  AdminTopbarSkeleton,
} from "./AdminLayoutSkeleton";

/**
 * High-fidelity Skeleton Loader for Admin Dashboard Content
 * Matches exact layout, grid breakpoints, card heights, and styling of DashboardPageContent
 */
export function DashboardContentSkeleton() {
  return (
    <div className="p-[14px_10px_24px] max-w-full overflow-x-hidden min-[651px]:p-[16px_14px_28px] min-[901px]:p-[24px_28px_36px] font-['Manrope',system-ui,sans-serif]">
      {/* 1. Welcome Banner */}
      <section className="flex flex-col min-[651px]:flex-row min-[651px]:items-center justify-between gap-3 mb-5">
        <div className="flex flex-col gap-1.5">
          <AdminSkeletonShimmer
            className="h-7 w-56 min-[651px]:h-8 min-[651px]:w-72"
            rounded="rounded-lg"
          />
          <AdminSkeletonShimmer
            className="h-4 w-64 min-[651px]:w-80"
            rounded="rounded-md"
          />
        </div>
        <AdminSkeletonShimmer
          className="h-[38px] w-48 shrink-0"
          rounded="rounded-lg"
        />
      </section>

      {/* 2. 6 KPI Cards Grid */}
      <section className="grid grid-cols-2 min-[641px]:grid-cols-3 min-[1401px]:grid-cols-6 gap-2.5 min-[641px]:gap-3 mb-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <article
            key={i}
            className="min-h-[88px] min-[641px]:min-h-[98px] border border-[#c2c6d5]/65 rounded-[12px] min-[641px]:rounded-[14px] bg-white p-[12px_10px] min-[641px]:p-[14px_12px] flex flex-col items-start gap-2 shadow-[0_4px_14px_rgba(25,27,35,0.04)]"
          >
            <AdminSkeletonShimmer className="h-4 w-20 min-[641px]:w-24" rounded="rounded-md" />
            <div className="flex items-center gap-2 w-full">
              <AdminSkeletonShimmer
                className="w-[26px] h-[26px] min-[641px]:w-[28px] min-[641px]:h-[28px]"
                rounded="rounded-[6px] min-[641px]:rounded-[7px]"
              />
              <AdminSkeletonShimmer className="h-5 w-20 min-[641px]:w-24" rounded="rounded-md" />
            </div>
            <AdminSkeletonShimmer className="h-3 w-28" rounded="rounded-full" />
          </article>
        ))}
      </section>

      {/* 3. Analytics Grid (3 panels: Revenue Chart + Category Donut + Payment Methods) */}
      <section className="grid grid-cols-1 min-[901px]:grid-cols-2 min-[1051px]:max-[1300px]:grid-cols-[1.6fr_0.9fr] min-[1301px]:grid-cols-[minmax(0,1.45fr)_minmax(250px,1.08fr)_minmax(260px,1fr)] gap-3 mb-3">
        {/* Panel 1: Revenue & Orders Chart */}
        <div className="bg-white border border-[#c2c6d5]/62 rounded-xl shadow-[0_4px_14px_rgba(25,27,35,0.06)] p-4 flex flex-col justify-between min-h-[350px]">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#ededf8]">
              <div className="flex items-center gap-2">
                <AdminSkeletonShimmer className="h-5 w-36" rounded="rounded-md" />
                <AdminSkeletonShimmer className="w-4 h-4" rounded="rounded-full" />
              </div>
              <div className="flex items-center gap-2">
                <AdminSkeletonShimmer className="h-8 w-28" rounded="rounded-lg" />
                <AdminSkeletonShimmer className="h-4 w-14" rounded="rounded-md" />
              </div>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-3 mt-3">
              <div className="flex items-baseline gap-2">
                <AdminSkeletonShimmer className="h-7 w-32" rounded="rounded-lg" />
                <AdminSkeletonShimmer className="h-5 w-16" rounded="rounded-full" />
                <AdminSkeletonShimmer className="h-3.5 w-24" rounded="rounded-md" />
              </div>
              <div className="flex items-center gap-3">
                <AdminSkeletonShimmer className="h-3 w-16" rounded="rounded-full" />
                <AdminSkeletonShimmer className="h-3 w-16" rounded="rounded-full" />
              </div>
            </div>
          </div>

          <div className="my-3">
            <AdminSkeletonShimmer className="h-40 w-full" rounded="rounded-xl" />
          </div>

          <div className="flex justify-between items-center px-2 pt-2 border-t border-[#ededf8]">
            {[1, 2, 3, 4, 5, 6, 7].map((k) => (
              <AdminSkeletonShimmer key={k} className="h-2.5 w-8" rounded="rounded" />
            ))}
          </div>
        </div>

        {/* Panel 2: Sales by Category */}
        <div className="bg-white border border-[#c2c6d5]/62 rounded-xl shadow-[0_4px_14px_rgba(25,27,35,0.06)] p-4 flex flex-col justify-between min-h-[350px]">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#ededf8]">
              <AdminSkeletonShimmer className="h-5 w-36" rounded="rounded-md" />
              <AdminSkeletonShimmer className="h-4 w-14" rounded="rounded-md" />
            </div>
            <AdminSkeletonShimmer className="h-3 w-28 mt-2" rounded="rounded-md" />
          </div>

          <div className="py-4 flex flex-col items-center justify-center">
            <div className="w-36 h-36 rounded-full border-[14px] border-[#ededf8] flex items-center justify-center">
              <AdminSkeletonShimmer className="h-4 w-16" rounded="rounded-md" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#ededf8]">
            {[1, 2, 3, 4].map((k) => (
              <div key={k} className="flex items-center gap-2">
                <AdminSkeletonShimmer className="w-2.5 h-2.5" rounded="rounded-full" />
                <AdminSkeletonShimmer className="h-3 w-20" rounded="rounded-md" />
              </div>
            ))}
          </div>
        </div>

        {/* Panel 3: Payment Methods */}
        <div className="bg-white border border-[#c2c6d5]/62 rounded-xl shadow-[0_4px_14px_rgba(25,27,35,0.06)] p-4 flex flex-col justify-between min-h-[350px]">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#ededf8]">
              <AdminSkeletonShimmer className="h-5 w-28" rounded="rounded-md" />
              <AdminSkeletonShimmer className="h-4 w-14" rounded="rounded-md" />
            </div>
            <AdminSkeletonShimmer className="h-3 w-24 mt-2" rounded="rounded-md" />
          </div>

          <div className="flex flex-col gap-3.5 my-3">
            {[1, 2, 3, 4].map((k) => (
              <div key={k} className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <AdminSkeletonShimmer className="h-3.5 w-24" rounded="rounded-md" />
                  <AdminSkeletonShimmer className="h-3.5 w-12" rounded="rounded-md" />
                </div>
                <AdminSkeletonShimmer className="h-2 w-full" rounded="rounded-full" />
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#ededf8] flex items-center justify-between">
            <AdminSkeletonShimmer className="h-3 w-28" rounded="rounded-md" />
            <AdminSkeletonShimmer className="h-4 w-16" rounded="rounded-md" />
          </div>
        </div>
      </section>

      {/* 4. Operations Grid (3 panels: Active Banners + Low Stock Items + Recent Transactions) */}
      <section className="grid grid-cols-1 min-[901px]:grid-cols-2 min-[1051px]:max-[1300px]:grid-cols-[1.2fr_1fr] min-[1301px]:grid-cols-[1.35fr_1.05fr_1.05fr] gap-3 mb-3">
        {/* Panel 1: Active Banners */}
        <div className="bg-white border border-[#c2c6d5]/62 rounded-xl shadow-[0_4px_14px_rgba(25,27,35,0.06)] p-4 flex flex-col justify-between min-h-[260px]">
          <div className="flex items-center justify-between pb-2 border-b border-[#ededf8]">
            <AdminSkeletonShimmer className="h-5 w-32" rounded="rounded-md" />
            <div className="flex items-center gap-1.5">
              <AdminSkeletonShimmer className="w-6 h-6" rounded="rounded-md" />
              <AdminSkeletonShimmer className="w-6 h-6" rounded="rounded-md" />
            </div>
          </div>

          <div className="my-2.5">
            <AdminSkeletonShimmer className="h-32 w-full" rounded="rounded-lg" />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#ededf8]">
            <AdminSkeletonShimmer className="h-4 w-36" rounded="rounded-md" />
            <AdminSkeletonShimmer className="h-4 w-20" rounded="rounded-full" />
          </div>
        </div>

        {/* Panel 2: Low Stock Items */}
        <div className="bg-white border border-[#c2c6d5]/62 rounded-xl shadow-[0_4px_14px_rgba(25,27,35,0.06)] p-4 flex flex-col min-h-[260px]">
          <div className="flex items-center justify-between pb-2 border-b border-[#ededf8] mb-2.5">
            <AdminSkeletonShimmer className="h-5 w-32" rounded="rounded-md" />
            <AdminSkeletonShimmer className="h-7 w-20" rounded="rounded-md" />
          </div>

          <div className="flex flex-col gap-2">
            {[1, 2, 3].map((k) => (
              <div
                key={k}
                className="flex items-center gap-2.5 p-2 border border-[#ededf8] rounded-lg"
              >
                <AdminSkeletonShimmer className="w-9 h-9 shrink-0" rounded="rounded-lg" />
                <div className="flex-1 flex flex-col gap-1 min-w-0">
                  <AdminSkeletonShimmer className="h-3.5 w-32" rounded="rounded-md" />
                  <AdminSkeletonShimmer className="h-2.5 w-20" rounded="rounded-md" />
                </div>
                <AdminSkeletonShimmer className="h-4 w-14 shrink-0" rounded="rounded-md" />
              </div>
            ))}
          </div>
        </div>

        {/* Panel 3: Recent Transactions */}
        <div className="bg-white border border-[#c2c6d5]/62 rounded-xl shadow-[0_4px_14px_rgba(25,27,35,0.06)] p-4 flex flex-col min-h-[260px]">
          <div className="flex items-center justify-between pb-2 border-b border-[#ededf8] mb-2.5">
            <AdminSkeletonShimmer className="h-5 w-36" rounded="rounded-md" />
            <AdminSkeletonShimmer className="h-4 w-14" rounded="rounded-md" />
          </div>

          <div className="flex flex-col gap-2">
            {[1, 2, 3].map((k) => (
              <div
                key={k}
                className="flex items-center gap-2.5 p-2 border border-[#ededf8] rounded-lg"
              >
                <AdminSkeletonShimmer className="w-8 h-8 shrink-0" rounded="rounded-full" />
                <div className="flex-1 flex flex-col gap-1 min-w-0">
                  <AdminSkeletonShimmer className="h-3.5 w-28" rounded="rounded-md" />
                  <AdminSkeletonShimmer className="h-2.5 w-20" rounded="rounded-md" />
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <AdminSkeletonShimmer className="h-3.5 w-16" rounded="rounded-md" />
                  <AdminSkeletonShimmer className="h-3 w-12" rounded="rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Recent Orders Table */}
      <section className="bg-white border border-[#c2c6d5]/62 rounded-xl shadow-[0_4px_14px_rgba(25,27,35,0.06)] p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between pb-3 border-b border-[#ededf8]">
          <AdminSkeletonShimmer className="h-5 w-32" rounded="rounded-md" />
          <AdminSkeletonShimmer className="h-4 w-28" rounded="rounded-md" />
        </div>

        {/* Table Mockup */}
        <div className="w-full overflow-x-auto">
          <div className="h-10 bg-[#f3f3fe] rounded-lg px-4 flex items-center justify-between gap-4 border border-[#ededf8] min-w-[760px]">
            <AdminSkeletonShimmer className="w-4 h-4" rounded="rounded" />
            <AdminSkeletonShimmer className="h-3.5 w-16" rounded="rounded" />
            <AdminSkeletonShimmer className="h-3.5 w-20" rounded="rounded" />
            <AdminSkeletonShimmer className="h-3.5 w-24" rounded="rounded" />
            <AdminSkeletonShimmer className="h-3.5 w-14" rounded="rounded" />
            <AdminSkeletonShimmer className="h-3.5 w-16" rounded="rounded" />
            <AdminSkeletonShimmer className="h-3.5 w-20" rounded="rounded" />
            <AdminSkeletonShimmer className="h-3.5 w-16" rounded="rounded" />
            <AdminSkeletonShimmer className="h-3.5 w-16" rounded="rounded" />
          </div>

          <div className="divide-y divide-[#ededf8] min-w-[760px]">
            {[1, 2, 3, 4, 5].map((k) => (
              <div key={k} className="h-14 px-4 flex items-center justify-between gap-4">
                <AdminSkeletonShimmer className="w-4 h-4" rounded="rounded" />
                <AdminSkeletonShimmer className="h-4 w-16" rounded="rounded" />
                <AdminSkeletonShimmer className="h-3.5 w-20" rounded="rounded" />
                <div className="flex items-center gap-2">
                  <AdminSkeletonShimmer className="w-7 h-7" rounded="rounded-full" />
                  <AdminSkeletonShimmer className="h-3.5 w-24" rounded="rounded" />
                </div>
                <AdminSkeletonShimmer className="h-3.5 w-12" rounded="rounded" />
                <AdminSkeletonShimmer className="h-4 w-16" rounded="rounded" />
                <AdminSkeletonShimmer className="h-5 w-16" rounded="rounded-full" />
                <AdminSkeletonShimmer className="h-5 w-20" rounded="rounded-full" />
                <AdminSkeletonShimmer className="h-7 w-20" rounded="rounded-md" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * Full-page Dashboard Skeleton Loader (used by MasterSkeletonLoader and App.jsx route transitions)
 */
export default function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAF8FF] flex font-sans">
      <AdminSidebarSkeleton />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbarSkeleton />

        <main>
          <DashboardContentSkeleton />
        </main>
      </div>
    </div>
  );
}
