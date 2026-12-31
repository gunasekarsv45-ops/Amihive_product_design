import React from 'react';
import { Link } from 'react-router-dom';

export default function ProductBreadcrumb({ items, product = null, productName = null }) {
  const name = productName || product?.name || 'Product Details';
  const defaultItems = [
    { label: 'Home', to: '/home' },
    ...(product?.category ? [{ label: product.category, to: `/products?category=${encodeURIComponent(product.category)}` }] : []),
  ];

  const trail = items || defaultItems;

  return (
    <div className="w-full bg-surface-container-low/60 py-space-xs border-b border-surface-container/50">
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        <nav className="flex items-center space-x-space-2xs text-on-surface-variant font-label text-label overflow-x-auto scrollbar-none py-0.5">
          {trail.map((crumb, idx) => (
            <React.Fragment key={idx}>
              <Link
                to={crumb.to}
                className="hover:text-primary transition-colors whitespace-nowrap"
              >
                {crumb.label}
              </Link>
              <span className="material-symbols-outlined text-[14px] text-outline shrink-0">
                chevron_right
              </span>
            </React.Fragment>
          ))}
          <span className="font-label-bold text-label-bold text-on-surface truncate">
            {name}
          </span>
        </nav>
      </div>
    </div>
  );
}
