import React from 'react';
import MasterDeleteButton from '../Universal/MasterDeleteButton';
import {
  PanelHead,
  Ico,
  SmartImage,
  formatPrice,
  Stars,
} from './AccountShared';
import { imgUrl } from '../../../services/auth/api';
import AddToCartButton from '../Wishlist/AddToCartButton';

/**
 * AccountWishlist (Amihive Backend - Wishlist API Guide v2)
 *
 * Takes items from Endpoint 1 (GET /wishlist).
 * All dummy data (ACCOUNT_PRODUCTS) has been removed.
 *
 * Props:
 * - items: Array of Wishlist items from Endpoint 1
 * - loading: Boolean indicating initial data load
 * - onRemove: Function(productId) calling Endpoint 5
 * - onAddCart: Function(product) calling Endpoint 6
 * - onNavigate: Navigation callback
 */
export default function AccountWishlist({
  items = [],
  loading = false,
  onRemove,
  onAddCart,
  onNavigate,
}) {
  const handleProductClick = (productId) => {
    if (onNavigate) {
      onNavigate(`/product/${productId}`);
    } else {
      window.location.href = `/product/${productId}`;
    }
  };

  const handleBrowseCategories = () => {
    if (onNavigate) {
      onNavigate(`/products`);
    } else {
      window.location.href = `/products`;
    }
  };

  if (loading) {
    return (
      <>
        <PanelHead
          title="My wishlist"
          text="Keep track of timepieces and accessories you love."
        />
        <div className="ac-wishgrid animate-pulse pt-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="ac-wish p-4 rounded-2xl bg-white border border-gray-200 flex flex-col gap-3 shadow-xs">
              <div className="w-full aspect-square rounded-xl bg-gray-100" />
              <div className="h-4 w-3/4 rounded bg-gray-200 mt-1" />
              <div className="h-3 w-1/2 rounded bg-gray-100" />
              <div className="h-4 w-1/3 rounded bg-gray-200" />
              <div className="flex gap-2 pt-2 mt-auto border-t border-gray-100">
                <div className="h-10 flex-1 rounded-xl bg-gray-200" />
                <div className="h-10 w-10 rounded-xl bg-gray-100 shrink-0" />
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }

  // Map incoming items strictly according to API Guide Note 2 & Field Mapping table
  const mappedList = items.map((raw) => {
    const productId = raw.productId || raw.id;
    return {
      id: productId,
      productId,
      wishlistId: raw.wishlistId,
      name: raw.name || 'Luxury Timepiece',
      subtitle: raw.variant || raw.brand || '',
      image: imgUrl(raw.imageUrl),
      price: typeof raw.price === 'number' ? raw.price : Number(raw.price) || 0,
      mrp: raw.mrp !== undefined && raw.mrp !== null ? Number(raw.mrp) : null,
      rating: typeof raw.rating === 'number' ? raw.rating : 0,
      reviewCount: Number(raw.reviewCount) || 0,
      inStock: raw.inStock !== false,
      lowStock: Boolean(raw.lowStock),
      availableStock: raw.availableStock,
      purchasable: raw.purchasable !== false,
      discountPercent: raw.discountPercent,
    };
  });

  return (
    <>
      <PanelHead
        title="My wishlist"
        text={`${mappedList.length} saved item${mappedList.length === 1 ? '' : 's'}`}
      />

      {mappedList.length === 0 ? (
        <div className="ac-empty">
          <Ico name="heart" size={30} />
          <h3>Your wishlist is empty</h3>
          <p>Save pieces you like and find them here later.</p>
          <button
            type="button"
            className="sx-btn sx-btn--signal"
            onClick={handleBrowseCategories}
          >
            Browse all categories
          </button>
        </div>
      ) : (
        <div className="ac-wishgrid">
          {mappedList.map((p) => {
            const hasMrp = p.mrp !== null && p.mrp > p.price;
            const savings = hasMrp ? p.mrp - p.price : 0;

            return (
              <article className="ac-wish" key={p.wishlistId || p.productId || p.id}>
                <button
                  type="button"
                  className="ac-wish__media"
                  onClick={() => handleProductClick(p.id)}
                  title={`Inspect ${p.name}`}
                >
                  <SmartImage className="ac-wish__img" src={p.image} alt={p.name} />
                </button>

                <div className="ac-wish__body">
                  <strong
                    onClick={() => handleProductClick(p.id)}
                    className="cursor-pointer"
                    title={p.name}
                  >
                    {p.name}
                  </strong>

                  {p.subtitle ? <span>{p.subtitle}</span> : null}

                  {/* Rating display (Note 5) */}
                  <div className="ac-wish__rate">
                    {p.reviewCount > 0 ? (
                      <>
                        <Stars value={p.rating} />
                        <span className="font-bold text-[#123B3A]">
                          {Number(p.rating).toFixed(1)}
                        </span>
                        <span>({p.reviewCount})</span>
                      </>
                    ) : (
                      <span className="text-xs text-[#707776]">
                        No reviews yet
                      </span>
                    )}
                  </div>

                  {/* Price display & strike (Note 4) */}
                  <div className="ac-wish__price">
                    <strong>₹{formatPrice(p.price)}</strong>
                    {hasMrp && (
                      <>
                        <s>₹{formatPrice(p.mrp)}</s>
                        <span className="text-[11px] font-bold text-[#2e7d32] bg-[#e8f5e9] px-1.5 py-px rounded">
                          {p.discountPercent ? `Save ${p.discountPercent}%` : `Save ₹${formatPrice(savings)}`}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Stock hint (Note 3) */}
                  <div className="ac-wish__stock-hint min-h-[18px] my-0.5">
                    {!p.purchasable ? (
                      <span className="text-[11.5px] font-semibold text-[#c0392b]">
                        No longer available
                      </span>
                    ) : !p.inStock ? (
                      <span className="text-[11.5px] font-semibold text-[#c0392b]">
                        Out of stock
                      </span>
                    ) : p.lowStock ? (
                      <span className="text-[11.5px] font-semibold text-[#d35400]">
                        {p.availableStock ? `Only ${p.availableStock} left` : 'Few pieces left'}
                      </span>
                    ) : null}
                  </div>

                  {/* Action buttons (Notes 3 & 6) */}
                  <div className="ac-wish__actions">
                    {p.purchasable !== false && (
                      <AddToCartButton
                        onAdd={() => {
                          if (onAddCart) return onAddCart(p);
                          return Promise.resolve();
                        }}
                        disabled={p.inStock === false || p.purchasable === false}
                        className="!h-10 !flex-1"
                        labels={{ idle: "Move to cart", loading: "Adding...", done: "Added!" }}
                      />
                    )}

                    <MasterDeleteButton
                      size={40}
                      shape="square"
                      onClick={() => onRemove && onRemove(p.id)}
                      title={`Remove ${p.name}`}
                      ariaLabel={`Remove ${p.name}`}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
