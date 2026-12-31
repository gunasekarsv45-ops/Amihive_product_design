import React from "react";
import {
  AdminSkeletonShimmer,
  AdminSidebarSkeleton,
  AdminTopbarSkeleton,
} from "./AdminLayoutSkeleton";

// Re-export for backward compatibility
export const SkeletonPulseItem = AdminSkeletonShimmer;

export function ReturnsContentSkeleton() {
  return (
    <div className="p-6 md:px-7 md:py-9 max-md:px-3 max-md:py-3.5 max-md:pb-7 max-sm:px-2.5 max-sm:py-3.5 max-sm:pb-6 max-w-full font-['Manrope',system-ui,sans-serif]">
      {/* Header Action Row Skeleton */}
      <div className="flex justify-between items-end gap-5 mb-[22px] max-md:flex-row max-md:items-center max-md:justify-between max-md:gap-2.5 max-md:mb-4 max-sm:flex-col max-sm:items-start">
        <div className="flex flex-col gap-2">
          <AdminSkeletonShimmer
            className="h-8 w-64 max-md:h-6 max-md:w-48"
            rounded="rounded-lg"
          />
          <AdminSkeletonShimmer
            className="h-4 w-96 max-md:w-64"
            rounded="rounded-md"
          />
        </div>
        <div className="flex gap-2.5 flex-wrap shrink-0 max-[640px]:w-full max-[640px]:gap-2">
          <AdminSkeletonShimmer
            className="h-[42px] w-24 rounded-[10px] max-md:h-[38px] max-[650px]:flex-1"
          />
          <AdminSkeletonShimmer
            className="h-[42px] w-24 rounded-[10px] max-md:h-[38px] max-[650px]:flex-1"
          />
          <AdminSkeletonShimmer
            className="h-[42px] w-36 rounded-[10px] max-md:h-[38px] max-[650px]:flex-1"
          />
          <AdminSkeletonShimmer
            className="h-[42px] w-32 rounded-[10px] max-md:h-[38px] max-[650px]:flex-1"
          />
        </div>
      </div>

      {/* 6 KPI Metric Cards matching Dashboard/Products shimmer */}
      <div className="grid grid-cols-6 gap-3 mb-6 max-[1400px]:grid-cols-3 max-[640px]:grid-cols-2 max-[640px]:gap-2">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="kpi-card min-h-[88px] min-[641px]:min-h-[98px] border border-[#c2c6d5]/65 rounded-[12px] min-[641px]:rounded-[14px] bg-white p-[12px_10px] min-[641px]:p-[14px_12px] flex flex-col items-start gap-2 shadow-[0_4px_14px_rgba(25,27,35,0.04)]"
          >
            <AdminSkeletonShimmer className="h-4 w-24 max-sm:w-20" rounded="rounded-md" />
            <div className="flex items-center gap-2 w-full">
              <AdminSkeletonShimmer className="w-[26px] h-[26px] min-[641px]:w-[28px] min-[641px]:h-[28px] rounded-[6px] shrink-0" />
              <AdminSkeletonShimmer className="h-5 w-20 max-sm:w-16" rounded="rounded-md" />
            </div>
            <AdminSkeletonShimmer className="h-3 w-28 rounded-full mt-auto" />
          </div>
        ))}
      </div>

      {/* Main Filter & Table Card */}
      <section className="bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] overflow-hidden">
        {/* Status Tabs Bar */}
        <div className="flex items-center gap-4 px-4 h-12 border-b border-[#ededf8] overflow-x-auto">
          {["All", "Requested", "Approved", "Received", "Refunded", "Rejected"].map(
            (tab, idx) => (
              <div key={idx} className="flex items-center gap-1.5 shrink-0">
                <AdminSkeletonShimmer
                  className="h-4 w-16"
                  rounded="rounded-md"
                />
                <AdminSkeletonShimmer
                  className="h-4 w-6"
                  rounded="rounded-full"
                />
              </div>
            )
          )}
        </div>

        {/* Filter Toolbar */}
        <div className="p-3 flex items-center gap-2 flex-wrap border-b border-[#ededf8]">
          <AdminSkeletonShimmer
            className="h-[38px] flex-1 min-w-[240px] max-w-[320px] max-[650px]:min-w-full"
            rounded="rounded-lg"
          />
          <AdminSkeletonShimmer className="h-[38px] w-36 max-[650px]:flex-1" rounded="rounded-lg" />
          <AdminSkeletonShimmer className="h-[38px] w-28 max-[650px]:flex-1" rounded="rounded-lg" />
          <AdminSkeletonShimmer className="h-[38px] w-32 max-[650px]:flex-1" rounded="rounded-lg" />
          <AdminSkeletonShimmer className="h-[38px] w-32 max-[650px]:flex-1" rounded="rounded-lg" />
          <AdminSkeletonShimmer className="h-[38px] w-24 max-[650px]:flex-1" rounded="rounded-lg" />
        </div>

        {/* Bulk Action Bar */}
        <div className="p-3 px-4 flex items-center gap-3 border-b border-[#ededf8] bg-[#f8fafc]">
          <AdminSkeletonShimmer
            className="w-4 h-4 shrink-0"
            rounded="rounded-sm"
          />
          <AdminSkeletonShimmer className="h-3.5 w-20" rounded="rounded-md" />
          <AdminSkeletonShimmer
            className="h-3 w-36 hidden sm:block"
            rounded="rounded-md"
          />
          <div className="ml-auto" />
          <AdminSkeletonShimmer className="h-3.5 w-20" rounded="rounded-md" />
          <AdminSkeletonShimmer className="h-8 w-28" rounded="rounded-lg" />
        </div>

        {/* Desktop & Tablet Table Skeleton matching ProductsTable shimmer */}
        <div className="w-full overflow-x-auto max-[900px]:hidden">
          <table className="w-full border-collapse border-spacing-0 min-w-[1080px]">
            <thead>
              <tr className="h-11 bg-[#f3f3fe] border-b border-[#ededf8]">
                <th className="px-3.5 text-center w-11">
                  <AdminSkeletonShimmer className="w-4 h-4 mx-auto" rounded="rounded-sm" />
                </th>
                <th className="px-3.5 text-left">
                  <AdminSkeletonShimmer className="h-3.5 w-16" rounded="rounded-md" />
                </th>
                <th className="px-3.5 text-left">
                  <AdminSkeletonShimmer className="h-3.5 w-16" rounded="rounded-md" />
                </th>
                <th className="px-3.5 text-left">
                  <AdminSkeletonShimmer className="h-3.5 w-20" rounded="rounded-md" />
                </th>
                <th className="px-3.5 text-left">
                  <AdminSkeletonShimmer className="h-3.5 w-16" rounded="rounded-md" />
                </th>
                <th className="px-3.5 text-left">
                  <AdminSkeletonShimmer className="h-3.5 w-16" rounded="rounded-md" />
                </th>
                <th className="px-3.5 text-left">
                  <AdminSkeletonShimmer className="h-3.5 w-24" rounded="rounded-md" />
                </th>
                <th className="px-3.5 text-left">
                  <AdminSkeletonShimmer className="h-3.5 w-24" rounded="rounded-md" />
                </th>
                <th className="px-3.5 text-left">
                  <AdminSkeletonShimmer className="h-3.5 w-24" rounded="rounded-md" />
                </th>
                <th className="px-3.5 text-left">
                  <AdminSkeletonShimmer className="h-3.5 w-24" rounded="rounded-md" />
                </th>
                <th className="px-3.5 text-center w-[130px]">
                  <AdminSkeletonShimmer className="h-3.5 w-14 mx-auto" rounded="rounded-md" />
                </th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="h-[62px] border-b border-[#ededf8]">
                  <td className="px-3.5 text-center">
                    <AdminSkeletonShimmer className="w-4 h-4 mx-auto" rounded="rounded-sm" />
                  </td>
                  <td className="px-3.5">
                    <AdminSkeletonShimmer className="h-4 w-20" rounded="rounded-md" />
                  </td>
                  <td className="px-3.5">
                    <AdminSkeletonShimmer className="h-3.5 w-20" rounded="rounded-md" />
                  </td>
                  <td className="px-3.5">
                    <div className="flex items-center gap-2.5">
                      <AdminSkeletonShimmer className="w-[34px] h-[34px] shrink-0" rounded="rounded-full" />
                      <div className="flex flex-col gap-1">
                        <AdminSkeletonShimmer className="h-3.5 w-28" rounded="rounded-md" />
                        <AdminSkeletonShimmer className="h-2.5 w-36" rounded="rounded-md" />
                      </div>
                    </div>
                  </td>
                  <td className="px-3.5">
                    <div className="flex items-center gap-2.5">
                      <AdminSkeletonShimmer className="w-[36px] h-[36px] shrink-0" rounded="rounded-lg" />
                      <div className="flex flex-col gap-1">
                        <AdminSkeletonShimmer className="h-3.5 w-32" rounded="rounded-md" />
                        <AdminSkeletonShimmer className="h-2.5 w-20" rounded="rounded-md" />
                      </div>
                    </div>
                  </td>
                  <td className="px-3.5">
                    <AdminSkeletonShimmer className="h-3.5 w-24" rounded="rounded-md" />
                  </td>
                  <td className="px-3.5">
                    <AdminSkeletonShimmer className="h-3.5 w-20" rounded="rounded-md" />
                  </td>
                  <td className="px-3.5">
                    <AdminSkeletonShimmer className="h-6 w-24" rounded="rounded-full" />
                  </td>
                  <td className="px-3.5">
                    <AdminSkeletonShimmer className="h-4 w-20" rounded="rounded-md" />
                  </td>
                  <td className="px-3.5">
                    <AdminSkeletonShimmer className="h-6 w-20" rounded="rounded-full" />
                  </td>
                  <td className="px-3.5 text-center">
                    <AdminSkeletonShimmer className="w-8 h-8 mx-auto" rounded="rounded-lg" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Table Cards Skeleton View matching Products shimmer */}
        <div className="p-3 flex flex-col gap-2.5 min-[901px]:hidden">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="p-4 bg-white rounded-xl border border-[#ededf8] flex flex-col gap-2.5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <AdminSkeletonShimmer className="w-10 h-10 shrink-0" rounded="rounded-lg" />
                <div className="flex-1">
                  <AdminSkeletonShimmer className="h-4 w-3/4 mb-1.5" rounded="rounded-md" />
                  <AdminSkeletonShimmer className="h-3 w-1/3" rounded="rounded-md" />
                </div>
              </div>
              <AdminSkeletonShimmer className="h-3 w-1/2" rounded="rounded-md" />
            </div>
          ))}
        </div>

        {/* Pagination Footer Skeleton */}
        <div className="p-[14px_16px] flex items-center justify-between border-t border-[#ededf8] bg-white flex-wrap gap-2.5">
          <div className="flex items-center gap-3">
            <AdminSkeletonShimmer className="h-4 w-44" rounded="rounded-md" />
            <AdminSkeletonShimmer className="h-7 w-24" rounded="rounded-lg" />
          </div>
          <div className="flex items-center gap-1.5">
            <AdminSkeletonShimmer className="min-w-8 h-8" rounded="rounded-lg" />
            <AdminSkeletonShimmer className="min-w-8 h-8" rounded="rounded-lg" />
            <AdminSkeletonShimmer className="min-w-8 h-8" rounded="rounded-lg" />
            <AdminSkeletonShimmer className="min-w-8 h-8" rounded="rounded-lg" />
          </div>
        </div>
      </section>

      {/* Bottom Sections Skeleton (Return Policy & Top Return Reasons) */}
      <section className="grid grid-cols-[1.15fr_1fr] gap-4 mt-[18px] max-[900px]:grid-cols-1 max-[650px]:gap-3">
        {/* Card 1: Return Policy Skeleton */}
        <div className="bg-white border border-[#c2c6d5] rounded-xl p-[18px_20px] shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex flex-col">
          <div className="flex items-start justify-between gap-3 mb-3.5">
            <div className="flex flex-col gap-1.5">
              <AdminSkeletonShimmer className="h-4 w-28" rounded="rounded-md" />
              <AdminSkeletonShimmer className="h-3 w-48" rounded="rounded-md" />
            </div>
            <AdminSkeletonShimmer className="h-6 w-20" rounded="rounded-md" />
          </div>
          <div className="grid gap-[9px]">
            {[1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-[10px_12px] border border-[#ededf8] rounded-[9px] bg-white"
              >
                <AdminSkeletonShimmer className="w-6 h-6 shrink-0 mt-px" rounded="rounded-full" />
                <div className="flex flex-col gap-1 flex-1">
                  <AdminSkeletonShimmer className="h-3.5 w-36" rounded="rounded-md" />
                  <AdminSkeletonShimmer className="h-2.5 w-56" rounded="rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Card 2: Top Return Reasons Skeleton */}
        <div className="bg-white border border-[#c2c6d5] rounded-xl p-[18px_20px] shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex flex-col">
          <div className="flex items-start justify-between gap-3 mb-3.5">
            <div className="flex flex-col gap-1.5">
              <AdminSkeletonShimmer className="h-4 w-36" rounded="rounded-md" />
              <AdminSkeletonShimmer className="h-3 w-48" rounded="rounded-md" />
            </div>
            <AdminSkeletonShimmer className="h-5 w-20" rounded="rounded-full" />
          </div>
          <div className="grid gap-[11px]">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="grid gap-[5px]">
                <div className="flex justify-between items-center">
                  <AdminSkeletonShimmer className="h-3.5 w-28" rounded="rounded-md" />
                  <AdminSkeletonShimmer className="h-3.5 w-8" rounded="rounded-md" />
                </div>
                <AdminSkeletonShimmer className="h-[7px] w-full" rounded="rounded-full" />
              </div>
            ))}
          </div>
          <div className="mt-4 p-[10px_12px] bg-[#f3f3fe] rounded-lg flex items-center gap-2">
            <AdminSkeletonShimmer className="w-4 h-4 shrink-0" rounded="rounded-full" />
            <AdminSkeletonShimmer className="h-3 w-64" rounded="rounded-md" />
          </div>
        </div>
      </section>
    </div>
  );
}

export default function ReturnsAdminSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAF8FF] flex font-sans">
      <AdminSidebarSkeleton />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbarSkeleton />
        <main className="w-full">
          <ReturnsContentSkeleton />
        </main>
      </div>
    </div>
  );
}
