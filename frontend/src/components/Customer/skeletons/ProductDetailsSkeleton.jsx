import React from 'react';
import { CustomerSkeletonItem, CustomerHeaderSkeleton, CustomerFooterSkeleton } from './HomeSkeleton';

export default function ProductDetailsSkeleton() {
  return (
    <div className="w-full min-h-screen bg-transparent flex flex-col font-sans">
      <CustomerHeaderSkeleton />

      <main className="w-full flex-1 pt-20 sm:pt-24 pb-12">
        <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-4 flex flex-col gap-10">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 py-2">
            <CustomerSkeletonItem className="h-4 w-14" rounded="rounded-md" />
            <span className="text-gray-300">/</span>
            <CustomerSkeletonItem className="h-4 w-20" rounded="rounded-md" />
            <span className="text-gray-300">/</span>
            <CustomerSkeletonItem className="h-4 w-36" rounded="rounded-md" />
          </div>

          {/* Product Purchase Hub: Gallery + Buy Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Gallery Left (Thumbnails + Main Stage) */}
            <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
              {/* Thumbnail Rail */}
              <div className="flex sm:flex-col gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <CustomerSkeletonItem
                    key={i}
                    className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 border border-gray-200"
                    rounded="rounded-xl"
                  />
                ))}
              </div>

              {/* Main Watch Dial Stage */}
              <div className="flex-1 bg-white rounded-3xl p-6 border border-gray-200 flex flex-col items-center justify-center relative shadow-xs min-h-[420px] sm:min-h-[520px]">
                <CustomerSkeletonItem className="w-64 h-64 sm:w-80 sm:h-80" rounded="rounded-full" />
                <div className="absolute top-4 right-4">
                  <CustomerSkeletonItem className="w-9 h-9" rounded="rounded-full" />
                </div>
                <div className="absolute bottom-4 left-4">
                  <CustomerSkeletonItem className="h-6 w-28" rounded="rounded-full" />
                </div>
              </div>
            </div>

            {/* Buy Panel Right */}
            <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 flex flex-col gap-6 shadow-xs">
              <div className="flex flex-col gap-2">
                <CustomerSkeletonItem className="h-5 w-32" rounded="rounded-full" />
                <CustomerSkeletonItem className="h-8 w-4/5" rounded="rounded-lg" />
                <div className="flex items-center gap-3 pt-1">
                  <CustomerSkeletonItem className="h-4 w-24" rounded="rounded-md" />
                  <span className="text-gray-300">•</span>
                  <CustomerSkeletonItem className="h-4 w-28" rounded="rounded-md" />
                </div>
              </div>

              {/* Pricing Row */}
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 flex items-baseline gap-3">
                <CustomerSkeletonItem className="h-8 w-32" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-4 w-20" rounded="rounded-md" />
                <CustomerSkeletonItem className="h-5 w-20" rounded="rounded-full" />
              </div>

              {/* Variant Selectors */}
              <div className="flex flex-col gap-3">
                <CustomerSkeletonItem className="h-4 w-28" rounded="rounded-md" />
                <div className="flex items-center gap-3">
                  {[1, 2, 3].map((i) => (
                    <CustomerSkeletonItem
                      key={i}
                      className="h-10 w-24 border border-gray-200"
                      rounded="rounded-xl"
                    />
                  ))}
                </div>
              </div>

              {/* Action Buttons: Add to Cart + Buy Now */}
              <div className="flex flex-col gap-3 pt-2">
                <CustomerSkeletonItem className="h-12 w-full shadow-xs" rounded="rounded-xl" />
                <CustomerSkeletonItem className="h-12 w-full border border-gray-200" rounded="rounded-xl" />
              </div>

              {/* Trust Value Badges */}
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-100">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-2">
                    <CustomerSkeletonItem className="w-5 h-5 shrink-0" rounded="rounded-full" />
                    <CustomerSkeletonItem className="h-3.5 w-24" rounded="rounded-md" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Specs & Craft Story Bento Grid */}
          <section className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 flex flex-col gap-6 shadow-xs">
            <div className="flex items-center gap-6 border-b border-gray-200 pb-4">
              <CustomerSkeletonItem className="h-7 w-36" rounded="rounded-md" />
              <CustomerSkeletonItem className="h-7 w-32" rounded="rounded-md" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-5 rounded-2xl bg-gray-50 border border-gray-200 flex flex-col gap-2">
                  <CustomerSkeletonItem className="w-6 h-6" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-5 w-28" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-4 w-full" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-4 w-4/5" rounded="rounded-md" />
                </div>
              ))}
            </div>
          </section>

          {/* Related Collection Section */}
          <section className="flex flex-col gap-6 pt-4">
            <div className="flex flex-col gap-2">
              <CustomerSkeletonItem className="h-4 w-32" rounded="rounded-full" />
              <CustomerSkeletonItem className="h-8 w-60" rounded="rounded-lg" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white rounded-2xl p-4 border border-gray-200 flex flex-col gap-3 shadow-xs">
                  <CustomerSkeletonItem className="w-full aspect-square" rounded="rounded-xl" />
                  <CustomerSkeletonItem className="h-4 w-4/5" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-3.5 w-1/2" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-5 w-24" rounded="rounded-md" />
                  <CustomerSkeletonItem className="h-10 w-full" rounded="rounded-lg" />
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <CustomerFooterSkeleton />
    </div>
  );
}
