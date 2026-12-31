import React from 'react';

export const CustomerSkeletonItem = ({
  className = '',
  rounded = 'rounded-md',
  variant = 'default',
}) => {
  const variantClass = {
    default: 'customer-shimmer-default',
    subtle: 'customer-shimmer-subtle',
    dark: 'customer-shimmer-dark',
    warm: 'customer-shimmer-default',
    paper: 'customer-shimmer-subtle',
    petrol: 'customer-shimmer-dark',
    'petrol-soft': 'customer-shimmer-subtle',
    gold: 'customer-shimmer-dark',
    'gold-subtle': 'customer-shimmer-subtle',
    'white-subtle': 'customer-shimmer-subtle',
  }[variant] || 'customer-shimmer-default';

  return <div className={`${variantClass} ${rounded} ${className}`} />;
};

export const CustomerHeaderSkeleton = () => null;

export const CustomerFooterSkeleton = () => null;

export default function HomeSkeleton() {
  return (
    <div className="w-full min-h-screen bg-transparent flex flex-col font-sans">
      <CustomerHeaderSkeleton />

      <main
        className="w-full flex-1 pt-14 sm:pt-16 pb-12"
        style={{ paddingTop: "var(--customer-header-height, 64px)" }}
      >
        {/* 1. Hero Banner Carousel Skeleton */}
        <section className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 pt-3 sm:pt-4 pb-2">
          <div className="relative h-[440px] sm:h-[480px] md:h-[520px] rounded-2xl bg-white border border-gray-200 p-6 sm:p-10 lg:p-12 flex flex-col justify-between shadow-xs overflow-hidden">
            <div className="flex flex-col gap-4 max-w-xl">
              <CustomerSkeletonItem className="h-6 w-32" rounded="rounded-full" />
              <CustomerSkeletonItem className="h-10 sm:h-14 w-11/12 max-w-lg" rounded="rounded-xl" />
              <CustomerSkeletonItem className="h-4 sm:h-5 w-4/5 max-w-md" rounded="rounded-md" />
              <CustomerSkeletonItem className="h-4 w-3/5 max-w-sm" rounded="rounded-md" />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-4">
              <CustomerSkeletonItem className="h-12 w-40" rounded="rounded-xl" />
              <CustomerSkeletonItem className="h-12 w-32 border border-gray-200" rounded="rounded-xl" />
            </div>
          </div>
        </section>

        {/* 2. Watch Brand Partners Infinite Marquee */}
        <section className="w-full px-4 sm:px-8 py-4 sm:py-5 overflow-hidden">
          <div className="flex items-center justify-between gap-6 sm:gap-10 overflow-hidden">
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div key={i} className="flex items-center justify-center px-4 sm:px-8 h-10 sm:h-12 flex-shrink-0">
                <CustomerSkeletonItem className="w-24 sm:w-28 h-6 sm:h-7" rounded="rounded-md" />
              </div>
            ))}
          </div>
        </section>

        {/* 3. Shop by Category */}
        <section className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div className="flex flex-col gap-2">
              <CustomerSkeletonItem className="h-4 w-28" rounded="rounded-full" />
              <CustomerSkeletonItem className="h-8 w-60" rounded="rounded-lg" />
            </div>
            <CustomerSkeletonItem className="h-5 w-24 hidden sm:block" rounded="rounded-md" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="flex flex-col items-center gap-3 p-4 bg-white rounded-2xl border border-gray-200 shadow-xs">
                <CustomerSkeletonItem className="w-24 h-24 sm:w-28 sm:h-28" rounded="rounded-full" />
                <CustomerSkeletonItem className="h-4 w-20" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-3 w-14" rounded="rounded-md" />
              </div>
            ))}
          </div>
        </section>

        {/* 4. Today's Flash Deals */}
        <section className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <CustomerSkeletonItem className="h-8 w-8" rounded="rounded-full" />
              <div className="flex flex-col gap-1.5">
                <CustomerSkeletonItem className="h-8 w-56" rounded="rounded-lg" />
                <CustomerSkeletonItem className="h-4 w-36" rounded="rounded-md" />
              </div>
            </div>
            <CustomerSkeletonItem className="h-8 w-36" rounded="rounded-full" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-gray-200 flex flex-col gap-3 shadow-xs">
                <CustomerSkeletonItem className="w-full aspect-square" rounded="rounded-xl" />
                <CustomerSkeletonItem className="h-3.5 w-20" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-5 w-4/5" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-3.5 w-1/2" rounded="rounded-md" />
                <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-auto">
                  <CustomerSkeletonItem className="h-6 w-20" rounded="rounded-md" />
                </div>
                <CustomerSkeletonItem className="h-10 w-full" rounded="rounded-lg" />
              </div>
            ))}
          </div>
        </section>

        {/* 5. Curated Value Deal Banner */}
        <section className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-6">
          <div className="rounded-3xl bg-white border border-gray-200 p-6 sm:p-10 lg:p-12 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-xs">
            <div className="flex flex-col gap-4 max-w-xl w-full">
              <CustomerSkeletonItem className="h-5 w-32" rounded="rounded-full" />
              <CustomerSkeletonItem className="h-9 sm:h-12 w-4/5" rounded="rounded-xl" />
              <CustomerSkeletonItem className="h-4 w-full" rounded="rounded-md" />
              <div className="flex gap-4 pt-2">
                <CustomerSkeletonItem className="h-11 w-36" rounded="rounded-xl" />
              </div>
            </div>
            <CustomerSkeletonItem className="w-48 h-48 sm:w-64 sm:h-64 shrink-0" rounded="rounded-2xl" />
          </div>
        </section>

        {/* 6. Bestsellers & Curated Collection */}
        <section className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex flex-col gap-2">
              <CustomerSkeletonItem className="h-4 w-32" rounded="rounded-full" />
              <CustomerSkeletonItem className="h-8 w-64" rounded="rounded-lg" />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {[1, 2, 3, 4].map((tab) => (
                <CustomerSkeletonItem key={tab} className="h-9 w-24 shrink-0" rounded="rounded-full" />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-gray-200 flex flex-col gap-3 shadow-xs">
                <CustomerSkeletonItem className="w-full aspect-square" rounded="rounded-xl" />
                <CustomerSkeletonItem className="h-3.5 w-20" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-5 w-4/5" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-3.5 w-1/2" rounded="rounded-md" />
                <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-auto">
                  <CustomerSkeletonItem className="h-6 w-20" rounded="rounded-md" />
                </div>
                <CustomerSkeletonItem className="h-10 w-full" rounded="rounded-lg" />
              </div>
            ))}
          </div>
        </section>

        {/* 7. Horological Anatomy Triptych */}
        <section className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-6 rounded-2xl bg-white border border-gray-200 flex flex-col gap-3 shadow-xs">
                <CustomerSkeletonItem className="w-10 h-10" rounded="rounded-xl" />
                <CustomerSkeletonItem className="h-6 w-40" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-4 w-full" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-4 w-4/5" rounded="rounded-md" />
              </div>
            ))}
          </div>
        </section>
      </main>

      <CustomerFooterSkeleton />
    </div>
  );
}
