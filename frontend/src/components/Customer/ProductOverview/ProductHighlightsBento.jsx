import React, { useMemo } from 'react';

export default function ProductHighlightsBento({ items = null, product = null }) {
  const displaySpecs = useMemo(() => {
    if (Array.isArray(items) && items.length > 0) return items;
    if (product) {
      const rawSpecs = product?.content?.specs || product?.specs || [];
      if (Array.isArray(rawSpecs) && rawSpecs.length > 0) {
        return rawSpecs.map((s, i) => ({
          icon: s.icon || (i % 2 === 0 ? 'precision_manufacturing' : 'diamond'),
          title: s.label || s.title || s.name,
          desc: s.value || s.desc || s.description,
          colorScheme: i % 2 === 0 ? 'primary' : 'secondary',
        }));
      }

      const generated = [];
      if (product.brand) {
        generated.push({
          icon: 'workspace_premium',
          title: `${product.brand} Provenance`,
          desc: `Genuine craft sourced directly from ${product.brand} authorized ateliers with certified provenance.`,
          colorScheme: 'primary'
        });
      }
      if (product.category) {
        generated.push({
          icon: 'diamond',
          title: `Curated ${product.category}`,
          desc: 'Selected for superior tactile feel, balanced proportions, and resilient daily performance.',
          colorScheme: 'primary'
        });
      }
      if (product.sku || product.variant) {
        generated.push({
          icon: 'verified',
          title: 'Hand-Inspected Quality',
          desc: `Unit ${product.sku || product.variant || ''} undergoes comprehensive inspection prior to vault dispatch.`,
          colorScheme: 'secondary'
        });
      }
      return generated;
    }
    return [];
  }, [items, product]);

  if (displaySpecs.length === 0) return null;

  const subtitle = product?.description || "";

  return (
    <section className="w-full py-space-xl bg-surface-container-low" id="overview">
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        <div className="max-w-3xl mb-space-lg space-y-space-2xs">
          <span className="font-label-bold text-label-bold text-primary tracking-widest uppercase">
            {product?.brand ? `${product.brand.toUpperCase()} SPEC SHEET` : 'HOROLOGY SPEC SHEET'}
          </span>
          <h2 className="font-headline-2 text-headline-2 text-on-surface font-bold">
            Mastery in Every Micron
          </h2>
          <p className="font-body-regular text-body-regular text-on-surface-variant">
            {subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
          {displaySpecs.map((item, idx) => {
            const isPrimary = item.colorScheme === 'primary';
            return (
              <div
                key={idx}
                className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm space-y-space-xs hover:shadow-md transition-shadow border border-surface-container/50"
              >
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    isPrimary
                      ? 'bg-primary-fixed text-on-primary-fixed'
                      : 'bg-secondary-fixed text-on-secondary-fixed'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                </div>
                <h3 className="font-headline-3 text-headline-3 text-on-surface font-bold">
                  {item.title}
                </h3>
                <p className="font-body-regular text-body-regular text-on-surface-variant leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
