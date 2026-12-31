import React, { useState } from 'react';

export default function ProductGallery({ images = null, product = null, badge = null }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [wishlisted, setWishlisted] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Derive dynamic gallery images from live product or passed images prop
  const galleryList = React.useMemo(() => {
    if (Array.isArray(images) && images.length > 0) {
      return images;
    }
    if (product) {
      if (Array.isArray(product.images) && product.images.length > 0) {
        return product.images.map((src, i) => ({
          src,
          alt: `${product.name || 'Product'} view ${i + 1}`,
        }));
      }
      if (product.imageUrl || product.image) {
        return [{
          src: product.imageUrl || product.image,
          alt: product.name || 'Product view',
        }];
      }
    }
    return [];
  }, [images, product]);

  const currentImage = galleryList[activeIndex] || galleryList[0] || { src: '', alt: 'Product Image' };
  const displayBadge = badge || product?.badge || (product?.brand ? `${product.brand.toUpperCase()} EXCLUSIVE` : null);
  const shareTitle = product?.name || 'Curated Timepiece';

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: shareTitle,
        text: `Check out ${shareTitle} on AMIHIVE`,
        url: window.location.href,
      })
        .then(() => {
          // Share succeeded
        })
        .catch(() => {
          // Fallback to clipboard if share fails or is dismissed
          if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(window.location.href)
              .then(() => {
                setShareCopied(true);
                setTimeout(() => setShareCopied(false), 2000);
              })
              .catch(() => {})
              .finally(() => {});
          }
        })
        .finally(() => {
          // Share prompt dismissed or completed
        });
      return;
    }
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(window.location.href)
        .then(() => {
          setShareCopied(true);
          setTimeout(() => setShareCopied(false), 2000);
        })
        .catch(() => {})
        .finally(() => {});
    }
  };

  return (
    <div className="lg:col-span-5 flex flex-col-reverse md:flex-row gap-space-sm lg:sticky lg:top-[124px]">
      {/* Vertical Thumbnails Rail */}
      <div
        className="flex md:flex-col gap-space-xs overflow-x-auto md:overflow-y-visible shrink-0 pb-2 md:pb-0 scrollbar-none"
        id="gallery-thumbs"
      >
        {galleryList.map((item, idx) => {
          const isSelected = activeIndex === idx;
          const imgSrc = typeof item === 'string' ? item : item.src;
          const imgAlt = typeof item === 'string' ? `Thumbnail ${idx + 1}` : item.alt;

          return (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              aria-label={`View image ${idx + 1}`}
              className={`relative w-16 h-16 md:w-20 md:h-20 shrink-0 rounded-2xl overflow-hidden bg-surface-container shadow-sm p-1 transition-all thumb-btn ${
                isSelected
                  ? 'ring-2 ring-primary-container opacity-100 scale-[1.02]'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={imgSrc}
                alt={imgAlt}
                className="w-full h-full object-cover rounded-xl"
                loading="lazy"
              />
            </button>
          );
        })}
      </div>

      {/* Main Viewport Visual */}
      <div className="relative flex-1 aspect-square rounded-2xl md:rounded-3xl bg-surface-container-lowest overflow-hidden shadow-md flex items-center justify-center group cursor-zoom-in">
        <img
          id="main-view-img"
          src={typeof currentImage === 'string' ? currentImage : currentImage.src}
          alt={typeof currentImage === 'string' ? 'Product view' : currentImage.alt}
          onClick={() => setLightboxOpen(true)}
          className="w-full h-full object-cover rounded-2xl md:rounded-3xl"
        />

        {/* Floating Quick Overlays */}
        <div className="absolute top-space-sm right-space-sm flex flex-col gap-space-xs z-10">
          <button
            id="wishlist-btn"
            onClick={() => setWishlisted(!wishlisted)}
            className={`w-10 h-10 rounded-full bg-surface-container-lowest/90 backdrop-blur shadow-md flex items-center justify-center transition-all ${
              wishlisted ? 'text-secondary-container scale-110' : 'text-on-surface hover:text-secondary-container'
            }`}
            title="Save to Wishlist"
            aria-label="Save to Wishlist"
          >
            <span
              className="material-symbols-outlined text-[20px]"
              style={{ fontVariationSettings: wishlisted ? "'FILL' 1" : "'FILL' 0" }}
            >
              favorite
            </span>
          </button>

          <button
            onClick={handleShare}
            className="w-10 h-10 rounded-full bg-surface-container-lowest/90 backdrop-blur text-on-surface shadow-md flex items-center justify-center hover:text-primary transition-colors relative"
            title="Share with colleagues"
            aria-label="Share product"
          >
            <span className="material-symbols-outlined text-[20px]">share</span>
            {shareCopied && (
              <span className="absolute -left-20 bg-inverse-surface text-inverse-on-surface text-[10px] px-2 py-0.5 rounded shadow whitespace-nowrap animate-fade-in">
                Link copied!
              </span>
            )}
          </button>
        </div>

        {/* Zoom Hint */}
        <div
          onClick={() => setLightboxOpen(true)}
          className="absolute bottom-space-sm left-space-sm bg-inverse-surface/85 backdrop-blur text-inverse-on-surface px-space-xs py-space-2xs rounded font-label text-label flex items-center gap-space-2xs cursor-pointer select-none"
        >
          <span className="material-symbols-outlined text-[16px]">zoom_in</span>
          <span>
            <span className="hidden sm:inline">Hover or click to inspect</span>
            <span className="sm:hidden">Tap to zoom</span> macro dial
          </span>
        </div>

        {/* Certified Studio Stamp Badge */}
        {displayBadge && (
          <div className="absolute top-space-sm left-space-sm bg-primary-fixed text-on-primary-fixed font-label-bold text-label-bold px-space-xs py-space-2xs rounded flex items-center gap-1 shadow-sm">
            <span className="material-symbols-outlined text-[14px]">verified</span>
            <span>{displayBadge}</span>
          </div>
        )}
      </div>

      {/* Optional Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            className="absolute top-5 right-5 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors"
            onClick={() => setLightboxOpen(false)}
          >
            <span className="material-symbols-outlined text-[28px]">close</span>
          </button>
          <img
            src={typeof currentImage === 'string' ? currentImage : currentImage.src}
            alt="Expanded view"
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl md:rounded-3xl shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
