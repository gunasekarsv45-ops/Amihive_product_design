import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProductCard from '../Universal/ProductCard';
import AccountOverviewToast from './AccountOverviewToast';
import { imgUrl } from '../../../services/auth/api';
import cartService from '../../../services/Customer/cartService';
import wishlistService from '../../../services/Customer/wishlistService';

export default function AccountOverviewRecommended({
  products = [],
  onProductClick,
  onAddToCart,
  onWishlistToggle,
  wishlistIds = [],
}) {
  const navigate = useNavigate();
  const [toastMessage, setToastMessage] = useState(null);
  const [wishlistMap, setWishlistMap] = useState({});

  const displayProducts = Array.isArray(products) ? products : [];

  if (displayProducts.length === 0) {
    return (
      <section className="ac-card">
        <header className="ac-card__head mb-4">
          <h3 className="font-headline-md">Recommended for you</h3>
        </header>
        <div className="p-8 text-center text-on-surface-variant flex flex-col items-center justify-center gap-2">
          <p className="font-body-md text-sm">No recommended products available right now.</p>
        </div>
      </section>
    );
  }

  const handleProductClick = (productId) => {
    if (onProductClick) {
      onProductClick(productId);
    } else if (productId) {
      navigate(`/product/${productId}`);
    }
  };

  const handleAddToCart = (item) => {
    if (onAddToCart) {
      onAddToCart(item);
      return;
    }
    const targetId = item?.id || item?.productId;
    if (targetId) {
      cartService.addToCart(targetId, 1)
        .then(() => {
          setToastMessage(`Added "${item.name || item.title || 'Product'}" to shopping bag`);
          setTimeout(() => setToastMessage(null), 3500);
        })
        .catch((err) => {
          console.warn('Could not add to cart:', err);
        })
        .finally(() => {
          // Completed add to cart
        });
    }
  };

  const handleWishlistToggle = (productId, nextState, item) => {
    if (onWishlistToggle) {
      onWishlistToggle(productId, nextState, item);
      return;
    }
    setWishlistMap((prev) => ({ ...prev, [productId]: nextState }));
    const promise = nextState
      ? wishlistService.addToWishlist(productId)
      : wishlistService.removeFromWishlist(productId);

    promise
      .then(() => {
        setToastMessage(nextState ? `Saved to Wishlist` : `Removed from Wishlist`);
        setTimeout(() => setToastMessage(null), 3000);
      })
      .catch((err) => {
        console.warn('Could not toggle wishlist:', err);
      })
      .finally(() => {
        // Completed toggle wishlist
      });
  };

  const isItemWishlisted = (productId) => {
    if (wishlistMap[productId] !== undefined) {
      return wishlistMap[productId];
    }
    if (Array.isArray(wishlistIds) && wishlistIds.length > 0) {
      return (
        wishlistIds.includes(Number(productId)) ||
        wishlistIds.includes(String(productId))
      );
    }
    return undefined;
  };

  return (
    <section className="ac-card">
      <header className="ac-card__head mb-4">
        <h3 className="font-headline-md">Recommended for you</h3>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
        {displayProducts.map((p) => {
          const productId = p.productId ?? p.id;
          const productName = p.name || p.title || 'Luxury Product';
          const brandName = p.brand || p.brandName || p.category || '';
          const subtitleText = p.subtitle || p.spec || '';
          const rawImage = p.imageUrl || p.image || p.img;
          const imageSrc = rawImage ? imgUrl(rawImage) : '';
          const imagesList =
            Array.isArray(p.images) && p.images.length > 0
              ? p.images.map((img) => (typeof img === 'string' ? imgUrl(img) : img))
              : imageSrc
              ? [imageSrc]
              : [];

          const price = typeof p.price === 'number' ? p.price : Number(p.price) || 0;
          const originalPrice = p.originalPrice ?? p.mrp;
          const discountBadge =
            p.discount || (p.discountPercent ? `Save ${p.discountPercent}%` : undefined);
          const badgeLabel =
            p.badge || discountBadge || (p.isBestseller ? 'Bestseller' : undefined);

          return (
            <ProductCard
              key={productId}
              id={productId}
              product={p}
              name={productName}
              title={productName}
              brand={brandName}
              subtitle={subtitleText}
              price={price}
              originalPrice={originalPrice}
              mrp={p.mrp}
              discount={discountBadge}
              badge={badgeLabel}
              badgeColor={p.badgeColor}
              rating={p.rating}
              reviews={p.reviews || p.reviewCount}
              image={imageSrc}
              images={imagesList}
              alt={p.alt || productName}
              compact={true}
              className="h-full"
              isWishlisted={isItemWishlisted(productId)}
              onWishlistToggle={(id, nextState) =>
                handleWishlistToggle(id, nextState, p)
              }
              onClick={() => handleProductClick(productId)}
              onAddToCart={() => handleAddToCart(p)}
            />
          );
        })}
      </div>

      <AccountOverviewToast message={toastMessage} />
    </section>
  );
}
