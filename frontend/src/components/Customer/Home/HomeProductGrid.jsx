import React from "react";
import ProductCard from "../Universal/ProductCard";
import { getImageUrl } from "../../../services/auth/apiClient";

export default function HomeProductGrid({
  items = [],
  wishlist = {},
  onWishlistToggle,
  onProductClick,
  onAddToCart,
  formatCountdown,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {items.map((item) => (
        <ProductCard
          key={item.id}
          product={item}
          id={item.id}
          name={item.name}
          brand={item.brand}
          category={item.category}
          inStock={item.inStock}
          stock={item.stock}
          rating={item.rating}
          reviews={item.reviewCount ?? item.reviews}
          price={item.price}
          mrp={item.mrp}
          discount={item.discountPercent ? `Save ${item.discountPercent}%` : item.discount}
          dealEnds={
            formatCountdown && item.dealEndsAt
              ? formatCountdown(item.dealEndsAt)
              : item.dealEnds
          }
          badge={
            item.discountPercent
              ? `Save ${item.discountPercent}%`
              : item.badge || (item.isBestseller ? "Bestseller" : undefined)
          }
          badgeColor={item.badgeColor}
          images={
            Array.isArray(item.images) && item.images.length > 0
              ? item.images.map(getImageUrl)
              : item.imageUrl
              ? [getImageUrl(item.imageUrl)]
              : []
          }
          isWishlisted={Boolean(wishlist[item.id])}
          onWishlistToggle={() => onWishlistToggle && onWishlistToggle(item.id, item.name)}
          onClick={() => onProductClick && onProductClick({ id: item.id })}
          onAddToCart={() => onAddToCart && onAddToCart(item.id, item.name)}
        />
      ))}
    </div>
  );
}
