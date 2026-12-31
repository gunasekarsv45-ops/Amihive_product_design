import React from 'react';
import { CustomerSkeletonItem } from './HomeSkeleton';

export default function LoginSkeleton() {
  return (
    <div className="w-full min-h-screen bg-transparent flex items-center justify-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-4xl bg-white rounded-3xl border border-gray-200 shadow-md overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
        {/* Left Panel: Auth Visual Banner Placeholder */}
        <div className="lg:col-span-6 bg-gray-50 p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-gray-200 relative overflow-hidden">
          <div className="flex flex-col gap-4">
            <CustomerSkeletonItem className="h-6 w-32" rounded="rounded-full" />
            <CustomerSkeletonItem className="h-9 w-60" rounded="rounded-lg" />
            <CustomerSkeletonItem className="h-4 w-72" rounded="rounded-md" />
            <CustomerSkeletonItem className="h-4 w-52" rounded="rounded-md" />
          </div>

          <div className="my-6 relative bg-white rounded-2xl h-56 border border-gray-200 flex items-center justify-center overflow-hidden shadow-xs">
            <CustomerSkeletonItem className="w-40 h-40" rounded="rounded-full" />
            <div className="absolute bottom-3 left-3">
              <CustomerSkeletonItem className="h-6 w-36" rounded="rounded-lg" />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-gray-200">
            <CustomerSkeletonItem className="w-5 h-5" rounded="rounded-full" />
            <CustomerSkeletonItem className="h-3.5 w-48" rounded="rounded-md" />
          </div>
        </div>

        {/* Right Panel: White Form Card */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center gap-6">
          <div className="flex flex-col items-center text-center gap-2">
            <CustomerSkeletonItem className="h-7 w-48" rounded="rounded-md" />
          </div>

          {/* Form Fields */}
          <div className="flex flex-col gap-4 pt-2">
            <div className="flex flex-col gap-1.5">
              <CustomerSkeletonItem className="h-3.5 w-24" rounded="rounded-md" />
              <CustomerSkeletonItem className="h-12 w-full border border-gray-200 bg-gray-50" rounded="rounded-xl" />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <CustomerSkeletonItem className="h-3.5 w-20" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-3.5 w-28" rounded="rounded-md" />
              </div>
              <CustomerSkeletonItem className="h-12 w-full border border-gray-200 bg-gray-50" rounded="rounded-xl" />
            </div>

            {/* Terms checkbox */}
            <div className="flex items-center gap-2 pt-1">
              <CustomerSkeletonItem className="w-4 h-4 shrink-0" rounded="rounded-sm" />
              <CustomerSkeletonItem className="h-3.5 w-64" rounded="rounded-md" />
            </div>

            {/* Submit Button */}
            <CustomerSkeletonItem className="h-12 w-full shadow-xs mt-2" rounded="rounded-xl" />
          </div>

          {/* Footer Link */}
          <div className="flex items-center justify-center gap-2 pt-4 border-t border-gray-100">
            <CustomerSkeletonItem className="h-4 w-40" rounded="rounded-md" />
            <CustomerSkeletonItem className="h-4 w-20" rounded="rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}
