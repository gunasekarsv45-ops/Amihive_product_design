import React from "react";
import {
  AdminSkeletonShimmer,
  AdminSidebarSkeleton,
  AdminTopbarSkeleton,
} from "./AdminLayoutSkeleton";

export function OrdersContentSkeleton() {
  return (
    <div className="p-6 md:px-7 md:py-9 max-md:px-3 max-md:py-3.5 max-md:pb-7 max-sm:px-2.5 max-sm:py-3.5 max-sm:pb-6 max-w-full">
      {/* Header Action Row Skeleton */}
      <div className="flex justify-between items-end gap-5 mb-[22px] max-md:flex-row max-md:items-center max-md:justify-between max-md:gap-2.5 max-md:mb-4 max-sm:flex-col max-sm:items-start">
        <div className="flex flex-col gap-2">
          <AdminSkeletonShimmer
            className="h-8 w-60 max-md:h-6 max-md:w-44"
            rounded="rounded-lg"
          />
          <AdminSkeletonShimmer
            className="h-4 w-96 max-md:w-64"
            rounded="rounded-md"
          />
        </div>
        <div className="flex gap-2.5 shrink-0 max-sm:w-full">
          <AdminSkeletonShimmer
            className="h-[42px] w-24 rounded-[10px] max-md:h-[38px] max-sm:flex-1"
          />
          <AdminSkeletonShimmer
            className="h-[42px] w-24 rounded-[10px] max-md:h-[38px] max-sm:flex-1"
          />
          <AdminSkeletonShimmer
            className="h-[42px] w-32 rounded-[10px] max-md:h-[38px] max-sm:flex-1"
          />
        </div>
      </div>

      {/* 5 KPI Metric Cards */}
      <div className="grid grid-cols-5 gap-3.5 mb-5 w-full max-[1250px]:grid-cols-3 max-[640px]:grid-cols-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="bg-white p-4 rounded-xl border border-[#c2c6d5]/70 shadow-[0_4px_12px_rgba(25,27,35,0.04)] flex flex-col gap-2.5"
          >
            <div className="flex items-center justify-between">
              <AdminSkeletonShimmer
                className="h-3.5 w-20"
                rounded="rounded-md"
              />
              <AdminSkeletonShimmer className="w-8 h-8" rounded="rounded-lg" />
            </div>
            <AdminSkeletonShimmer className="h-7 w-28" rounded="rounded-md" />
            <AdminSkeletonShimmer className="h-3 w-32" rounded="rounded-full" />
          </div>
        ))}
      </div>

      {/* Main Filter & Table Card */}
      <section className="bg-white border border-[#c2c6d5] rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.06)] overflow-hidden">
        {/* Status Tabs Bar */}
        <div className="flex items-center gap-4 px-4 h-12 border-b border-[#ededf8] overflow-x-auto">
          {["All", "Pending", "Processing", "Shipped", "Delivered", "Cancelled"].map(
            (tab, idx) => (
              <div key={idx} className="flex items-center gap-1.5 shrink-0">
                <AdminSkeletonShimmer
                  className="h-4 w-16"
                  rounded="rounded-md"
                />
                <AdminSkeletonShimmer
                  className="h-4 w-5"
                  rounded="rounded-full"
                />
              </div>
            )
          )}
        </div>

        {/* Filter Toolbar */}
        <div className="p-3 flex items-center gap-2 flex-wrap border-b border-[#ededf8]">
          <AdminSkeletonShimmer
            className="h-[38px] w-64 min-w-[200px]"
            rounded="rounded-lg"
          />
          <AdminSkeletonShimmer className="h-[38px] w-32" rounded="rounded-lg" />
          <AdminSkeletonShimmer className="h-[38px] w-32" rounded="rounded-lg" />
          <AdminSkeletonShimmer className="h-[38px] w-32" rounded="rounded-lg" />
          <AdminSkeletonShimmer className="h-[38px] w-32" rounded="rounded-lg" />
          <AdminSkeletonShimmer className="h-[38px] w-24" rounded="rounded-lg" />
        </div>

        {/* Bulk Action Bar */}
        <div className="p-3 px-4 flex items-center gap-3 border-b border-[#ededf8] bg-[#f8fafc]">
          <AdminSkeletonShimmer
            className="w-4 h-4 shrink-0"
            rounded="rounded-sm"
          />
          <AdminSkeletonShimmer className="h-3.5 w-24" rounded="rounded-md" />
          <AdminSkeletonShimmer
            className="h-3 w-36 hidden sm:block"
            rounded="rounded-md"
          />
          <div className="ml-auto" />
          <AdminSkeletonShimmer className="h-7 w-24" rounded="rounded-lg" />
        </div>

        {/* Orders Table Skeleton */}
        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse border-spacing-0 min-w-[840px]">
            <thead>
              <tr className="h-11 bg-[#f3f3fe] border-b border-[#ededf8]">
                <th className="px-4 text-center w-11">
                  <AdminSkeletonShimmer
                    className="w-4 h-4 mx-auto"
                    rounded="rounded-sm"
                  />
                </th>
                <th className="px-4 text-left">
                  <AdminSkeletonShimmer
                    className="h-3.5 w-16"
                    rounded="rounded-md"
                  />
                </th>
                <th className="px-4 text-left">
                  <AdminSkeletonShimmer
                    className="h-3.5 w-14"
                    rounded="rounded-md"
                  />
                </th>
                <th className="px-4 text-left">
                  <AdminSkeletonShimmer
                    className="h-3.5 w-24"
                    rounded="rounded-md"
                  />
                </th>
                <th className="px-4 text-left">
                  <AdminSkeletonShimmer
                    className="h-3.5 w-14"
                    rounded="rounded-md"
                  />
                </th>
                <th className="px-4 text-left">
                  <AdminSkeletonShimmer
                    className="h-3.5 w-14"
                    rounded="rounded-md"
                  />
                </th>
                <th className="px-4 text-left">
                  <AdminSkeletonShimmer
                    className="h-3.5 w-18"
                    rounded="rounded-md"
                  />
                </th>
                <th className="px-4 text-left">
                  <AdminSkeletonShimmer
                    className="h-3.5 w-16"
                    rounded="rounded-md"
                  />
                </th>
                <th className="px-4 text-left">
                  <AdminSkeletonShimmer
                    className="h-3.5 w-18"
                    rounded="rounded-md"
                  />
                </th>
                <th className="px-4 text-right w-[90px]">
                  <AdminSkeletonShimmer
                    className="h-3.5 w-14 ml-auto"
                    rounded="rounded-md"
                  />
                </th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <tr key={i} className="h-[62px] border-b border-[#ededf8]">
                  <td className="px-4 text-center">
                    <AdminSkeletonShimmer
                      className="w-4 h-4 mx-auto"
                      rounded="rounded-sm"
                    />
                  </td>
                  <td className="px-4">
                    <AdminSkeletonShimmer
                      className="h-4 w-20"
                      rounded="rounded-md"
                    />
                  </td>
                  <td className="px-4">
                    <AdminSkeletonShimmer
                      className="h-3.5 w-24"
                      rounded="rounded-md"
                    />
                  </td>
                  <td className="px-4">
                    <div className="flex items-center gap-2.5">
                      <AdminSkeletonShimmer
                        className="w-[34px] h-[34px] shrink-0"
                        rounded="rounded-full"
                      />
                      <div className="flex flex-col gap-1">
                        <AdminSkeletonShimmer
                          className="h-3.5 w-28"
                          rounded="rounded-md"
                        />
                        <AdminSkeletonShimmer
                          className="h-2.5 w-36"
                          rounded="rounded-md"
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4">
                    <AdminSkeletonShimmer
                      className="h-3.5 w-16"
                      rounded="rounded-md"
                    />
                  </td>
                  <td className="px-4">
                    <AdminSkeletonShimmer
                      className="h-4 w-20"
                      rounded="rounded-md"
                    />
                  </td>
                  <td className="px-4">
                    <AdminSkeletonShimmer
                      className="h-6 w-18"
                      rounded="rounded-full"
                    />
                  </td>
                  <td className="px-4">
                    <AdminSkeletonShimmer
                      className="h-6 w-20"
                      rounded="rounded-full"
                    />
                  </td>
                  <td className="px-4">
                    <AdminSkeletonShimmer
                      className="h-3.5 w-18"
                      rounded="rounded-md"
                    />
                  </td>
                  <td className="px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <AdminSkeletonShimmer
                        className="w-8 h-8"
                        rounded="rounded-lg"
                      />
                      <AdminSkeletonShimmer
                        className="w-8 h-8"
                        rounded="rounded-lg"
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer Skeleton */}
        <div className="px-4 py-3 flex items-center justify-between border-t border-[#ededf8] bg-white">
          <AdminSkeletonShimmer className="h-4 w-40" rounded="rounded-md" />
          <div className="flex items-center gap-1.5">
            <AdminSkeletonShimmer className="w-8 h-8" rounded="rounded-lg" />
            <AdminSkeletonShimmer className="w-8 h-8" rounded="rounded-lg" />
            <AdminSkeletonShimmer className="w-8 h-8" rounded="rounded-lg" />
            <AdminSkeletonShimmer className="w-8 h-8" rounded="rounded-lg" />
          </div>
        </div>
      </section>
    </div>
  );
}

export default function OrdersAdminSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAF8FF] flex font-sans">
      <AdminSidebarSkeleton />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbarSkeleton />
        <main className="w-full">
          <OrdersContentSkeleton />
        </main>
      </div>
    </div>
  );
}
