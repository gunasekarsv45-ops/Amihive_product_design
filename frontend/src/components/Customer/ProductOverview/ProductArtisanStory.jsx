import React from 'react';

export default function ProductArtisanStory({ product = null }) {
  const story = product?.content?.story || null;
  const brand = product?.brand || 'AMIHIVE';
  const name = product?.name || 'Curated Timepiece';

  const storyImg1 = story?.imageUrl || product?.images?.[1] || product?.imageUrl || '';
  const storyImg2 = product?.images?.[2] || product?.images?.[0] || product?.imageUrl || '';
  const storyImg3 = product?.images?.[3] || product?.images?.[1] || product?.imageUrl || '';

  const eyebrow = story?.eyebrow || 'GENUINE WORKBENCH INTEGRITY';
  const title = story?.title || `Born from the collision of classic watchmaking and natural craft.`;
  const body = story?.body || product?.description || `Conceived to dismantle the false dichotomy between disposable fast-fashion and inaccessible luxury status pieces. Designed in our studio and assembled alongside heritage technicians.`;

  return (
    <section className="w-full py-space-3xl bg-surface" id="artisan-story">
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 space-y-space-2xl">
        {/* Split Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
          <div className="lg:col-span-6 space-y-space-sm pr-0 lg:pr-space-lg">
            <span className="font-label-bold text-label-bold text-secondary uppercase tracking-wider">
              {eyebrow}
            </span>
            <h2 className="font-headline-1 text-headline-1 text-on-surface">
              {title}
            </h2>
            <p className="font-body-regular text-body-regular text-on-surface-variant leading-relaxed">
              {body}
            </p>
            <div className="pt-space-xs flex items-center gap-space-lg text-on-surface font-body-bold flex-wrap">
              <div>
                <div className="font-headline-2 text-headline-2 text-primary font-bold">100%</div>
                <div className="font-caption text-caption text-on-surface-variant">Inspected Integrity</div>
              </div>
              <div>
                <div className="font-headline-2 text-headline-2 text-primary font-bold">316L</div>
                <div className="font-caption text-caption text-on-surface-variant">Surgical Grade Case</div>
              </div>
              <div>
                <div className="font-headline-2 text-headline-2 text-primary font-bold">28,800</div>
                <div className="font-caption text-caption text-on-surface-variant">High-Frequency VPH</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden shadow-xl aspect-4/3 bg-surface-container">
              {storyImg1 ? (
                <img
                  className="w-full h-full object-cover rounded-3xl"
                  src={storyImg1}
                  alt={name}
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-surface-container text-on-surface-variant">
                  <span className="material-symbols-outlined text-[48px]">precision_manufacturing</span>
                </div>
              )}
              <div className="absolute bottom-space-md left-space-md right-space-md p-space-sm rounded-xl bg-inverse-surface/80 backdrop-blur text-inverse-on-surface">
                <span className="font-label-bold text-label-bold block">{brand} Studio</span>
                <span className="font-caption text-caption text-outline-variant">
                  Regulation &amp; Chronometric Rate Verification
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Split Row 2: Dial Finishing & Leather Origin */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-space-lg">
          <div className="rounded-2xl bg-surface-container-low p-space-lg flex flex-col justify-between space-y-space-md border border-surface-container/60">
            <div className="space-y-space-xs">
              <span className="font-label-bold text-label-bold text-primary uppercase">
                DIAL ARCHITECTURE
              </span>
              <h3 className="font-headline-2 text-headline-2 text-on-surface">
                Finishing &amp; Legibility
              </h3>
              <p className="font-body-regular text-body-regular text-on-surface-variant leading-relaxed">
                Treated with microscopic detailing that shifts from subtle matte tones in interior light to rich deep highlights under direct sunlight.
              </p>
            </div>
            <div className="aspect-16/9 rounded-2xl overflow-hidden bg-surface-container shadow-sm">
              {storyImg2 ? (
                <img
                  className="w-full h-full object-cover rounded-2xl"
                  src={storyImg2}
                  alt={`${name} dial finish`}
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-surface-container text-on-surface-variant">
                  <span className="material-symbols-outlined text-[36px]">visibility</span>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-surface-container-low p-space-lg flex flex-col justify-between space-y-space-md border border-surface-container/60">
            <div className="space-y-space-xs">
              <span className="font-label-bold text-label-bold text-secondary uppercase">
                ETHICAL MATERIAL SELECTION
              </span>
              <h3 className="font-headline-2 text-headline-2 text-on-surface">
                Artisanal Materials
              </h3>
              <p className="font-body-regular text-body-regular text-on-surface-variant leading-relaxed">
                Sourced directly from certified suppliers. Completely skin-breathable, hypoallergenic, and fitted with precision components for effortless daily wear.
              </p>
            </div>
            <div className="aspect-16/9 rounded-2xl overflow-hidden bg-surface-container shadow-sm">
              {storyImg3 ? (
                <img
                  className="w-full h-full object-cover rounded-2xl"
                  src={storyImg3}
                  alt={`${name} materials`}
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-surface-container text-on-surface-variant">
                  <span className="material-symbols-outlined text-[36px]">texture</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
