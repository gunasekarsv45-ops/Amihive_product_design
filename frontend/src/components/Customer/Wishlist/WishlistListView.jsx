import React from "react";
import { FiShoppingBag } from "react-icons/fi";
import AddToCartButton from "./AddToCartButton";
import MasterDeleteButton from "../Universal/MasterDeleteButton";
import { imgUrl } from "../../../services/auth/api";

export default function WishlistListView({
  items = [],
  onMoveToCart,
  onRemove,
  onInspect,
}) {
  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => {
        const title = item.name || item.title || "Luxury Timepiece";
        const refCode = item.sku || item.ref || (item.productId ? `REF-${item.productId}` : `REF-${item.id || "001"}`);
        const specs = item.variant || item.specs || item.brand || "";
        const displayImage = imgUrl(item.imageUrl || item.image);

        const priceNumber = typeof item.price === "number" ? item.price : Number(item.price) || 0;
        const originalPriceNumber =
          typeof item.originalPrice === "number"
            ? item.originalPrice
            : item.mrp
            ? Number(item.mrp)
            : item.originalPrice
            ? Number(item.originalPrice)
            : null;

        const isPurchasable = item.purchasable !== false;
        const isInStock = item.inStock !== false && (item.availableStock === undefined || item.availableStock > 0);

        return (
          <div
            key={item.productId || item.id}
            className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:shadow-xs transition-shadow"
          >
            <div className="flex items-center gap-3.5 flex-1 min-w-0">
              <img
                src={
                  displayImage ||
                  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' fill='%23f5f6f8'%3E%3Crect width='100' height='100' fill='%23f5f6f8'/%3E%3C/svg%3E"
                }
                alt={title}
                className="w-16 h-16 rounded-lg object-cover bg-surface-container-low shrink-0 cursor-pointer"
                onClick={() => onInspect && onInspect(item)}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src =
                    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' fill='%23f5f6f8'%3E%3Crect width='100' height='100' fill='%23f5f6f8'/%3E%3C/svg%3E";
                }}
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-bold text-secondary uppercase">
                    {refCode}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
                  <span className="font-mono text-[10px] text-outline uppercase">
                    {item.status || (isInStock ? "In Stock" : "Out of Stock")}
                  </span>
                </div>
                <h4
                  onClick={() => onInspect && onInspect(item)}
                  className="font-headline-sm text-sm font-bold text-primary truncate cursor-pointer hover:text-secondary"
                >
                  {title}
                </h4>
                <p className="text-xs text-on-surface-variant truncate">
                  {specs}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-outline-variant/10">
              <div className="text-right">
                <div className="font-mono text-base font-bold text-primary">
                  ₹{priceNumber.toLocaleString("en-IN")}
                </div>
                {originalPriceNumber && (
                  <div className="text-[11px] text-outline line-through font-mono">
                    ₹{originalPriceNumber.toLocaleString("en-IN")}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <AddToCartButton
                  onAdd={() => {
                    if (onMoveToCart) return onMoveToCart(item);
                    return Promise.resolve();
                  }}
                  className="!h-9 !w-36 text-xs"
                  disabled={!isInStock || !isPurchasable}
                  labels={{ idle: "Move to cart", loading: "Adding...", done: "Added!" }}
                />
                <MasterDeleteButton
                  size={36}
                  shape="square"
                  onClick={() => onRemove && onRemove(item.productId || item.id)}
                  title={`Remove ${title}`}
                  ariaLabel={`Remove ${title}`}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
