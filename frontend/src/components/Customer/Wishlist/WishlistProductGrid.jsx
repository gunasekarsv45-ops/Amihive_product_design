import React from "react";
import WishlistCard from "./WishlistCard";

export default function WishlistProductGrid({
  items = [],
  onMoveToCart,
  onRemove,
  onInspect,
  onToggleAlert,
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
      {items.map((item) => (
        <WishlistCard
          key={item.id}
          item={item}
          onMoveToCart={onMoveToCart}
          onRemove={onRemove}
          onInspect={onInspect}
          onToggleAlert={onToggleAlert}
        />
      ))}
    </div>
  );
}
