import React from "react";
import { Link } from "react-router-dom";
import SafeImage from "./SafeImage";
import { useBundle } from "../../../context/BundleContext";
import { imgUrl } from "../../../services/auth/api";

function formatInr(amount) {
  return `₹${Math.round(Number(amount || 0)).toLocaleString("en-IN")}`;
}

function BundleItemCard({ item, isMain = false, isSelected, onToggle }) {
  const selectable = item?.inStock !== false && item?.purchasable !== false;
  const imageSrc = imgUrl(item?.imageUrl || "");

  return (
    <div
      className={`relative flex flex-col w-full sm:w-52 rounded-xl border p-3.5 transition-all ${
        !selectable
          ? "bg-surface-container-low/60 border-outline-variant/20 opacity-55 grayscale"
          : isSelected
          ? "bg-surface-container-lowest border-primary/40 shadow-sm"
          : "bg-surface-container-lowest border-outline-variant/20 opacity-80"
      }`}
    >
      {/* Selection Checkbox + Badge */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <label
          className={`inline-flex items-center gap-2 text-xs font-semibold select-none ${
            selectable ? "cursor-pointer text-primary" : "cursor-not-allowed text-on-surface-variant"
          }`}
        >
          <input
            type="checkbox"
            checked={isSelected}
            disabled={!selectable}
            onChange={() => onToggle(item.productId)}
            aria-label={`Include ${item.name} in bundle`}
            className="w-4 h-4 rounded border-outline-variant accent-primary cursor-pointer disabled:cursor-not-allowed"
          />
          <span>{isMain ? "This Item" : selectable ? "Include" : "Unavailable"}</span>
        </label>

        {!selectable ? (
          <span className="px-2 py-0.5 rounded bg-error-container text-on-error-container text-[10px] font-bold uppercase tracking-wider">
            Out of Stock
          </span>
        ) : item.discountPercent > 0 ? (
          <span className="px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed text-[10px] font-bold uppercase">
            {item.discountPercent}% Off
          </span>
        ) : null}
      </div>

      {/* Product Image */}
      <div className="w-full aspect-square rounded-lg overflow-hidden bg-surface-container mb-3 flex items-center justify-center">
        <SafeImage
          sources={imageSrc ? [imageSrc] : []}
          alt={item.name}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Product Info */}
      <div className="flex flex-col flex-1 justify-between gap-1.5">
        <div>
          {item.brand && (
            <p className="text-[11px] font-bold uppercase tracking-widest text-secondary truncate">
              {item.brand}
            </p>
          )}
          {isMain ? (
            <h3 className="text-sm font-bold text-primary line-clamp-2 leading-snug">
              {item.name}
            </h3>
          ) : (
            <Link
              to={`/product/${item.productId}`}
              className="text-sm font-bold text-primary hover:underline line-clamp-2 leading-snug block"
            >
              {item.name}
            </Link>
          )}
        </div>

        <div className="flex items-baseline gap-2 pt-1">
          <span className="text-base font-bold text-primary">
            {formatInr(item.price)}
          </span>
          {item.mrp != null && Number(item.mrp) > Number(item.price) && (
            <span className="text-xs text-on-surface-variant line-through">
              {formatInr(item.mrp)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductFrequentlyBoughtTogether() {
  const {
    bundleData,
    isVisible,
    isLoading,
    selectedIds,
    selectedSummary,
    isAdding,
    addError,
    addSuccess,
    toggleItem,
    addSelectedToCart,
  } = useBundle();

  if (isLoading) {
    return (
      <section className="w-full py-space-xl bg-surface-container-low/50 border-t border-outline-variant/15">
        <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/15 p-6 animate-pulse">
            <div className="h-4 w-36 bg-surface-container rounded mb-2" />
            <div className="h-7 w-64 bg-surface-container rounded mb-6" />
            <div className="flex flex-wrap gap-4">
              <div className="w-full sm:w-52 h-72 bg-surface-container rounded-xl" />
              <div className="w-full sm:w-52 h-72 bg-surface-container rounded-xl" />
              <div className="flex-1 min-w-[240px] h-72 bg-surface-container rounded-xl" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!isVisible || !bundleData) {
    return null;
  }

  const { mainProduct, items = [], source } = bundleData;
  const { selectedCount, totalPrice, totalMrp, totalSavings } = selectedSummary;

  return (
    <section
      aria-label="Frequently Bought Together"
      className="w-full py-space-xl bg-surface-container-low/50 border-t border-outline-variant/15"
    >
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/15 shadow-sm p-5 sm:p-7">
          {/* Header */}
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest font-bold">
                {source === "ADMIN" ? "CURATED PAIRING" : "RECOMMENDED PAIRING"}
              </span>
              <h2 className="font-headline-sm text-xl sm:text-2xl text-primary font-bold mt-1">
                Frequently Bought Together
              </h2>
            </div>
            <span className="text-xs font-medium text-on-surface-variant">
              Untick any item to customize your bundle
            </span>
          </div>

          {/* Bundle Items + Summary */}
          <div className="flex flex-col xl:flex-row items-stretch xl:items-center gap-6">
            {/* Cards Row */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 flex-1">
              {mainProduct && (
                <BundleItemCard
                  item={mainProduct}
                  isMain
                  isSelected={selectedIds.includes(mainProduct.productId)}
                  onToggle={toggleItem}
                />
              )}

              {items.map((item) => (
                <React.Fragment key={item.productId}>
                  <span
                    className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface-container text-primary font-bold text-lg shrink-0"
                    aria-hidden="true"
                  >
                    +
                  </span>
                  <BundleItemCard
                    item={item}
                    isSelected={selectedIds.includes(item.productId)}
                    onToggle={toggleItem}
                  />
                </React.Fragment>
              ))}
            </div>

            {/* Action & Totals Box */}
            <div className="w-full xl:w-80 shrink-0 rounded-xl bg-surface-container-low border border-outline-variant/20 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">
                  Bundle Summary ({selectedCount}{" "}
                  {selectedCount === 1 ? "item" : "items"})
                </p>

                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="text-2xl font-bold text-primary">
                    {formatInr(totalPrice)}
                  </span>
                  {totalMrp > totalPrice && (
                    <span className="text-sm text-on-surface-variant line-through">
                      {formatInr(totalMrp)}
                    </span>
                  )}
                </div>

                {totalSavings > 0 && (
                  <p className="inline-flex items-center gap-1 text-xs font-bold text-[#2E7D32] bg-[#E8F5E9] px-2.5 py-1 rounded-md">
                    <span className="material-symbols-outlined text-[15px]">
                      sell
                    </span>
                    You save {formatInr(totalSavings)}
                  </p>
                )}
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={isAdding || selectedCount === 0}
                  onClick={addSelectedToCart}
                  className="w-full py-3.5 px-5 rounded-xl bg-primary text-on-primary font-label-bold text-sm tracking-wide hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {isAdding ? "hourglass_top" : "shopping_bag"}
                  </span>
                  <span>
                    {isAdding
                      ? "Adding Bundle..."
                      : selectedCount === 0
                      ? "Select Items to Add"
                      : `Add ${selectedCount} ${
                          selectedCount === 1 ? "Item" : "Items"
                        } to Cart`}
                  </span>
                </button>

                {addError && (
                  <p
                    role="alert"
                    className="text-xs font-semibold text-error bg-error-container/60 px-3 py-2 rounded-lg"
                  >
                    {addError}
                  </p>
                )}

                {addSuccess && !addError && (
                  <p
                    role="status"
                    className="text-xs font-semibold text-[#2E7D32] bg-[#E8F5E9] px-3 py-2 rounded-lg"
                  >
                    {addSuccess}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
