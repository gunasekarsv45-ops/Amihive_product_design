import React from "react";
import SafeImage from "./SafeImage";

export default function ProductOverviewTechSpecs({ product = null }) {
  const content = product?.content || null;

  const fallbackSpecs = product
    ? [
        {
          icon: "precision_manufacturing",
          title: "Brand / Manufacture",
          value: product.brand || "Atelier Manufacture",
          desc: "Crafted under high-precision horological benchmarks.",
        },
        {
          icon: "category",
          title: "Category",
          value: product.category || "Luxury Timepiece",
          desc: product.catalogPath || "Horology Collection",
        },
        {
          icon: "qr_code",
          title: "Reference / SKU",
          value: product.sku ? `Ref. ${product.sku}` : "Manufacture Ref",
          desc: "Individual reference identifier.",
        },
        {
          icon: "inventory_2",
          title: "Stock Status",
          value: product.inStock
            ? product.lowStock
              ? `Only ${product.availableStock} Left`
              : "In Stock"
            : "Out of Stock",
          desc: product.inStock
            ? "Available for insured express dispatch."
            : "Currently awaiting atelier restocking.",
        },
      ]
    : [];

  const specs =
    content && content.specs.length > 0
      ? content.specs.map((s) => ({
          icon: s.icon || "info",
          title: s.label,
          value: s.value,
          desc: s.description,
        }))
      : fallbackSpecs;

  const headerTitle =
    content?.specHeading ||
    (product ? `${product.name} Specifications` : "Product Specifications");
  const headerDesc = content?.specSubtitle || product?.description || "";

  const heroSources = [
    content?.specImageUrl,
    product?.images?.[1],
    product?.images?.[0],
    content?.story?.imageUrl,
    ...(product?.images || []),
    ...(product?.variants || []).map((v) => v.imageUrl),
  ];

  const caption =
    content?.specImageCaption || (product?.sku ? `Ref. ${product.sku}` : "");

  return (
    <section className="w-full bg-surface-container-low py-space-xl">
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 flex flex-col gap-space-lg">
        {/* Header */}
        <div className="flex flex-col gap-space-xs max-w-xl">
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-bold">
            Technical Details
          </span>
          <h2 className="font-headline-lg text-headline-lg text-primary font-bold">
            {headerTitle}
          </h2>
          {headerDesc && (
            <p className="font-body-md text-body-md text-on-surface-variant">
              {headerDesc}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-stretch">
          {/* Left image */}
          <div className="lg:col-span-5 rounded-3xl overflow-hidden shadow-sm relative min-h-[380px] bg-primary">
            <SafeImage
              sources={heroSources}
              alt={product?.name || "Calibre Mechanism"}
              className="w-full h-full min-h-[380px] object-cover rounded-3xl"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/20 to-transparent flex flex-col justify-end p-space-lg text-on-primary rounded-3xl">
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary-fixed">
                Atelier Escapement Benchmark
              </span>
              <span className="font-headline-sm text-headline-sm font-bold">
                {caption}
              </span>
            </div>
          </div>

          {/* Right spec cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
            {specs.map((spec) => (
              <div
                key={spec.title}
                className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between border border-outline-variant/10"
              >
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline font-bold">
                    {spec.title}
                  </span>
                  <span className="material-symbols-outlined text-[18px] text-secondary">
                    {spec.icon}
                  </span>
                </div>
                <div className="pt-space-md">
                  <div className="font-headline-sm text-headline-sm font-bold text-primary">
                    {spec.value}
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    {spec.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}