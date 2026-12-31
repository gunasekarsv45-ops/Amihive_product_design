import React from 'react';

export default function ProductTechSpecs({ specs = null }) {
  if (!specs) return null;
  const data = {
    caseAndCrystal: Array.isArray(specs.caseAndCrystal) ? specs.caseAndCrystal : [],
    dialAndHands: Array.isArray(specs.dialAndHands) ? specs.dialAndHands : [],
    movementEngine: Array.isArray(specs.movementEngine) ? specs.movementEngine : [],
    strapAndPackaging: Array.isArray(specs.strapAndPackaging) ? specs.strapAndPackaging : [],
  };
  if (
    data.caseAndCrystal.length === 0 &&
    data.dialAndHands.length === 0 &&
    data.movementEngine.length === 0 &&
    data.strapAndPackaging.length === 0
  ) {
    return null;
  }

  return (
    <section className="w-full py-space-2xl bg-surface-container-low" id="specifications">
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        <div className="max-w-3xl mb-space-lg space-y-space-2xs">
          <span className="font-label-bold text-label-bold text-primary tracking-widest uppercase">
            TECHNICAL BLUEPRINT
          </span>
          <h2 className="font-headline-2 text-headline-2 text-on-surface font-bold">
            Complete Product Specifications
          </h2>
          <p className="font-body-regular text-body-regular text-on-surface-variant">
            Full mechanical and material disclosure for discerning collectors and horology enthusiasts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-space-lg bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm border border-surface-container/60">
          {/* Spec Column 1 */}
          <div className="space-y-space-md">
            <div>
              <h3 className="font-body-bold text-body-bold text-primary uppercase pb-space-xs border-b border-surface-container">
                Case &amp; Crystal
              </h3>
              <dl className="space-y-space-2xs pt-space-xs font-body-regular text-body-regular">
                {data.caseAndCrystal.map((item, idx) => (
                  <div
                    key={idx}
                    className={`flex justify-between py-1.5 ${
                      idx < data.caseAndCrystal.length - 1 ? 'border-b border-surface-container-low' : ''
                    }`}
                  >
                    <dt className="text-on-surface-variant">{item.label}</dt>
                    <dd className="font-body-bold text-on-surface text-right">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <h3 className="font-body-bold text-body-bold text-primary uppercase pb-space-xs border-b border-surface-container">
                Dial &amp; Hands
              </h3>
              <dl className="space-y-space-2xs pt-space-xs font-body-regular text-body-regular">
                {data.dialAndHands.map((item, idx) => (
                  <div
                    key={idx}
                    className={`flex justify-between py-1.5 ${
                      idx < data.dialAndHands.length - 1 ? 'border-b border-surface-container-low' : ''
                    }`}
                  >
                    <dt className="text-on-surface-variant">{item.label}</dt>
                    <dd className="font-body-bold text-on-surface text-right">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Spec Column 2 */}
          <div className="space-y-space-md">
            <div>
              <h3 className="font-body-bold text-body-bold text-secondary uppercase pb-space-xs border-b border-surface-container">
                Movement Engine
              </h3>
              <dl className="space-y-space-2xs pt-space-xs font-body-regular text-body-regular">
                {data.movementEngine.map((item, idx) => (
                  <div
                    key={idx}
                    className={`flex justify-between py-1.5 ${
                      idx < data.movementEngine.length - 1 ? 'border-b border-surface-container-low' : ''
                    }`}
                  >
                    <dt className="text-on-surface-variant">{item.label}</dt>
                    <dd className="font-body-bold text-on-surface text-right">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <h3 className="font-body-bold text-body-bold text-secondary uppercase pb-space-xs border-b border-surface-container">
                Strap &amp; Packaging
              </h3>
              <dl className="space-y-space-2xs pt-space-xs font-body-regular text-body-regular">
                {data.strapAndPackaging.map((item, idx) => (
                  <div
                    key={idx}
                    className={`flex justify-between py-1.5 ${
                      idx < data.strapAndPackaging.length - 1 ? 'border-b border-surface-container-low' : ''
                    }`}
                  >
                    <dt className="text-on-surface-variant">{item.label}</dt>
                    <dd className="font-body-bold text-on-surface text-right">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
