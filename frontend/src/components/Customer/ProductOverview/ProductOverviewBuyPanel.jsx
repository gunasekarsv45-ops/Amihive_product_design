import React, { useEffect, useState } from "react";
import NotifyMeButton from "../Universal/NotifyMeButton";

const norm = (v) => String(v ?? "").trim().toLowerCase();

export default function ProductOverviewBuyPanel({
  onBuyNow,
  onAddToCart,
  onToggleWishlist,
  isWishlisted = false,
  isNotifySubscribed = false,
  isNotifyLoading = false,
  onToggleNotifyMe,
  product = null,
  storeInfo = null,
  selectedColor,
  onColorChange,
}) {
  const [internalColor, setInternalColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [pincode, setPincode] = useState("");
  const [deliveryFeedback, setDeliveryFeedback] = useState("");
  const [pincodeError, setPincodeError] = useState(false);

  // Reset local selections when the product changes
  useEffect(() => {
    setSelectedSize("");
    setInternalColor("");
    setPincode("");
    setDeliveryFeedback("");
    setPincodeError(false);
  }, [product?.id]);

  const title = product?.name || "";
  const subline = product ? product.variant || product.brand || "" : "";
  const calibreOrSku = product?.sku ? `Ref. ${product.sku}` : "";
  const price = product?.price !== undefined ? product.price : 0;
  const mrp = product?.mrp !== undefined ? product.mrp : null;
  const discountPercent =
    product?.discountPercent !== undefined ? product.discountPercent : null;
  const saveAmount =
    product?.saveAmount !== undefined
      ? product.saveAmount
      : mrp !== null && mrp > price
      ? mrp - price
      : null;
  const rating = product ? product.formattedRating : "0.0";
  const reviewCount = product ? product.reviewCount : 0;
  const inStock = product ? product.inStock : true;
  const lowStock = product ? product.lowStock : false;
  const availableStock = product?.availableStock || 0;

  const deliveryText = storeInfo?.freeShippingThreshold
    ? `Free express delivery on orders over ₹${storeInfo.freeShippingThreshold.toLocaleString("en-IN")}.`
    : "Inclusive of all taxes. Free express delivery.";

  const estimateDelivery = () => {
    const cleanPin = pincode.trim();
    if (cleanPin.length === 6 && !isNaN(cleanPin)) {
      setPincodeError(false);
      setDeliveryFeedback(`Free delivery to PIN ${cleanPin} within 2-3 days.`);
    } else {
      setPincodeError(true);
      setDeliveryFeedback("Please enter a valid 6-digit pincode.");
    }
  };

  const colors = Array.isArray(product?.colors) ? product.colors : [];
  const sizes = Array.isArray(product?.sizes) ? product.sizes : [];
  const variants = Array.isArray(product?.variants) ? product.variants : [];

  const colorValue = selectedColor !== undefined ? selectedColor : internalColor;
  const effectiveColor = colorValue || colors[0] || "";
  const effectiveSize = selectedSize || sizes[0] || "";

  const handleColor = (name) => {
    setInternalColor(name);
    if (onColorChange) onColorChange(name);
  };

  // A size is unavailable only if variants exist for it and none are in stock
  const isSizeAvailable = (sizeName) => {
    if (variants.length === 0) return true;
    const matches = variants.filter(
      (v) =>
        norm(v.size) === norm(sizeName) &&
        (!v.color || !effectiveColor || norm(v.color) === norm(effectiveColor))
    );
    if (matches.length === 0) return true;
    return matches.some((v) => v.inStock !== false);
  };

  const chipClass = (isSelected, disabled = false) =>
    `min-w-[56px] px-4 py-2 rounded-[10px] border-2 font-label-sm text-label-sm font-bold tracking-wider uppercase transition-all ${
      disabled
        ? "border-outline-variant/30 text-outline/60 line-through cursor-not-allowed bg-surface-container-low"
        : isSelected
        ? "border-primary bg-primary/5 text-primary cursor-pointer"
        : "border-outline-variant/40 bg-white text-on-surface-variant hover:border-primary/60 cursor-pointer"
    }`;

  const wishlistButton = (
    <button
      onClick={onToggleWishlist}
      aria-label="Add to Wishlist"
      title="Add to Wishlist"
      type="button"
      className={`p-3.5 rounded-[14px] shadow-sm transition-all cursor-pointer ${
        isWishlisted
          ? "bg-error-container text-error"
          : "bg-surface-container-high hover:bg-surface-container-highest text-primary"
      }`}
    >
      <span
        className="material-symbols-outlined text-[22px]"
        style={isWishlisted ? { fontVariationSettings: "'FILL' 1" } : {}}
      >
        {isWishlisted ? "favorite" : "favorite_border"}
      </span>
    </button>
  );

  return (
    <div className="lg:col-span-5 flex flex-col gap-space-md">
      <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-sm border border-outline-variant/15">
        <div className="flex items-center justify-between">
          {calibreOrSku && (
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-bold">
              {calibreOrSku}
            </span>
          )}
          {discountPercent !== null && discountPercent > 0 && (
            <span className="px-space-xs py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold uppercase ml-auto">
              {discountPercent}% Off
            </span>
          )}
        </div>

        <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight font-bold">
          {title}
        </h1>
        {subline && (
          <p className="font-body-md text-body-md text-on-surface-variant">{subline}</p>
        )}

        {/* Rating */}
        <div className="flex items-center gap-space-sm pt-1">
          {reviewCount === 0 ? (
            <span className="font-label-sm text-label-sm text-on-surface-variant">
              No reviews yet
            </span>
          ) : (
            <>
              <div className="flex items-center text-secondary">
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className="material-symbols-outlined text-[18px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    star
                  </span>
                ))}
              </div>
              <span className="font-label-md text-label-md text-primary font-bold">
                {rating}
              </span>
              <span className="font-body-sm text-body-sm text-outline">·</span>
              <a
                className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors underline underline-offset-4"
                href="#reviews"
              >
                {reviewCount} {reviewCount === 1 ? "rating" : "ratings"}
              </a>
            </>
          )}
        </div>

        {/* Price */}
        <div className="pt-space-sm pb-space-xs flex items-baseline gap-space-sm flex-wrap">
          <span className="font-headline-xl text-headline-xl text-primary font-bold">
            ₹{price.toLocaleString("en-IN")}
          </span>
          {mrp !== null && (
            <span className="font-body-lg text-body-lg text-outline line-through">
              ₹{mrp.toLocaleString("en-IN")}
            </span>
          )}
          {saveAmount !== null && saveAmount > 0 && (
            <span className="font-label-md text-label-md text-secondary font-bold uppercase tracking-wider">
              Save ₹{saveAmount.toLocaleString("en-IN")}
            </span>
          )}
          {lowStock && (
            <span className="font-label-sm text-label-sm text-error font-bold uppercase ml-auto">
              Only {availableStock} left
            </span>
          )}
        </div>
        <span className="font-body-sm text-body-sm text-on-surface-variant">
          {deliveryText}
        </span>

        {/* Colour */}
        {colors.length > 0 && (
          <div className="pt-space-sm flex flex-col gap-space-xs">
            <div className="flex items-center gap-2">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface font-bold">
                Colour:
              </span>
              <span className="font-label-sm text-label-sm text-secondary font-semibold">
                {effectiveColor}
              </span>
            </div>
            {colors.length > 1 && (
              <div className="flex gap-space-xs flex-wrap">
                {colors.map((colorName) => (
                  <button
                    key={colorName}
                    onClick={() => handleColor(colorName)}
                    type="button"
                    className={chipClass(effectiveColor === colorName)}
                  >
                    {colorName}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Size */}
        {sizes.length > 0 && (
          <div className="pt-space-xs flex flex-col gap-space-xs">
            <div className="flex items-center gap-2">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface font-bold">
                Size:
              </span>
              <span className="font-label-sm text-label-sm text-secondary font-semibold">
                {effectiveSize}
              </span>
            </div>
            {sizes.length > 1 && (
              <div className="flex gap-space-xs flex-wrap">
                {sizes.map((sizeName) => {
                  const available = isSizeAvailable(sizeName);
                  return (
                    <button
                      key={sizeName}
                      onClick={() => available && setSelectedSize(sizeName)}
                      disabled={!available}
                      type="button"
                      title={available ? sizeName : "Out of stock"}
                      className={chipClass(effectiveSize === sizeName, !available)}
                    >
                      {sizeName}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="pt-space-sm flex flex-col gap-space-xs">
          {inStock ? (
            <>
              <div className="flex gap-space-xs">
                <button
                  onClick={() =>
                    onBuyNow && onBuyNow({ color: effectiveColor, size: effectiveSize })
                  }
                  type="button"
                  className="flex-1 py-3.5 px-space-md bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg rounded-[14px] tracking-wider uppercase font-bold shadow-md transition-all flex items-center justify-center gap-space-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
                  <span>Buy Now</span>
                </button>
                {wishlistButton}
              </div>

              <button
                onClick={() =>
                  onAddToCart && onAddToCart({ color: effectiveColor, size: effectiveSize })
                }
                type="button"
                className="w-full py-3 px-space-md bg-tertiary hover:bg-tertiary-container text-on-primary font-label-md text-label-md rounded-[14px] tracking-wider uppercase font-semibold transition-all flex items-center justify-center gap-space-xs shadow-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">add_shopping_cart</span>
                <span>Add to Cart</span>
              </button>
            </>
          ) : (
            <>
              <div className="px-3 py-2 rounded-lg bg-error-container/40 border border-error/20 flex items-center gap-2 text-error">
                <span className="material-symbols-outlined text-[18px]">inventory_2</span>
                <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider">
                  Currently Out of Stock
                </span>
              </div>

              <div className="flex gap-space-xs">
                <NotifyMeButton
                  subscribed={isNotifySubscribed}
                  onToggle={onToggleNotifyMe}
                  disabled={isNotifyLoading}
                  className="flex-1 h-12 rounded-[14px] shadow-md"
                />
                {wishlistButton}
              </div>

              <p className="font-body-sm text-body-sm text-on-surface-variant text-center">
                {isNotifySubscribed
                  ? "We'll send you an email & in-app alert when back in stock. Tap again to turn off."
                  : "Get an instant alert as soon as this timepiece is restocked."}
              </p>
            </>
          )}
        </div>

        {/* Pincode */}
        <div className="mt-space-xs p-space-sm rounded-xl bg-surface-container-low flex flex-col gap-space-xs">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-bold">
              Delivery Options
            </span>
            <span className="material-symbols-outlined text-[16px] text-secondary">
              local_shipping
            </span>
          </div>

          <div className="flex gap-space-xs">
            <input
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
              className="w-full px-space-sm py-1.5 rounded-lg bg-surface-container-lowest font-body-sm text-body-sm text-on-surface focus:outline-none shadow-sm placeholder:text-outline border border-outline-variant/20"
              maxLength={6}
              inputMode="numeric"
              placeholder="Enter 6-digit pincode"
              type="text"
            />
            <button
              onClick={estimateDelivery}
              type="button"
              className="px-space-md py-1.5 rounded-lg bg-surface-container-high hover:bg-primary hover:text-on-primary font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold transition-all shrink-0 cursor-pointer"
            >
              Check
            </button>
          </div>

          {deliveryFeedback && (
            <span
              className={`font-body-sm text-body-sm font-semibold flex items-center gap-1 ${
                pincodeError ? "text-error" : "text-primary"
              }`}
            >
              <span className="material-symbols-outlined text-[14px] text-secondary">
                {pincodeError ? "error" : "schedule"}
              </span>
              {deliveryFeedback}
            </span>
          )}
        </div>

        {/* Guarantee badges */}
        <div className="pt-space-xs grid grid-cols-2 gap-space-xs">
          {[
            { icon: "speed", t: "Certified Movement", d: "-2/+4 sec/day high precision" },
            { icon: "security", t: "5-Year Warranty", d: "100% manufacturer warranty" },
            { icon: "home_pin", t: "7-Day Replacement", d: "Easy returns & refund" },
            { icon: "lock", t: "Free & Insured", d: "Safe doorstep delivery" },
          ].map((b) => (
            <div
              key={b.t}
              className="p-2 rounded-lg bg-surface-container-low flex items-start gap-2"
            >
              <span className="material-symbols-outlined text-[18px] text-secondary shrink-0 mt-0.5">
                {b.icon}
              </span>
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm uppercase tracking-wider font-bold text-primary">
                  {b.t}
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  {b.d}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}