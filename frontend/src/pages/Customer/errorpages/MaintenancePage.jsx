import React from "react";
import { useNavigate } from "react-router-dom";
import { CustomerHeader, MasterFooter } from "../../../components/Customer/Universal";
import { useHeaderFooter } from "../../../context/HeaderFooterContext";

/**
 * MaintenancePage — clean, minimal customer-facing maintenance screen.
 * Triggered when admin enables Maintenance Mode in Settings → General → Store Status.
 *
 * ● Zero inline style={} — pure Tailwind CSS only.
 * ● Animations driven by @theme tokens defined in index.css (animate-mp-*).
 * ● No useEffect / style-tag injection.
 *
 * Design tokens (customer-side palette):
 *   bg          #F7F6F2   bg-[#F7F6F2]
 *   primary     #123B3A   text-[#123B3A] / bg-[#123B3A]
 *   gold        #C7A66A   text-[#C7A66A] / bg-[#C7A66A]
 *   muted       #707776   text-[#707776]
 *   border      #DDE9E4   border-[#DDE9E4]
 *   surface     #FFFFFF   bg-white
 */
export default function MaintenancePage({ storeName = "AMIHIVE" }) {
  const navigate = useNavigate();
  const { cartCount, wishlistCount } = useHeaderFooter();

  /* Gear teeth positions — computed once at module level (no hooks needed) */
  const outerTeeth = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * 2 * Math.PI;
    return { cx: 45 + 37 * Math.cos(a), cy: 45 + 37 * Math.sin(a) };
  });
  const innerTeeth = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * 2 * Math.PI;
    return { cx: 45 + 23 * Math.cos(a), cy: 45 + 23 * Math.sin(a) };
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#171B1B] font-sans">

      {/* ── Header ─────────────────────────────────────────────────── */}
      <CustomerHeader
        showNavStrip={false}
        theme="variant5"
        activeCategory=""
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        onNavigateHome={() => navigate("/home")}
        onNavigateToCatalogue={() => navigate("/products")}
        onNavigateToCart={() => navigate("/cart")}
        onNavigateToWishlist={() => navigate("/profile?tab=wishlist")}
        onNavigateToProfile={() => navigate("/profile")}
        onNavigateToHelp={() => navigate("/help")}
      />

      {/* ── Main ───────────────────────────────────────────────────── */}
      <main className="flex-1 flex items-center justify-center px-5 pt-[clamp(5rem,10vw,7rem)] pb-16">
        <div className="w-full max-w-sm mx-auto flex flex-col items-center text-center gap-7">

          {/* ── Illustration ─────────────────────────────────────── */}
          <div className="animate-mp-float relative flex items-center justify-center" aria-hidden="true">

            {/* Soft halo */}
            <div className="absolute -inset-[10px] rounded-full bg-[radial-gradient(circle,rgba(18,59,58,0.07)_0%,transparent_70%)]" />

            {/* Pulse ring */}
            <span className="animate-mp-pulse-ring absolute w-[110px] h-[110px] rounded-full border-[1.5px] border-[rgba(18,59,58,0.22)]" />

            {/* Gear SVG */}
            <svg
              width="90"
              height="90"
              viewBox="0 0 90 90"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Background circle */}
              <circle cx="45" cy="45" r="45" fill="#EAF0EE" />

              {/* Outer gear — slow clockwise spin */}
              <g
                className="animate-mp-spin-slow [transform-box:fill-box] origin-center"
              >
                {outerTeeth.map(({ cx, cy }, i) => (
                  <circle key={i} cx={cx} cy={cy} r="4.2" fill="#C4D9D3" />
                ))}
                <circle cx="45" cy="45" r="34" fill="none" stroke="#C4D9D3" strokeWidth="1.5" />
              </g>

              {/* Inner gear — slow counter-clockwise spin */}
              <g
                className="animate-mp-spin-reverse [transform-box:fill-box] origin-center"
              >
                {innerTeeth.map(({ cx, cy }, i) => (
                  <circle key={i} cx={cx} cy={cy} r="3.2" fill="#34745F" opacity="0.55" />
                ))}
                <circle cx="45" cy="45" r="20" fill="none" stroke="#34745F" strokeWidth="1.5" opacity="0.5" />
              </g>

              {/* Wrench icon — centred */}
              <g transform="translate(32,32)">
                <path
                  d="M19.5 3.5c-4.1 0-7.5 3.4-7.5 7.5 0 1.1.25 2.15.68 3.09L2.59 24.18a2 2 0 0 0 0 2.83l.4.4a2 2 0 0 0 2.83 0l10.09-10.09C16.85 17.75 17.9 18 19 18c4.1 0 7.5-3.4 7.5-7.5 0-.77-.11-1.51-.31-2.22L23 11.5l-3.5 3.5-2.5-2.5 3.5-3.5-2.72-2.72A7.45 7.45 0 0 0 19.5 3.5z"
                  fill="#123B3A"
                  stroke="#123B3A"
                  strokeWidth="0.3"
                  transform="scale(0.82) translate(1,1)"
                />
              </g>

              {/* Gold accent dot */}
              <circle cx="63" cy="26" r="5"   fill="#C7A66A" opacity="0.85" />
              <circle cx="63" cy="26" r="2.5" fill="#fff"    opacity="0.6" />
            </svg>
          </div>

          {/* ── Status chip ────────────────────────────────────────── */}
          <span className="animate-mp-fade-up inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold tracking-[0.08em] uppercase bg-[rgba(18,59,58,0.07)] text-[#123B3A] border border-[rgba(18,59,58,0.14)]">
            <span className="animate-mp-pulse-dot w-[7px] h-[7px] rounded-full bg-[#C7A66A] inline-block" />
            Maintenance in Progress
          </span>

          {/* ── Headline + description ─────────────────────────────── */}
          <div className="animate-mp-fade-up-d1 flex flex-col gap-2">
            <h1 className="font-extrabold text-[clamp(26px,5vw,34px)] leading-tight tracking-[-0.025em] text-[#123B3A]">
              We'll be right back
            </h1>
            <p className="text-[14.5px] leading-relaxed text-[#707776] max-w-[300px] mx-auto">
              {storeName} is undergoing a quick update. We'll be live again
              shortly — thanks for your patience.
            </p>
          </div>

          {/* ── Progress bar ───────────────────────────────────────── */}
          <div className="animate-mp-fade-up-d2 w-full h-1 rounded-full bg-[#DDE9E4] overflow-hidden relative">
            <span className="animate-mp-bar absolute inset-y-0 left-0 w-2/5 rounded-full bg-gradient-to-r from-[#123B3A] to-[#C7A66A]" />
          </div>

          {/* ── Info pills ─────────────────────────────────────────── */}
          <div className="animate-mp-fade-up-d3 flex flex-wrap items-center justify-center gap-2">
            {[
              { icon: "⏱", text: "Usually under 2 hrs" },
              { icon: "🔒", text: "Your data is safe"   },
              { icon: "⚡", text: "Better experience"   },
            ].map(({ icon, text }) => (
              <span
                key={text}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold bg-white border border-[#DDE9E4] text-[#171B1B]"
              >
                <span>{icon}</span>
                {text}
              </span>
            ))}
          </div>

          {/* ── Help links ─────────────────────────────────────────── */}
          <div className="animate-mp-fade-up-d4 flex items-center gap-4 text-[13px] font-semibold text-[#707776]">
            <button
              type="button"
              onClick={() => navigate("/help")}
              className="text-[#C7A66A] hover:text-[#123B3A] hover:underline transition-colors cursor-pointer"
            >
              Help &amp; FAQ
            </button>
            <span className="text-[#DDE9E4]">·</span>
            <a
              href="mailto:support@amihive.com"
              className="text-[#C7A66A] hover:text-[#123B3A] transition-colors"
            >
              Contact support
            </a>
          </div>

        </div>
      </main>

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <MasterFooter onNavigateToCatalogue={() => navigate("/products")} />
    </div>
  );
}
