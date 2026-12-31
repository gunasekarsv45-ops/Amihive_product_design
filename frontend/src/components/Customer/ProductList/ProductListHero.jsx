import React, { useState } from "react";
import { imgUrl } from "../../../services/auth/api";

/**
 * Hero slides come from the API (GET /search/page-content -> hero[]).
 * Nothing is rendered when there are no slides.
 */
export default function ProductListHero({ slides, onSelectSlide }) {
  const [selectedId, setSelectedId] = useState(null);

  if (!Array.isArray(slides) || slides.length === 0) return null;

  const active = slides.find((s) => s.id === selectedId) || slides[0];

  const handleClick = (slide) => {
    setSelectedId(slide.id);
    if (onSelectSlide) onSelectSlide(slide);
  };

  return (
    <section className="relative w-full bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden mb-space-xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[380px] items-stretch">
        <div className="lg:col-span-7 p-space-lg lg:p-space-xl flex flex-col justify-between z-10">
          <div>
            <h1 className="font-headline-xl text-headline-xl text-on-surface tracking-tight mb-space-sm max-w-xl">
              {active.title}
            </h1>
            {active.description && (
              <p className="font-body-lg text-body-lg text-outline max-w-lg mb-space-lg">
                {active.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {slides.map((slide) => {
              const isActive = slide.id === active.id;
              return (
                <button
                  key={slide.id}
                  onClick={() => handleClick(slide)}
                  type="button"
                  className={`hero-pill-btn px-4 py-2 rounded-full font-label-md text-label-md transition-all flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? "active bg-primary text-on-primary shadow-sm"
                      : "bg-surface-container text-on-surface-variant hover:bg-surface-variant"
                  }`}
                >
                  {isActive && <span className="w-1.5 h-1.5 rounded-full bg-secondary-fixed"></span>}
                  {slide.pillLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[300px] lg:min-h-full flex items-center justify-center overflow-hidden bg-surface-container-low">
          <div className="absolute w-[440px] h-[440px] -right-16 -top-10 rounded-full border-[18px] border-surface-container-highest shadow-inner opacity-70 flex items-center justify-center pointer-events-none">
            <div className="w-[380px] h-[380px] rounded-full border-2 border-dashed border-outline-variant/50 flex items-center justify-center">
              <div className="w-[320px] h-[320px] rounded-full bg-gradient-to-tr from-surface-variant to-surface-container-lowest opacity-40"></div>
            </div>
          </div>

          {active.imageUrl && (
            <img
              className="relative z-10 w-72 h-72 lg:w-80 lg:h-80 object-cover rounded-full shadow-xl"
              src={imgUrl(active.imageUrl)}
              alt={active.title}
            />
          )}

          {(active.specLabel || active.specValue) && (
            <div className="absolute bottom-6 left-6 z-20 bg-surface-container-lowest/90 backdrop-blur-md px-3.5 py-2 rounded-lg shadow-md flex items-center gap-2.5">
              {active.specIcon && (
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  {active.specIcon}
                </span>
              )}
              <div>
                <p className="font-label-sm text-label-sm text-outline uppercase tracking-wider">
                  {active.specLabel}
                </p>
                <p className="font-label-md text-label-md text-primary font-bold">
                  {active.specValue}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}