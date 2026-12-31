import React from "react";
import CartItemRow from "./CartItemRow.jsx";

export default function CartItemList({
  items = [],
  onUpdateQty,
  onRemove,
  onMoveToVault,
  onEditConfig,
  onBrowseCollection,
  onClearCart,
}) {
  if (!items || items.length === 0) {
    return (
      <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-xl flex flex-col items-center justify-center text-center gap-space-md border border-outline-variant/15 py-16">
        <div className="w-20 h-20 rounded-full bg-surface-container-low flex items-center justify-center text-secondary border border-outline-variant/10">
          <span className="material-symbols-outlined text-[36px]">shopping_bag</span>
        </div>
        <div className="flex flex-col gap-1.5 max-w-md">
          <h3 className="font-headline-sm text-headline-sm text-primary font-bold">
            Your Shopping Cart is Empty
          </h3>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Explore our curated horology collections and discover authenticated luxury timepieces.
          </p>
        </div>
        <button
          onClick={onBrowseCollection}
          type="button"
          className="mt-space-sm px-space-xl py-3.5 rounded-button-curve rounded-[14px] bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md uppercase tracking-wider font-bold transition-all shadow-md cursor-pointer"
        >
          Explore Catalogue
        </button>
      </div>
    );
  }

  return (
    <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden border border-outline-variant/15">
      {/* Table Header */}
      <div className="bg-primary text-on-primary px-space-md py-space-sm hidden md:grid grid-cols-12 gap-space-sm items-center font-label-sm text-label-sm uppercase tracking-widest font-mono">
        <div className="col-span-6">Timepiece &amp; Calibre</div>
        <div className="col-span-3 text-center">Quantity</div>
        <div className="col-span-3 text-right">Total</div>
      </div>

      {/* Item Rows Container */}
      <div className="flex flex-col">
        {items.map((item, index) => (
          <React.Fragment key={item.cartItemId ?? item.id ?? index}>
            <CartItemRow
              item={item}
              onUpdateQty={onUpdateQty}
              onRemove={onRemove}
              onMoveToVault={onMoveToVault}
              onEditConfig={onEditConfig}
            />
            {index < items.length - 1 && (
              <div className="h-px bg-surface-container"></div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Table Footer Utilities */}
      <div className="p-3 bg-surface-container-low/40 flex items-center justify-between border-t border-outline-variant/10 text-xs">
        <button
          type="button"
          onClick={onBrowseCollection}
          className="text-primary hover:text-secondary font-mono uppercase font-bold flex items-center gap-1 cursor-pointer bg-transparent border-none p-0"
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          <span>Continue Shopping</span>
        </button>
        {onClearCart && items.length > 0 && (
          <button
            type="button"
            onClick={onClearCart}
            className="text-error hover:text-error-container font-mono uppercase font-bold text-xs cursor-pointer bg-transparent border-none p-0 flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[16px]">delete_sweep</span>
            <span>Clear Cart</span>
          </button>
        )}
      </div>
    </div>
  );
}
