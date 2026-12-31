import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

const MAIN_HEIGHT =
  "h-[420px] sm:h-[500px] lg:h-[calc(100vh-9rem)] lg:min-h-[480px] lg:max-h-[640px]";

export default function ProductOverviewGallery({
  images,
  activeImageUrl = "",
  inStock = true,
  lowStock = false,
  availableStock = 0,
}) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [failed, setFailed] = useState({});
  const [isHovering, setIsHovering] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoom, setLightboxZoom] = useState(false);
  const touchStartX = useRef(null);

  const imagesKey = Array.isArray(images) ? images.join("|") : "";

  // All urls: variant image (if any) first, then product images, de-duplicated
  const allUrls = useMemo(() => {
    const list = Array.isArray(images) ? images : [];
    const clean = list.filter((u) => typeof u === "string" && u.trim());
    if (activeImageUrl && !clean.includes(activeImageUrl)) {
      clean.unshift(activeImageUrl);
    }
    return [...new Set(clean)];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imagesKey, activeImageUrl]);

  const slides = useMemo(
    () => allUrls.filter((u) => !failed[u]),
    [allUrls, failed]
  );

  // New product -> reset failed list
  useEffect(() => {
    setFailed({});
    setLightboxOpen(false);
    setLightboxZoom(false);
  }, [imagesKey]);

  // Colour changed (or new product) -> jump to that image
  useEffect(() => {
    const idx = activeImageUrl ? allUrls.indexOf(activeImageUrl) : 0;
    setActiveSlide(idx >= 0 ? idx : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeImageUrl, imagesKey]);

  const markFailed = (url) => setFailed((f) => ({ ...f, [url]: true }));

  const total = slides.length;
  const safeActive = Math.min(activeSlide, Math.max(total - 1, 0));
  const currentUrl = slides[safeActive] || "";

  const goTo = useCallback(
    (index) => {
      if (total === 0) return;
      setActiveSlide(((index % total) + total) % total);
      setLightboxZoom(false);
    },
    [total]
  );

  const prev = useCallback(() => goTo(safeActive - 1), [goTo, safeActive]);
  const next = useCallback(() => goTo(safeActive + 1), [goTo, safeActive]);

  // Lightbox: keyboard + body scroll lock
  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxOpen, prev, next]);

  // Hover zoom (mouse only)
  const handlePointerEnter = (e) => {
    if (e.pointerType === "mouse") setIsHovering(true);
  };
  const handlePointerMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    setOrigin({
      x: Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100)),
      y: Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100)),
    });
  };

  // Swipe (mobile)
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || total < 2) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 40) {
      if (dx < 0) next();
      else prev();
    }
  };

  let badgeText = "In Stock · Quality Verified";
  if (!inStock) badgeText = "Out of Stock";
  else if (lowStock) badgeText = `Only ${availableStock} left`;

  return (
    <div className="lg:col-span-7 flex flex-row gap-3 lg:sticky lg:top-24 self-start z-10">
      {/* Vertical thumbnail rail (tablet + desktop) */}
      {total > 1 && (
        <div
          className={`hidden md:flex flex-col gap-2 w-[72px] shrink-0 overflow-y-auto scrollbar-none ${MAIN_HEIGHT}`}
        >
          {slides.map((url, idx) => {
            const isActive = idx === safeActive;
            return (
              <button
                key={url}
                type="button"
                aria-label={`View image ${idx + 1}`}
                onMouseEnter={() => goTo(idx)}
                onClick={() => goTo(idx)}
                className={`w-[72px] h-[72px] shrink-0 rounded-lg bg-white overflow-hidden border-2 transition-all cursor-pointer ${
                  isActive
                    ? "border-primary"
                    : "border-outline-variant/30 hover:border-primary/60"
                }`}
              >
                <img
                  src={url}
                  alt={`Thumbnail ${idx + 1}`}
                  className="w-full h-full object-contain p-1"
                  onError={() => markFailed(url)}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Main stage */}
      <div
        className={`group relative flex-1 min-w-0 bg-white rounded-2xl border border-outline-variant/20 shadow-sm overflow-hidden ${MAIN_HEIGHT}`}
      >
        {currentUrl ? (
          <div
            className="absolute inset-0 overflow-hidden cursor-zoom-in select-none"
            onPointerEnter={handlePointerEnter}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setIsHovering(false)}
            onClick={() => setLightboxOpen(true)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <img
              key={currentUrl}
              src={currentUrl}
              alt={`Product image ${safeActive + 1}`}
              draggable={false}
              className="w-full h-full object-contain p-4 sm:p-6 transition-transform duration-200 ease-out"
              style={{
                transform: isHovering ? "scale(2)" : "scale(1)",
                transformOrigin: `${origin.x}% ${origin.y}%`,
              }}
              onError={() => markFailed(currentUrl)}
            />
          </div>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-outline bg-surface-container-low">
            <span className="material-symbols-outlined text-6xl opacity-40">image</span>
            <span className="text-xs uppercase tracking-widest mt-2 opacity-60">
              Awaiting Photograph
            </span>
          </div>
        )}

        {/* Stock badge */}
        <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 shadow-sm border border-outline-variant/20 pointer-events-none">
          <span className="material-symbols-outlined text-[15px] text-secondary">verified</span>
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
            {badgeText}
          </span>
        </div>

        {/* Expand button */}
        {currentUrl && (
          <button
            type="button"
            aria-label="Open full screen"
            onClick={() => setLightboxOpen(true)}
            className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/95 shadow-md border border-outline-variant/20 flex items-center justify-center text-primary hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">fullscreen</span>
          </button>
        )}

        {/* Prev / Next arrows (desktop) */}
        {total > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous image"
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 shadow-md border border-outline-variant/20 items-center justify-center text-primary opacity-0 group-hover:opacity-100 hover:bg-primary hover:text-on-primary transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">chevron_left</span>
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 shadow-md border border-outline-variant/20 items-center justify-center text-primary opacity-0 group-hover:opacity-100 hover:bg-primary hover:text-on-primary transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">chevron_right</span>
            </button>
          </>
        )}

        {/* Hint (desktop) */}
        {currentUrl && (
          <div className="hidden lg:flex absolute bottom-3 left-3 z-20 items-center gap-1 px-3 py-1 rounded-full bg-black/60 text-white text-[11px] tracking-wide pointer-events-none">
            <span className="material-symbols-outlined text-[14px]">zoom_in</span>
            Hover to zoom · Click for full screen
          </div>
        )}

        {/* Dots (mobile) */}
        {total > 1 && (
          <div className="md:hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 shadow">
            {slides.map((url, idx) => (
              <button
                key={url}
                type="button"
                aria-label={`Go to image ${idx + 1}`}
                onClick={() => goTo(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === safeActive ? "w-5 bg-primary" : "w-2 bg-outline-variant"
                }`}
              />
            ))}
          </div>
        )}

        {/* Counter (tablet + desktop) */}
        {total > 1 && (
          <div className="hidden md:block absolute bottom-3 right-3 z-20 px-3 py-1 rounded-full bg-white/95 shadow-sm border border-outline-variant/20 font-label-sm text-label-sm text-primary font-bold tracking-widest pointer-events-none">
            {safeActive + 1} / {total}
          </div>
        )}
      </div>

      {/* Full-screen lightbox */}
      {lightboxOpen && currentUrl && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 flex flex-col"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between px-4 py-3 text-white">
            <span className="text-sm tracking-widest font-semibold">
              {safeActive + 1} / {total}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={lightboxZoom ? "Zoom out" : "Zoom in"}
                onClick={() => setLightboxZoom((z) => !z)}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined">
                  {lightboxZoom ? "zoom_out" : "zoom_in"}
                </span>
              </button>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setLightboxOpen(false)}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
          </div>

          <div
            className="relative flex-1 min-h-0 flex items-center justify-center overflow-auto"
            onClick={() => setLightboxOpen(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {total > 1 && (
              <button
                type="button"
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  prev();
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[28px]">chevron_left</span>
              </button>
            )}

            <img
              src={currentUrl}
              alt={`Product image ${safeActive + 1}`}
              draggable={false}
              onClick={(e) => {
                e.stopPropagation();
                setLightboxZoom((z) => !z);
              }}
              className={`transition-all duration-200 bg-white rounded-lg ${
                lightboxZoom
                  ? "max-w-none w-[160vw] sm:w-[120vw] cursor-zoom-out"
                  : "max-h-full max-w-full object-contain cursor-zoom-in"
              }`}
            />

            {total > 1 && (
              <button
                type="button"
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation();
                  next();
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[28px]">chevron_right</span>
              </button>
            )}
          </div>

          {total > 1 && (
            <div className="flex items-center justify-center gap-2 px-4 py-3 overflow-x-auto">
              {slides.map((url, idx) => (
                <button
                  key={url}
                  type="button"
                  aria-label={`View image ${idx + 1}`}
                  onClick={() => goTo(idx)}
                  className={`w-16 h-16 shrink-0 rounded-lg bg-white overflow-hidden border-2 cursor-pointer ${
                    idx === safeActive ? "border-white" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={url} alt="" className="w-full h-full object-contain p-1" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}