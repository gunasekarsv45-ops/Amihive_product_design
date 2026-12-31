import React from 'react';
import { CustomerSkeletonItem } from './HomeSkeleton';

export default function ForgotPasswordSkeleton() {
  return (
    <div className="w-full min-h-screen bg-transparent flex items-center justify-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-md bg-white rounded-3xl border border-gray-200 shadow-md p-8 sm:p-10 flex flex-col gap-6">
        {/* Brand Heading */}
        <div className="flex flex-col items-center text-center gap-3">
          <CustomerSkeletonItem className="h-7 w-52" rounded="rounded-md" />
          <CustomerSkeletonItem className="h-4 w-72" rounded="rounded-md" />
          <CustomerSkeletonItem className="h-4 w-56" rounded="rounded-md" />
        </div>

        {/* Input & CTA */}
        <div className="flex flex-col gap-4 pt-2">
          <div className="flex flex-col gap-1.5">
            <CustomerSkeletonItem className="h-3.5 w-28" rounded="rounded-md" />
            <CustomerSkeletonItem className="h-12 w-full border border-gray-200 bg-gray-50" rounded="rounded-xl" />
          </div>

          <CustomerSkeletonItem className="h-12 w-full shadow-xs mt-2" rounded="rounded-xl" />
        </div>

        {/* Back to Login Footer */}
        <div className="flex items-center justify-center gap-2 pt-4 border-t border-gray-100">
          <CustomerSkeletonItem className="w-4 h-4" rounded="rounded-full" />
          <CustomerSkeletonItem className="h-4 w-32" rounded="rounded-md" />
        </div>
      </div>
    </div>
  );
}
