import React, { useState, useEffect } from 'react';
import ProductCard from '../Universal/ProductCard';
import { homeService } from '../../../services/Customer/homeService';

export default function ProductCrossSell({ products: propProducts = null, productId = null, onQuickAdd }) {
  const [liveProducts, setLiveProducts] = useState([]);
  const [addedItems, setAddedItems] = useState({});

  useEffect(() => {
    if (Array.isArray(propProducts) && propProducts.length > 0) {
      setLiveProducts(propProducts);
      return;
    }

    let isMounted = true;
    const controller = new AbortController();

    // Fetch live recommended / cross-sell products from backend
    homeService
      .getRecommended({ limit: 4, signal: controller.signal })
      .then((data) => {
        if (!isMounted) return;
        if (Array.isArray(data) && data.length > 0) {
          const mapped = data.map((item) => ({
            id: item.id,
            guild: item.brand || item.guild || 'AMIHIVE ATELIER',
            name: item.name || item.title || 'Curated Timepiece',
            price: Number(item.price || 0),
            originalPrice: item.originalPrice || item.mrp || null,
            badge: item.badge || (item.discountPercent ? `Save ${item.discountPercent}%` : null),
            badgeColor: item.badgeColor || 'bg-[#E8F5E9] text-[#388E3C]',
            image: item.imageUrl || item.image || '',
            alt: item.alt || item.name || 'Complementary product',
          }));
          setLiveProducts(mapped);
        } else {
          // Graceful fallback to bestsellers from live API
          return homeService.getBestsellers({ limit: 4, signal: controller.signal });
        }
      })
      .then((bestsellers) => {
        if (!isMounted || !Array.isArray(bestsellers) || bestsellers.length === 0) return;
        const mapped = bestsellers.map((item) => ({
          id: item.id,
          guild: item.brand || item.guild || 'AMIHIVE ATELIER',
          name: item.name || item.title || 'Curated Timepiece',
          price: Number(item.price || 0),
          originalPrice: item.originalPrice || item.mrp || null,
          badge: item.badge || (item.discountPercent ? `Save ${item.discountPercent}%` : null),
          badgeColor: item.badgeColor || 'bg-[#E8F5E9] text-[#388E3C]',
          image: item.imageUrl || item.image || '',
          alt: item.alt || item.name || 'Complementary product',
        }));
        setLiveProducts(mapped);
      })
      .catch(() => {});

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [propProducts, productId]);

  const displayList = Array.isArray(propProducts) && propProducts.length > 0 ? propProducts : liveProducts;

  if (!displayList || displayList.length === 0) {
    return null;
  }

  const handleQuickAdd = (product) => {
    setAddedItems((prev) => ({ ...prev, [product.id]: true }));
    if (onQuickAdd) onQuickAdd(product);
    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [product.id]: false }));
    }, 2000);
  };

  return (
    <section className="w-full py-space-2xl bg-surface-container-low">
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        <div className="flex items-end justify-between mb-space-lg">
          <div className="space-y-space-2xs">
            <span className="font-label-bold text-label-bold text-secondary uppercase tracking-widest">
              CURATED MATCHES
            </span>
            <h2 className="font-headline-2 text-headline-2 text-on-surface font-bold">
              Frequently Complemented With
            </h2>
          </div>
          <a
            href="/home#curated"
            className="font-label-bold text-label-bold text-primary hover:underline hidden sm:inline"
          >
            Explore Full Studio Collection →
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {displayList.map((item) => {
            const isAdded = addedItems[item.id];
            return (
              <ProductCard
                key={item.id}
                id={item.id}
                name={item.name}
                title={item.name}
                brand={item.guild}
                price={item.price}
                originalPrice={item.originalPrice}
                badge={item.badge}
                badgeColor={item.badgeColor}
                image={item.image}
                img={item.image}
                alt={item.alt}
                actionLabel={isAdded ? "Added to Bag" : "Add to Bag"}
                onAddToCart={() => handleQuickAdd(item)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
