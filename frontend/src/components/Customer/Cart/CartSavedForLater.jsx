import React from "react";
import MasterDeleteButton from "../Universal/MasterDeleteButton";
import { imgUrl } from "../../../services/auth/api";

export default function CartSavedForLater({
  savedItems = [],
  onMoveToCart,
  onRemoveSaved,
  onViewWishlist,
}) {
  if (!savedItems || savedItems.length === 0) return null;

  return (
    <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between border border-outline-variant/15">
      <div className="flex items-center justify-between mb-space-xs">
        <div className="flex items-center gap-space-xs">
          <span className="material-symbols-outlined text-secondary text-[18px]">
            favorite
          </span>
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
            Saved for Later ({savedItems.length})
          </span>
        </div>
        <span className="font-label-sm text-[11px] text-outline font-mono uppercase">
          Wishlist
        </span>
      </div>

      <div className="flex flex-col gap-space-xs my-space-xs">
        {savedItems.map((item) => {
          const itemId = item.id || item.productId;
          const title = item.name || item.title || "Timepiece";
          const ref = item.ref || item.sku || (item.productId ? `REF-${item.productId}` : "REF-001");
          const price = Number(item.unitPrice ?? item.price ?? 0);
          const imgSrc = imgUrl(item.imageUrl || item.image) || "/placeholder-watch.png";

          return (
            <div
              key={itemId}
              className="flex items-center gap-space-sm bg-surface-container-low p-space-sm rounded-lg border border-outline-variant/10"
            >
              <div className="w-12 h-12 bg-surface-container-highest rounded-md shrink-0 overflow-hidden">
                <img
                  className="w-full h-full object-cover"
                  src={imgSrc}
                  alt={title}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/store-logo.svg";
                  }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-label-md text-label-md text-primary font-bold truncate">
                  {title}
                </div>
                <div className="font-mono text-label-sm text-on-surface-variant">
                  {ref} • ₹{price.toLocaleString("en-IN")}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onMoveToCart && onMoveToCart(item)}
                  className="text-secondary hover:text-primary p-1.5 rounded hover:bg-surface-container transition-colors cursor-pointer"
                  title="Move to cart"
                  type="button"
                  aria-label="Move to cart"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    add_shopping_cart
                  </span>
                </button>
                {onRemoveSaved && (
                  <MasterDeleteButton
                    size="xs"
                    onClick={() => onRemoveSaved(itemId)}
                    title="Remove from saved"
                    ariaLabel="Remove from saved"
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-label-sm font-label-sm pt-1">
        <span className="text-outline font-mono text-xs">
          Transfer saved items back to cart at any time
        </span>
        <button
          onClick={onViewWishlist}
          type="button"
          className="text-primary font-bold uppercase hover:underline font-mono cursor-pointer bg-transparent border-none p-0 text-xs"
        >
          View Wishlist
        </button>
      </div>
    </div>
  );
}
