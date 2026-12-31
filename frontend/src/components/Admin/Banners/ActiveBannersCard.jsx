import React, { useRef, useState, useEffect } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { imgUrl } from "../../../services/auth/api";

export const activeBannersCardCss = "";

const getTickerIcon = (text) => {
  const t = String(text || "").toLowerCase();
  if (t.includes("delivery") || t.includes("dispatch") || t.includes("shipping")) return "🚚";
  if (t.includes("return") || t.includes("refund")) return "🔄";
  if (t.includes("authentic") || t.includes("certif") || t.includes("verified")) return "🛡️";
  if (t.includes("secure") || t.includes("pay")) return "🔒";
  if (t.includes("hour") || t.includes("time") || t.includes("express")) return "⚡";
  return "✨";
};

export function ActiveBannerVisualPreview({ banner, className = "" }) {
  const [imgFailed, setImgFailed] = useState(false);
  const b = banner || {};
  const p = String(b.placement || b.location || "").toLowerCase();

  const isTopTicker =
    (p.includes("top") &&
      (p.includes("caros") ||
        p.includes("carousel") ||
        p.includes("ticker") ||
        p.includes("marquee"))) ||
    p.includes("infinite carousel at top");
  const isLogoMarquee = p.includes("logo");
  const isFourPillars =
    (p.includes("pillar") || p.includes("authenticity")) &&
    !p.includes("below") &&
    !p.includes("trust");
  const isTrustBar = p.includes("below") || p.includes("trust");

  const bannerImageKey = b.imageUrl || b.img || b.image || "";
  useEffect(() => {
    setImgFailed(false);
  }, [bannerImageKey]);

  // 1. TOP TICKER / MARQUEE PREVIEW
  if (isTopTicker) {
    const rawText = String(
      b.name ||
        b.title ||
        "FREE DELIVERY ABOVE ₹1,499 • EASY 7-DAY RETURNS • VERIFIED AUTHENTIC CRAFT • ATELIER CERTIFIED • 48H EXPRESS DISPATCH"
    );
    const phrases = rawText
      .split(/•|\|/)
      .map((s) => s.trim())
      .filter(Boolean);
    const displayPhrases = phrases.length > 0 ? phrases : [rawText];

    return (
      <div
        className={`w-full h-full relative overflow-hidden bg-gradient-to-br from-[#061a19] via-[#0D2D2C] to-[#082322] border-b border-[#123B3A]/80 flex flex-col justify-between p-2.5 text-[#F7F6F2] select-none ${className}`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#C7A66A] flex items-center gap-1">
            <span>✨</span> Header Marquee
          </span>
          <span className="text-[8px] font-black uppercase tracking-wider text-[#10b981] bg-[#10b981]/15 border border-[#10b981]/30 px-1.5 py-0.5 rounded-full">
            LIVE TICKER
          </span>
        </div>

        <div className="my-auto py-1 px-2 rounded-md bg-[#051615]/80 border border-[#123B3A] overflow-hidden">
          <div className="flex items-center gap-2 text-[10px] font-extrabold tracking-wide uppercase text-white/95 whitespace-nowrap overflow-hidden text-ellipsis">
            {displayPhrases.slice(0, 3).map((phrase, idx) => {
              const icon = getTickerIcon(phrase);
              return (
                <span key={idx} className="flex items-center gap-1 shrink-0">
                  <span className="text-[11px]">{icon}</span>
                  <span className="truncate max-w-[140px]">{phrase}</span>
                  {idx < Math.min(displayPhrases.length - 1, 2) && (
                    <span className="text-[#C7A66A] ml-1 font-black">•</span>
                  )}
                </span>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between text-[8.5px] text-[#93a8a3] font-medium">
          <span className="truncate max-w-[130px]">{b.subtitle || "Continuous Storefront Ticker"}</span>
          <span className="text-[#C7A66A] font-bold shrink-0">Top of Page</span>
        </div>
      </div>
    );
  }

  // 2. LOGO CAROUSEL PREVIEW
  if (isLogoMarquee) {
    const rawLogoString = String(b.imageUrl || b.rawImageUrl || b.image || b.img || "");
    const parsedLogos = rawLogoString
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean);
    const logos = parsedLogos;

    return (
      <div
        className={`w-full h-full relative overflow-hidden bg-gradient-to-b from-[#f8fafc] via-white to-[#f1f5f9] border-b border-[#ededf8] flex flex-col justify-between p-2 select-none ${className}`}
      >
        <div className="flex items-center justify-between px-1">
          <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#475467] flex items-center gap-1">
            <span>🏷️</span> Brand Partners Marquee
          </span>
          <span className="text-[8px] font-bold text-[#0056c3] bg-[#f0f4fe] px-1.5 py-0.5 rounded">
            {logos.length} Brands
          </span>
        </div>

        <div className="flex items-center justify-center gap-2 px-1 my-auto overflow-hidden">
          {logos.slice(0, 3).map((logoUrl, lIdx) => {
            const resolved = imgUrl(logoUrl);
            return (
              <div
                key={lIdx}
                className="h-8 w-[58px] bg-white rounded-md border border-[#e2e8f0] shadow-xs flex items-center justify-center p-1 shrink-0 transition-transform hover:scale-105"
              >
                <img
                  src={resolved}
                  alt="Brand Logo"
                  className="max-h-6 max-w-[50px] w-auto h-auto object-contain mix-blend-multiply"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between px-1 text-[8.5px] text-[#64748b]">
          <span className="font-semibold truncate max-w-[130px]">{b.name || b.title || "Authorized Brands"}</span>
          <span className="font-bold text-[#0056c3]">Infinite Carousel</span>
        </div>
      </div>
    );
  }

  // 3. FOUR PILLARS PREVIEW
  const rawImage = (b.imageUrl ? b.imageUrl.split(";")[0] : null) || b.img || b.customPreview || b.image;
  const resolvedImage = rawImage ? imgUrl(rawImage) : "";

  if (isFourPillars && (!resolvedImage || imgFailed)) {
    return (
      <div
        className={`w-full h-full relative overflow-hidden bg-gradient-to-br from-[#123B3A] via-[#164745] to-[#0A2221] border-b border-[#C7A66A]/30 flex flex-col justify-between p-2.5 text-[#F7F6F2] select-none ${className}`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#C7A66A] flex items-center gap-1">
            <span>🛡️</span> Material Integrity
          </span>
          <span className="text-[8px] font-black text-[#F2E9D8] bg-white/10 px-1.5 py-0.5 rounded">
            4 PILLARS
          </span>
        </div>
        <div className="my-auto py-1 px-2 rounded bg-black/30 border border-white/10 text-center">
          <span className="block text-[10.5px] font-extrabold text-[#F2E9D8] tracking-wide">
            Sapphire • Leather • Ceramics • Runs
          </span>
          <span className="block text-[8px] text-[#C7A66A] mt-0.5">Atelier Craft Hallmarks</span>
        </div>
        <div className="text-[8px] text-white/70 flex justify-between">
          <span>Standard of Authenticity</span>
          <span className="text-[#C7A66A] font-bold">Storefront</span>
        </div>
      </div>
    );
  }

  // 4. TRUST BAR PREVIEW
  if (isTrustBar && (!resolvedImage || imgFailed)) {
    return (
      <div
        className={`w-full h-full relative overflow-hidden bg-gradient-to-br from-[#713f12] via-[#854d0e] to-[#451a03] border-b border-[#ca8a04]/40 flex flex-col justify-between p-2.5 text-[#fef9c3] select-none ${className}`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#fde047] flex items-center gap-1">
            <span>🚚</span> Trust Guarantees
          </span>
          <span className="text-[8px] font-black text-white bg-black/25 px-1.5 py-0.5 rounded">
            TRUST BAR
          </span>
        </div>
        <div className="my-auto py-1 px-2 rounded bg-black/30 border border-white/10 text-center">
          <span className="block text-[10.5px] font-extrabold text-white tracking-wide">
            48h Dispatch • 7-Day Returns • Ledger
          </span>
          <span className="block text-[8px] text-[#fef08a] mt-0.5">Insured Artisan Promises</span>
        </div>
        <div className="text-[8px] text-white/75 flex justify-between">
          <span>Below Four Pillars</span>
          <span className="text-[#fde047] font-bold">Active</span>
        </div>
      </div>
    );
  }

  // 5. STANDARD IMAGE BANNER (Home Carosal, Home Promo, Sign In, etc.)
  if (resolvedImage && !imgFailed) {
    return (
      <div className={`w-full h-full relative overflow-hidden ${className}`}>
        <img
          src={resolvedImage}
          alt={b.name || b.title || "Banner"}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-black/10 to-[#002864]/70" />
        <span className="absolute left-2.5 bottom-[28px] text-white text-[9.5px] font-extrabold tracking-[0.02em] [text-shadow:0_1px_3px_rgba(0,0,0,0.8)] truncate max-w-[180px]">
          {b.tag || b.campaign || b.subtitle || "FEATURED"}
        </span>
        <button
          type="button"
          tabIndex={-1}
          className="absolute left-2.5 bottom-2 h-5 border-0 rounded-[5px] px-2 bg-white text-[#004094] text-[9px] font-extrabold pointer-events-none shadow-xs"
        >
          {b.ctaText || "Shop Now"}
        </button>
      </div>
    );
  }

  // 6. FALLBACK GRAPHIC PREVIEW
  return (
    <div
      className={`w-full h-full relative overflow-hidden bg-gradient-to-br from-[#10172f] via-[#1e293b] to-[#0f172a] text-white flex flex-col justify-between p-2.5 select-none ${className}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#93c5fd] flex items-center gap-1">
          <span>🖼️</span> {b.placement || "Promotional Banner"}
        </span>
        <span className="text-[8px] font-bold text-white/70 bg-white/10 px-1.5 py-0.5 rounded">
          {b.device || "All"}
        </span>
      </div>
      <div className="my-auto py-1 px-2 rounded bg-white/5 border border-white/10">
        <strong className="block text-[11px] font-extrabold text-white truncate" title={b.name || b.title}>
          {b.name || b.title || "Banner Creative"}
        </strong>
        <span className="block text-[8.5px] text-[#cbd5e1] truncate mt-0.5">
          {b.subtitle || b.campaign || "Promotional Campaign Active"}
        </span>
      </div>
      <div className="flex items-center justify-between text-[8px] text-white/60">
        <span>Amihive Watches</span>
        <span className="text-[#60a5fa] font-bold">{b.status || "Active"}</span>
      </div>
    </div>
  );
}

export default function ActiveBannersCard({
  title = "Active Banners",
  items = [],
  actionLabel,
  onAction,
  className = "",
  loading = false,
}) {
  const sliderRef = useRef(null);

  const scrollLeft = () => {
    sliderRef.current?.scrollBy({ left: -220, behavior: "smooth" });
  };

  const scrollRight = () => {
    sliderRef.current?.scrollBy({ left: 220, behavior: "smooth" });
  };

  const hasItems = Array.isArray(items) && items.length > 0;

  return (
    <section className={`bg-white border border-[#c2c6d5]/62 rounded-[12px] p-4 shadow-[0_4px_14px_rgba(0,0,0,0.06)] flex flex-col h-full box-border overflow-hidden ${className}`}>
      <div className="flex justify-between items-center gap-3">
        <h3 className="m-0 text-sm font-extrabold text-[#10172f] font-['Manrope',sans-serif]">{title}</h3>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {actionLabel && (
            <button className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-extrabold cursor-pointer px-1 whitespace-nowrap transition-opacity hover:underline" onClick={onAction}>
              {actionLabel}
            </button>
          )}
          {hasItems && (
            <div className="flex items-center gap-[5px]">
              <button className="w-[26px] h-[26px] border border-[#c2c6d5] rounded-md bg-white grid place-items-center text-[#191b23] text-sm cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:text-[#0056c3] hover:border-[#0056c3]" onClick={scrollLeft} title="Slide Left">
                <FiChevronLeft />
              </button>
              <button className="w-[26px] h-[26px] border border-[#c2c6d5] rounded-md bg-white grid place-items-center text-[#191b23] text-sm cursor-pointer transition-all duration-180 hover:bg-[#f3f3fe] hover:text-[#0056c3] hover:border-[#0056c3]" onClick={scrollRight} title="Slide Right">
                <FiChevronRight />
              </button>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex gap-3.5 overflow-x-auto my-auto py-2.5 px-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="min-w-[220px] w-[220px] shrink-0 border border-[#c2c6d5] rounded-[12px] bg-white overflow-hidden flex flex-col p-2.5 gap-2"
            >
              <div className="skeleton-shimmer w-full h-[105px] rounded-[8px]" />
              <div className="skeleton-shimmer h-3.5 w-28 rounded mt-1" />
              <div className="skeleton-shimmer h-2.5 w-20 rounded" />
            </div>
          ))}
        </div>
      ) : hasItems ? (
        <div className="flex gap-3.5 overflow-x-auto scroll-smooth my-auto py-2.5 px-0.5 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" ref={sliderRef}>
          {items.map((b) => (
            <article className="min-w-[220px] w-[220px] shrink-0 snap-start border border-[#c2c6d5] rounded-[12px] bg-white shadow-[0_3px_10px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col transition-all duration-200 hover:border-[#0056c3] hover:shadow-[0_6px_16px_rgba(0,0,0,0.08)] hover:-translate-y-0.5" key={b.id || b.name}>
              <div className="w-full h-[105px] relative overflow-hidden">
                <ActiveBannerVisualPreview banner={b} />
              </div>
              <div className="p-[10px_12px] flex flex-col gap-1.5 bg-[#fafbfe] flex-1 border-t border-[#ededf8]">
                <strong className="text-[12.5px] font-extrabold text-[#191b23] truncate m-0" title={b.name || b.title}>{b.name || b.title}</strong>
                <table className="w-full border-collapse mt-0.5 text-[11px]">
                  <tbody>
                    <tr>
                      <td className="py-[3.5px] border-b border-dashed border-[#ededf8] align-middle text-[#424753] font-medium">Status</td>
                      <td className="py-[3.5px] border-b border-dashed border-[#ededf8] align-middle">
                        <span className="inline-flex items-center gap-1.5 h-5 px-2 rounded-full text-[10.5px] font-extrabold bg-[#def6e5] text-[#138a42]">
                          <i className="w-[5px] h-[5px] rounded-full bg-current not-italic" />
                          {b.status || "Active"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-[3.5px] border-b border-dashed border-[#ededf8] align-middle text-[#424753] font-medium">Placement</td>
                      <td className="py-[3.5px] border-b border-dashed border-[#ededf8] align-middle text-right font-bold text-[#191b23]"><strong className="font-bold text-[#191b23]">{b.placement || b.location || "Hero Banner"}</strong></td>
                    </tr>
                    <tr>
                      <td className="py-[3.5px] border-b border-dashed border-[#ededf8] align-middle text-[#424753] font-medium">Duration</td>
                      <td className="py-[3.5px] border-b border-dashed border-[#ededf8] align-middle text-right font-bold text-[#191b23]"><span>{b.date || b.schedule || "Active"}</span></td>
                    </tr>
                    {(b.ctr || b.clickRate) ? (
                      <tr>
                        <td className="py-[3.5px] align-middle text-[#424753] font-medium">Click Rate</td>
                        <td className="py-[3.5px] align-middle text-right font-bold text-[#138a42]"><strong style={{ color: "#138a42" }}>{b.ctr || b.clickRate}</strong></td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex-1 min-h-[160px] flex flex-col items-center justify-center border border-dashed border-[#ededf8] rounded-[10px] my-auto text-[#737785] gap-1">
          <span className="text-[12px] font-semibold">No active banners</span>
          <span className="text-[10.5px] text-[#9aa0b0]">Active promotional banners will appear here</span>
        </div>
      )}
    </section>
  );
}
