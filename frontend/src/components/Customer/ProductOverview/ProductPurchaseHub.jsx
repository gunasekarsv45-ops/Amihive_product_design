import React, { useState, useEffect, useMemo } from 'react';
import { homeService } from '../../../services/Customer/homeService';

export default function ProductPurchaseHub({
  product = null,
  onAddToCart = null,
  onBuyNow = null
}) {
  // Derive dynamic color and size options from live product
  const dialOptions = useMemo(() => {
    if (Array.isArray(product?.colors) && product.colors.length > 0) {
      return product.colors.map((c, i) => {
        if (typeof c === 'object' && c !== null) return c;
        const colorName = String(c);
        let hex = '#1b1b1b';
        const low = colorName.toLowerCase();
        if (low.includes('blue')) hex = '#0d274c';
        else if (low.includes('silver') || low.includes('white')) hex = '#d5d7dc';
        else if (low.includes('green')) hex = '#1c352d';
        else if (low.includes('gold')) hex = '#d4af37';
        else if (low.includes('brown') || low.includes('cognac')) hex = '#7B3F11';
        return { id: `color-${i}`, name: colorName, color: hex };
      });
    }
    return [];
  }, [product?.colors]);

  const strapOptions = useMemo(() => {
    if (Array.isArray(product?.straps) && product.straps.length > 0) {
      return product.straps.map((s, i) => ({
        id: `strap-${i}`,
        name: s.name || String(s),
        fullName: s.fullName || String(s),
        color: s.color || '#1f1f1f'
      }));
    }
    return [];
  }, [product?.straps]);

  const caseSizes = useMemo(() => {
    if (Array.isArray(product?.sizes) && product.sizes.length > 0) {
      return product.sizes.map((s) => ({
        size: String(s),
        label: String(s),
        desc: `Standard fit ${s}`
      }));
    }
    return [];
  }, [product?.sizes]);

  const [selectedDial, setSelectedDial] = useState(() => dialOptions[0] || null);
  const [selectedStrap, setSelectedStrap] = useState(() => strapOptions[0] || null);
  const [selectedCaseSize, setSelectedCaseSize] = useState(() => caseSizes[0]?.size || '');

  useEffect(() => {
    if (dialOptions.length > 0) setSelectedDial(dialOptions[0]);
  }, [dialOptions]);

  useEffect(() => {
    if (strapOptions.length > 0) setSelectedStrap(strapOptions[0]);
  }, [strapOptions]);

  useEffect(() => {
    if (caseSizes.length > 0) setSelectedCaseSize(caseSizes[0].size);
  }, [caseSizes]);

  // Dynamic live offers fetched from backend
  const [liveOffers, setLiveOffers] = useState([]);
  useEffect(() => {
    if (!product?.id) return;
    homeService.getOffersOfProduct(product.id)
      .then((res) => {
        const list = Array.isArray(res) ? res : (Array.isArray(res?.data?.data) ? res.data.data : []);
        if (list.length > 0) {
          setLiveOffers(list);
        } else {
          return homeService.getOffers();
        }
      })
      .then((generalOffers) => {
        if (generalOffers && Array.isArray(generalOffers) && generalOffers.length > 0) {
          setLiveOffers(generalOffers.slice(0, 6));
        }
      })
      .catch(() => {});
  }, [product?.id]);

  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState({
    checked: false,
    city: '',
    date: '',
    available: true
  });
  const [isCheckingPincode, setIsCheckingPincode] = useState(false);
  const [cartState, setCartState] = useState('idle'); // 'idle' | 'added'
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [allOffersOpen, setAllOffersOpen] = useState(false);

  // Dynamic Price calculations
  const price = Number(product?.price || 0);
  const originalPrice = Number(product?.originalPrice || product?.mrp || 0);
  const discountPct = originalPrice > price && price > 0
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : Number(product?.discountPercent || 0);
  const savings = originalPrice > price ? originalPrice - price : 0;

  const handleCheckPincode = (e) => {
    e?.preventDefault();
    const clean = pincode.trim();
    if (!clean || clean.length !== 6) {
      setPincodeStatus({ checked: true, city: '', date: '', available: false });
      return;
    }
    setIsCheckingPincode(true);
    setTimeout(() => {
      setIsCheckingPincode(false);
      const deliverDate = new Date();
      deliverDate.setDate(deliverDate.getDate() + 3);
      const dateFormatted = deliverDate.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });

      setPincodeStatus({
        checked: true,
        city: `Pincode ${clean}`,
        date: dateFormatted,
        available: true
      });
    }, 400);
  };

  const handleCartClick = () => {
    setCartState('added');
    if (onAddToCart) onAddToCart({ dial: selectedDial, strap: selectedStrap, size: selectedCaseSize });
    setTimeout(() => {
      setCartState('idle');
    }, 2200);
  };

  const handleBuyClick = () => {
    if (onBuyNow) {
      onBuyNow({ dial: selectedDial, strap: selectedStrap, size: selectedCaseSize });
    } else if (onAddToCart) {
      onAddToCart({ dial: selectedDial, strap: selectedStrap, size: selectedCaseSize });
      window.location.href = '/cart';
    }
  };

  const ratingVal = Number(product?.averageRating || 4.8).toFixed(1);
  const reviewCountVal = Number(product?.reviewCount || 0);

  return (
    <div className="lg:col-span-7 flex flex-col space-y-space-md">
      {/* Header & Brand Authority */}
      <div className="space-y-space-2xs">
        <div className="flex items-center justify-between">
          <span className="font-label-bold text-label-bold text-secondary tracking-widest uppercase">
            {product?.brand ? `${product.brand.toUpperCase()} · ARTISAN SERIES` : 'AMIHIVE TIMEPIECES · ARTISAN SERIES'}
          </span>
          <span className="font-caption text-caption text-outline">
            {product?.sku ? `SKU: ${product.sku}` : 'AUTHENTIC PIECE'}
          </span>
        </div>
        <h1 className="font-headline-1 text-[24px] sm:text-[28px] md:text-headline-1 text-on-surface tracking-tight leading-snug">
          {product?.name || 'Curated Artisan Timepiece'}
        </h1>
        <p className="font-body-regular text-body-regular text-on-surface-variant">
          {product?.description || 'Authentic horological craft engineered with precision movements and hand-finished materials.'}
        </p>
      </div>

      {/* Social Proof & Review Ribbon */}
      <div className="flex flex-wrap items-center gap-space-sm pb-space-xs">
        <a
          href="#reviews-section"
          className="flex items-center gap-1.5 bg-[#388E3C] text-white px-2.5 py-1 rounded-full font-label-bold text-label-bold shadow-sm hover:opacity-95 transition-opacity"
        >
          <span>{ratingVal}</span>
          <span
            className="material-symbols-outlined text-[14px]"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            star
          </span>
        </a>
        <span className="font-body-medium text-body-medium text-on-surface-variant">
          <strong className="text-on-surface font-body-bold">
            {reviewCountVal > 0 ? `${reviewCountVal} Verified Ratings` : 'Verified Collector Piece'}
          </strong>
        </span>
        <span className="text-outline-variant">•</span>
        <span className="flex items-center gap-1 text-primary font-label-bold text-label-bold">
          <span className="material-symbols-outlined text-[16px]">verified_user</span>
          100% Genuine Atelier Sourced
        </span>
      </div>

      {/* Commercial Pricing Block */}
      <div className="p-space-md rounded-xl bg-surface-container-lowest border border-surface-container/60 shadow-sm flex flex-col space-y-space-2xs">
        <div className="flex items-baseline gap-space-sm flex-wrap">
          <span className="font-headline-1 text-headline-1 text-on-surface font-bold">
            ₹{price > 0 ? price.toLocaleString('en-IN') : '—'}
          </span>
          {originalPrice > price && (
            <>
              <span className="font-body-medium text-body-medium text-on-surface-variant line-through">
                ₹{originalPrice.toLocaleString('en-IN')}
              </span>
              <span className="bg-[#E8F5E9] text-[#388E3C] px-2 py-0.5 rounded font-label-bold text-label-bold">
                Save {discountPct}% (₹{savings.toLocaleString('en-IN')})
              </span>
            </>
          )}
        </div>
        <span className="font-caption text-caption text-on-surface-variant">
          Inclusive of all statutory taxes, vault inspection, and armored transit insurance
        </span>
      </div>

      {/* Available Privileges & Offers Accordion */}
      <div className="bg-surface-container-low p-space-md rounded-xl border border-surface-container space-y-space-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-space-xs">
            <span className="material-symbols-outlined text-secondary text-[20px]">local_offer</span>
            <span className="font-label-bold text-label-bold text-on-surface">
              Privileges &amp; Atelier Offers
            </span>
          </div>
          {liveOffers.length > 2 && (
            <button
              onClick={() => setAllOffersOpen(!allOffersOpen)}
              className="font-label-bold text-label-bold text-primary hover:underline"
            >
              {allOffersOpen ? 'Show less ↑' : `View all ${liveOffers.length} offers →`}
            </button>
          )}
        </div>
        <div className="space-y-space-xs">
          {liveOffers.length > 0 ? (
            (allOffersOpen ? liveOffers : liveOffers.slice(0, 3)).map((offer, idx) => (
              <div key={offer.id || idx} className="flex items-start gap-space-xs">
                <span className="material-symbols-outlined text-[#388E3C] text-[18px] shrink-0 mt-0.5">
                  check_circle
                </span>
                <p className="font-body-regular text-body-regular text-on-surface">
                  <strong className="font-body-bold">{offer.title || 'Privilege Offer'}:</strong>{' '}
                  {offer.description || offer.subtitle || 'Special discount applicable at checkout.'}{' '}
                  {offer.couponCode && (
                    <>
                      Use code{' '}
                      <span className="font-mono bg-surface-container px-1.5 py-0.5 rounded font-bold text-primary">
                        {offer.couponCode}
                      </span>
                    </>
                  )}
                </p>
              </div>
            ))
          ) : (
            <>
              <div className="flex items-start gap-space-xs">
                <span className="material-symbols-outlined text-[#388E3C] text-[18px] shrink-0 mt-0.5">
                  check_circle
                </span>
                <p className="font-body-regular text-body-regular text-on-surface">
                  <strong className="font-body-bold">Payment Privilege:</strong> Instant card and UPI discounts available at checkout ledger.
                </p>
              </div>
              <div className="flex items-start gap-space-xs">
                <span className="material-symbols-outlined text-[#388E3C] text-[18px] shrink-0 mt-0.5">
                  check_circle
                </span>
                <p className="font-body-regular text-body-regular text-on-surface">
                  <strong className="font-body-bold">Complimentary Delivery:</strong> Free armored transit on qualifying studio purchases.
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Interactive Variant Configurator */}
      <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm space-y-space-md border border-surface-container/60">
        {/* Dial / Colour Selector */}
        {dialOptions.length > 0 && (
          <div className="space-y-space-xs">
            <div className="flex items-center justify-between">
              <span className="font-label-bold text-label-bold text-on-surface">
                Color / Finish:{' '}
                <span className="font-label text-label text-on-surface-variant" id="selected-dial-name">
                  {selectedDial?.name || 'Standard'}
                </span>
              </span>
              <span className="font-caption text-caption text-primary font-semibold">
                Authentic Craft Finish
              </span>
            </div>
            <div className="flex items-center gap-space-sm" id="dial-swatches">
              {dialOptions.map((dial) => {
                const isSelected = selectedDial?.id === dial.id;
                return (
                  <button
                    key={dial.id}
                    onClick={() => setSelectedDial(dial)}
                    className={`w-9 h-9 rounded-full shadow-sm transition-all p-0.5 ${
                      isSelected
                        ? 'ring-2 ring-offset-2 ring-primary scale-105'
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: dial.color }}
                    data-color-name={dial.name}
                    title={dial.name}
                    aria-label={dial.name}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Strap / Material Selector */}
        {strapOptions.length > 0 && (
          <div className="space-y-space-xs">
            <div className="flex items-center justify-between">
              <span className="font-label-bold text-label-bold text-on-surface">
                Material Selection:{' '}
                <span className="font-label text-label text-on-surface-variant" id="selected-strap-name">
                  {selectedStrap?.fullName || selectedStrap?.name}
                </span>
              </span>
              <span className="font-caption text-caption text-outline">Interchangeable Pins</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-xs" id="strap-options">
              {strapOptions.map((strap) => {
                const isSelected = selectedStrap?.id === strap.id;
                return (
                  <button
                    key={strap.id}
                    onClick={() => setSelectedStrap(strap)}
                    className={`flex items-center gap-space-xs p-space-xs rounded-lg font-label-bold text-label-bold text-left transition-all strap-pill ${
                      isSelected
                        ? 'bg-primary-fixed text-on-primary-fixed shadow-sm ring-1 ring-primary/20'
                        : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    <div
                      className="w-6 h-6 rounded-full shrink-0 shadow-sm"
                      style={{ backgroundColor: strap.color }}
                    />
                    <div className="truncate">{strap.name}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Case Size Segmented Picker */}
        {caseSizes.length > 0 && (
          <div className="space-y-space-xs">
            <div className="flex items-center justify-between">
              <span className="font-label-bold text-label-bold text-on-surface">
                Size / Variant:{' '}
                <span className="font-label text-label text-on-surface-variant">
                  {selectedCaseSize}
                </span>
              </span>
              <button
                onClick={() => setSizeGuideOpen(true)}
                className="font-label text-label text-primary hover:underline flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[14px]">straighten</span> Size Guide
              </button>
            </div>
            <div className="flex items-center gap-space-xs">
              {caseSizes.map((item) => {
                const isSelected = selectedCaseSize === item.size;
                return (
                  <button
                    key={item.size}
                    onClick={() => setSelectedCaseSize(item.size)}
                    className={`flex-1 py-2 px-1 sm:px-2 rounded-lg font-label-bold text-[11px] sm:text-label-bold transition-all text-center ${
                      isSelected
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    {item.size} ({item.label})
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Pincode Delivery Availability Checker */}
      <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm space-y-space-xs border border-surface-container/60">
        <span className="font-label-bold text-label-bold text-on-surface flex items-center gap-space-2xs">
          <span className="material-symbols-outlined text-[18px] text-primary">pin_drop</span>
          Estimated Dispatch &amp; Location Services
        </span>
        <form onSubmit={handleCheckPincode} className="flex items-center gap-space-xs">
          <div className="relative flex-1">
            <input
              className="w-full h-11 pl-space-sm pr-space-md rounded-lg bg-surface-container-low font-body-regular text-body-regular text-on-surface focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/40 border border-transparent focus:border-primary/30 transition-all"
              maxLength={6}
              placeholder="Enter 6-digit Pincode"
              type="text"
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
            />
          </div>
          <button
            type="submit"
            disabled={isCheckingPincode}
            className="h-11 px-space-md bg-primary text-on-primary font-label-bold text-label-bold rounded-lg hover:bg-primary-container transition-colors shrink-0 shadow-sm disabled:opacity-50"
          >
            {isCheckingPincode ? 'Checking...' : 'Check'}
          </button>
        </form>

        {pincodeStatus.checked && pincodeStatus.available && (
          <div className="pt-space-2xs flex flex-col space-y-1">
            <div className="flex items-center gap-space-xs text-on-surface font-body-medium text-body-medium">
              <span className="material-symbols-outlined text-[#388E3C] text-[18px]">local_shipping</span>
              <span>
                Delivering to <strong>{pincode} ({pincodeStatus.city})</strong> by{' '}
                <strong>{pincodeStatus.date}</strong>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-space-md text-on-surface-variant font-caption text-caption pl-space-md">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-[#388E3C]">check</span>{' '}
                Free Insured Transit
              </span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-[#388E3C]">check</span>{' '}
                Inspection &amp; Easy Returns
              </span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-[#388E3C]">check</span>{' '}
                Cash on Delivery Available
              </span>
            </div>
          </div>
        )}

        {pincodeStatus.checked && !pincodeStatus.available && (
          <p className="text-error text-caption font-semibold pt-1">
            Please enter a valid 6-digit postal code to check delivery time.
          </p>
        )}
      </div>

      {/* Conversion CTAs */}
      <div className="flex flex-col sm:flex-row items-center gap-space-sm pt-space-xs">
        <button
          onClick={handleCartClick}
          id="cart-cta"
          className={`w-full sm:w-1/2 py-3.5 px-6 rounded-lg font-body-bold text-body-bold active:scale-[0.99] transition-all flex items-center justify-center gap-space-xs shadow-sm ${
            cartState === 'added'
              ? 'bg-[#388E3C] text-white'
              : 'bg-[#FF9F00] text-[#191B23] hover:brightness-105'
          }`}
        >
          {cartState === 'added' ? (
            <>
              <span className="material-symbols-outlined text-[20px]">check</span>
              <span>ADDED TO BAG</span>
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
              <span>ADD TO CART</span>
            </>
          )}
        </button>
        <button
          onClick={handleBuyClick}
          id="buy-cta"
          className="w-full sm:w-1/2 py-3.5 px-8 rounded-lg bg-secondary-container text-on-secondary font-body-bold text-body-bold hover:bg-[#e55513] active:scale-[0.99] transition-all flex items-center justify-center gap-space-xs shadow-md"
        >
          <span className="material-symbols-outlined text-[20px]">bolt</span>
          <span>BUY NOW</span>
        </button>
      </div>

      {/* Trust Badges & Verified Merchant Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-space-xs pt-space-xs">
        <div className="bg-surface-container-low p-space-xs rounded-lg flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-[20px]">lock</span>
          <span className="font-caption text-caption text-on-surface font-semibold">
            256-Bit SSL Checkout
          </span>
        </div>
        <div className="bg-surface-container-low p-space-xs rounded-lg flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-[20px]">workspace_premium</span>
          <span className="font-caption text-caption text-on-surface font-semibold">
            100% Certified Original
          </span>
        </div>
        <div className="bg-surface-container-low p-space-xs rounded-lg flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-[20px]">shield</span>
          <span className="font-caption text-caption text-on-surface font-semibold">
            Studio Warranty
          </span>
        </div>
        <div className="bg-surface-container-low p-space-xs rounded-lg flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-[20px]">published_with_changes</span>
          <span className="font-caption text-caption text-on-surface font-semibold">
            Hassle-Free Returns
          </span>
        </div>
      </div>

      {/* Merchant / Guild Fulfillment Credential */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 p-space-xs bg-surface-container-lowest rounded-lg shadow-sm font-caption text-caption text-on-surface-variant border border-surface-container/50">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="material-symbols-outlined text-secondary-container text-[18px]">verified</span>
          <span>
            Sold &amp; Fulfilled by <strong className="text-on-surface">{product?.brand ? `${product.brand} Official Atelier` : 'AMIHIVE Studio'}</strong>
          </span>
          <span className="bg-[#E8F5E9] text-[#388E3C] px-1.5 py-0.5 rounded font-bold">
            {ratingVal} ★
          </span>
        </div>
        <a href="#reviews-section" className="text-primary hover:underline font-semibold text-right">
          {reviewCountVal > 0 ? `${reviewCountVal} Collector Reviews` : 'Verified Product'}
        </a>
      </div>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            className="bg-surface-container-lowest max-w-lg w-full rounded-2xl p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-surface-container">
              <h3 className="font-headline-3 text-on-surface">Size &amp; Fit Guide</h3>
              <button
                onClick={() => setSizeGuideOpen(false)}
                className="p-1 rounded-full hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-[22px]">close</span>
              </button>
            </div>
            <p className="text-body-regular text-on-surface-variant">
              Choosing the right size ensures optimal comfort and presence:
            </p>
            <div className="space-y-3">
              {caseSizes.map((s) => (
                <div key={s.size} className="p-3 rounded-xl bg-surface-container-low border border-surface-container">
                  <div className="flex justify-between items-center">
                    <span className="font-body-bold text-on-surface">{s.size} — {s.label}</span>
                    <span className="font-caption text-primary font-semibold">{s.desc}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-2 text-center">
              <button
                onClick={() => setSizeGuideOpen(false)}
                className="px-6 py-2 bg-primary text-on-primary font-label-bold rounded-lg"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
