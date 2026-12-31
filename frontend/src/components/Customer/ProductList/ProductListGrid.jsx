import React from "react";
import ProductCard from "../Universal/ProductCard";
import { imgUrl } from "../../../services/auth/api";

export default function ProductListGrid({
  products,
  totalItems = 0,
  currentPage = 1,
  totalPages = 1,
  pageSize = 12,
  onPageChange,
  wishlistIds = [],
  onWishlistToggle,
  onClearFilters,
  searchTerm,
  loading,
  onProductClick,
  onAddToCart,
  onQuickView,
  editorial,
  onEditorialAction,
}) {
  const displayList = Array.isArray(products) ? products : [];

  const isCardWishlisted = (id) =>
    Boolean(id) && (wishlistIds.includes(Number(id)) || wishlistIds.includes(String(id)));

  const renderCard = (p) => {
    if (!p || !p.id) return null;
    const productName = p.name || p.title || "Luxury Timepiece";
    const discountText = p.discountPercent
      ? `Save ${p.discountPercent}%`
      : p.discount;
    const badgeText = p.discountPercent
      ? `Save ${p.discountPercent}%`
      : p.badge || (p.isBestseller ? "Bestseller" : undefined);
    const resolvedImages =
      Array.isArray(p.images) && p.images.length > 0
        ? p.images.map(imgUrl)
        : p.imageUrl || p.image || p.img
        ? [imgUrl(p.imageUrl || p.image || p.img)]
        : [];

    return (
      <ProductCard
        key={p.id}
        product={p}
        id={p.id}
        name={productName}
        title={productName}
        brand={p.brand}
        category={p.category}
        inStock={p.inStock}
        stock={p.stock}
        rating={p.rating}
        reviews={p.reviews ?? p.reviewCount}
        price={p.price}
        originalPrice={p.originalPrice || p.mrp}
        mrp={p.mrp}
        discount={discountText}
        badge={badgeText}
        badgeColor={p.badgeColor}
        dealEnds={p.dealEnds}
        images={resolvedImages}
        alt={p.alt || productName}
        isWishlisted={isCardWishlisted(p.id)}
        onWishlistToggle={() => onWishlistToggle && onWishlistToggle(p.id, productName)}
        onClick={() => onProductClick && onProductClick(p)}
        onAddToCart={() => onAddToCart && onAddToCart(p)}
        actionLabel="Add to Cart"
        showQuickView={false}
      />
    );
  };

  // Page number window around the current page
  const windowSize = 5;
  let startPage = Math.max(1, currentPage - Math.floor(windowSize / 2));
  const endPage = Math.min(totalPages, startPage + windowSize - 1);
  startPage = Math.max(1, endPage - windowSize + 1);
  const pageNumbers = [];
  for (let n = startPage; n <= endPage; n += 1) pageNumbers.push(n);

  const fromItem = displayList.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const toItem = (currentPage - 1) * pageSize + displayList.length;

  const showEditorial = editorial && displayList.length > 0;
  const hasStats =
    editorial &&
    ((editorial.statOneLabel && editorial.statOneValue) ||
      (editorial.statTwoLabel && editorial.statTwoValue));

  return (
    <section className="lg:col-span-9 space-y-space-xl">
      {loading && displayList.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-space-md">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-96 bg-white rounded-2xl border border-gray-200 animate-pulse p-4 flex flex-col justify-between shadow-xs"
            >
              <div className="w-full aspect-square bg-gray-100 rounded-xl mb-3" />
              <div className="space-y-2 flex-1">
                <div className="w-1/3 h-3 bg-gray-100 rounded" />
                <div className="w-3/4 h-4 bg-gray-200 rounded" />
                <div className="w-1/2 h-3 bg-gray-100 rounded" />
              </div>
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2 mt-auto">
                <div className="w-20 h-5 bg-gray-200 rounded" />
                <div className="w-28 h-10 bg-gray-200 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : displayList.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-xl p-space-xl text-center shadow-sm py-16 flex flex-col items-center justify-center">
          <span className="material-symbols-outlined text-4xl text-outline mb-2">search_off</span>
          <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface mb-2">No products found</h3>
          <p className="font-body-md text-body-md text-outline max-w-md mb-6">
            {searchTerm
              ? `We couldn't find anything matching "${searchTerm}". Try checking your spelling or search by brand or category.`
              : "We couldn't find any products matching your active filters."}
          </p>
          {onClearFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="px-6 py-2.5 rounded-full bg-primary text-on-primary font-label-md text-label-md font-bold cursor-pointer transition-colors"
            >
              Clear All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-space-md">
          {displayList.slice(0, 6).map(renderCard)}
        </div>
      )}

      {/* Editorial block (from API) */}
      {showEditorial && (
        <section className="w-full bg-primary text-on-primary rounded-xl overflow-hidden p-space-lg lg:p-space-xl relative shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center relative z-10">
            <div className={`${editorial.imageUrl ? "lg:col-span-7" : "lg:col-span-12"} space-y-space-sm`}>
              {editorial.badge && (
                <span className="inline-block px-3 py-1 rounded bg-tertiary text-secondary-fixed font-label-sm text-label-sm uppercase tracking-widest font-bold">
                  {editorial.badge}
                </span>
              )}
              <h2 className="font-headline-lg text-headline-lg font-bold tracking-tight text-surface-container-lowest">
                {editorial.title}
              </h2>
              {editorial.description && (
                <p className="font-body-md text-body-md text-primary-fixed-dim/90 max-w-xl">
                  {editorial.description}
                </p>
              )}
              {hasStats && (
                <div className="grid grid-cols-2 gap-3 pt-space-xs max-w-md">
                  {editorial.statOneLabel && editorial.statOneValue && (
                    <div className="p-3 bg-primary-container rounded-lg">
                      <p className="font-label-sm text-label-sm uppercase text-outline-variant">
                        {editorial.statOneLabel}
                      </p>
                      <p className="font-headline-sm text-headline-sm text-surface-container-lowest font-bold">
                        {editorial.statOneValue}
                      </p>
                    </div>
                  )}
                  {editorial.statTwoLabel && editorial.statTwoValue && (
                    <div className="p-3 bg-primary-container rounded-lg">
                      <p className="font-label-sm text-label-sm uppercase text-outline-variant">
                        {editorial.statTwoLabel}
                      </p>
                      <p className="font-headline-sm text-headline-sm text-surface-container-lowest font-bold">
                        {editorial.statTwoValue}
                      </p>
                    </div>
                  )}
                </div>
              )}
              {editorial.ctaText && editorial.filterValue && (
                <div className="pt-space-sm">
                  <button
                    onClick={() => onEditorialAction && onEditorialAction(editorial)}
                    type="button"
                    className="px-6 py-3 rounded-[14px] bg-secondary text-on-secondary hover:bg-secondary-container hover:text-on-secondary-container font-label-md text-label-md tracking-wider uppercase font-bold transition-colors inline-flex items-center gap-2 cursor-pointer shadow-xs"
                  >
                    <span>{editorial.ctaText}</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
              )}
            </div>

            {editorial.imageUrl && (
              <div className="lg:col-span-5 relative flex justify-center">
                <div className="relative w-64 h-64 lg:w-72 lg:h-72 rounded-full overflow-hidden shadow-2xl ring-4 ring-secondary/30">
                  <img
                    className="w-full h-full object-cover scale-110"
                    src={imgUrl(editorial.imageUrl)}
                    alt={editorial.title}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-transparent to-transparent"></div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {displayList.length > 6 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-space-md">
          {displayList.slice(6).map(renderCard)}
        </div>
      )}

      {displayList.length > 0 && (
        <div className="w-full pt-space-lg flex flex-col sm:flex-row items-center justify-between gap-space-md border-t border-outline-variant/15">
          <p className="font-body-sm text-body-sm text-outline">
            Showing{" "}
            <span className="font-bold text-on-surface">
              {fromItem} – {toItem}
            </span>{" "}
            of <span className="font-bold text-on-surface">{totalItems}</span> products
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onPageChange && onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              type="button"
              className="w-9 h-9 rounded-[10px] bg-surface-container text-on-surface flex items-center justify-center font-label-md text-label-md disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
            {pageNumbers.map((num) => (
              <button
                key={num}
                onClick={() => onPageChange && onPageChange(num)}
                type="button"
                className={`w-9 h-9 rounded-[10px] font-label-md text-label-md cursor-pointer ${
                  currentPage === num
                    ? "bg-primary text-on-primary font-bold"
                    : "bg-surface-container text-on-surface hover:bg-surface-variant"
                }`}
              >
                {num}
              </button>
            ))}
            <button
              onClick={() => onPageChange && onPageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              type="button"
              className="w-9 h-9 rounded-[10px] bg-surface-container text-on-surface flex items-center justify-center font-label-md text-label-md hover:bg-surface-variant cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}