import React from "react";

export default function ProductOverviewCraftStory({ onReadEssay, product = null }) {
  const story = product?.content?.story || null;

  const storyTitle =
    story?.title ||
    (product ? `${product.name} Heritage` : "Artisan Heritage");

  const storyBody =
    story?.body ||
    product?.description ||
    (product
      ? `Each ${product.name} is meticulously regulated and finished under stringent horological standards to guarantee precision and everyday luxury.`
      : "");

  const stat1Value = product?.brand || "Atelier Manufacture";
  const stat1Label = "Manufacture";

  const stat2Value = product?.category || "Luxury Timepiece";
  const stat2Label = "Collection";

  const stat3Value = product?.sku ? `Ref. ${product.sku}` : (product?.id ? `#${product.id}` : "");
  const stat3Label = "Reference Code";

  const quoteText =
    story?.quote ||
    (product
      ? `"Each ${product.name} is meticulously regulated and quality verified before leaving our vault."`
      : "");

  const storyImg =
    story?.imageUrl ||
    product?.images?.[2] ||
    product?.images?.[1] ||
    product?.images?.[0] ||
    "";

  return (
    <section className="w-full py-space-xl relative overflow-hidden bg-surface">
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        {/* Asymmetric curved band inspired by leather watch straps */}
        <div className="relative bg-primary text-on-primary rounded-[40px] lg:rounded-[64px] p-space-lg lg:p-space-xl overflow-hidden shadow-xl">
          <div className="absolute -right-24 -bottom-24 w-96 h-96 rounded-full bg-primary-container/40 blur-3xl pointer-events-none"></div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-center relative z-10">
            {/* Story text */}
            <div className="lg:col-span-6 flex flex-col gap-space-sm">
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary-fixed font-bold">
                Craftsmanship &amp; Comfort
              </span>
              <h2 className="font-headline-xl text-headline-xl font-bold tracking-tight">
                {storyTitle}
              </h2>
              <p className="font-body-lg text-body-lg text-on-primary-container leading-relaxed">
                {storyBody}
              </p>

              {/* Dimensions */}
              <div className="pt-space-sm grid grid-cols-3 gap-space-sm">
                <div className="flex flex-col">
                  <span className="font-headline-md text-headline-md font-bold text-secondary-fixed truncate">
                    {stat1Value}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-primary-container">
                    {stat1Label}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-headline-md text-headline-md font-bold text-secondary-fixed truncate">
                    {stat2Value}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-primary-container">
                    {stat2Label}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-headline-md text-headline-md font-bold text-secondary-fixed truncate">
                    {stat3Value}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-primary-container">
                    {stat3Label}
                  </span>
                </div>
              </div>

              {/* CTA */}
              <div className="pt-space-md flex flex-wrap items-center gap-space-md">
                <button
                  onClick={onReadEssay}
                  type="button"
                  className="px-space-md py-space-sm rounded-button-curve rounded-[14px] bg-secondary text-on-secondary font-label-md text-label-md font-bold tracking-wider uppercase hover:bg-secondary-container hover:text-on-secondary-container transition-colors cursor-pointer shadow-sm"
                >
                  Read the Story
                </button>
                <span className="font-label-sm text-label-sm text-on-primary-container uppercase tracking-wider">
                  Chapter 04 · Atelier Chrono
                </span>
              </div>
            </div>

            {/* Artisan Photo & Quote */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <img
                  className="w-full h-96 lg:h-[480px] object-cover rounded-3xl"
                  src={storyImg}
                  alt={product?.name || "Master Watchmaker Bench"}
                />
                <div className="absolute bottom-4 left-4 right-4 p-space-sm bg-primary/80 backdrop-blur-md rounded-2xl text-on-primary text-body-sm border border-secondary-fixed/20">
                  {quoteText}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
