import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiTruck, FiAward, FiArrowRight, FiClock } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi2";
import { homeService } from "../../../services/Customer/homeService";
import { getImageUrl } from "../../../services/auth/apiClient";
import { useCountdown, formatRemaining } from "../../../hooks/useCountdown";

export default function HomePromoBanner({ onNavigateToCatalogue }) {
  const [promo, setPromo] = useState(null);
  const [storeInfo, setStoreInfo] = useState(null);

  // Database is the single source of truth (no defaults, no localStorage)
  useEffect(() => {
    const controller = new AbortController();
    const opts = { signal: controller.signal };

    homeService
      .getBanners({
        placement: "Home Promo",
        device: window.innerWidth < 768 ? "Mobile" : "Desktop",
        ...opts,
      })
      .then((list) => {
        if (Array.isArray(list) && list.length > 0 && list[0]) {
          const b = list[0];
          setPromo({
            id: b.id,
            title: b.title || "",
            campaign: b.campaign || "",
            subtitle: b.subtitle || b.description || "",
            ctaText: b.ctaText || "",
            linkUrl: b.linkUrl || "",
            imageUrl: b.imageUrl || b.image || "",
            showCountdown: Boolean(b.showCountdown),
            countdownEndsAt: b.countdownEndsAt || null,
            serverTime: b.serverTime || null,
          });
        } else {
          setPromo(null);
        }
      })
      .catch((err) => {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          console.error("Failed to load promo banner:", err);
        }
        setPromo(null);
      });

    homeService
      .getStoreInfo(opts)
      .then((info) => info && typeof info === "object" && setStoreInfo(info))
      .catch((err) => {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          console.error("Failed to load store info:", err);
        }
      });

    return () => controller.abort();
  }, []);

  const countdown = useCountdown(promo?.countdownEndsAt, promo?.serverTime);

  // No banner in the database: hide the whole section
  if (!promo) return null;

  const handleClick = () => {
    if (!onNavigateToCatalogue) return;
    if (promo.linkUrl && promo.linkUrl.startsWith("/")) onNavigateToCatalogue(promo.linkUrl);
    else onNavigateToCatalogue();
  };

  return (
    <section
      id="customizer"
      className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 mt-8 sm:mt-10"
    >
      <div
        style={{ background: "linear-gradient(135deg, #123B3A 0%, #0D2D2C 50%, #171B1B 100%)" }}
        className="relative rounded-3xl text-white p-8 sm:p-12 lg:p-14 shadow-xl overflow-hidden min-h-[240px] flex flex-col justify-between bg-gradient-to-br from-[#123B3A] via-[#0D2D2C] to-[#171B1B]"
      >
        {promo.imageUrl && (
          <>
            <img
              key={promo.imageUrl}
              src={getImageUrl(promo.imageUrl)}
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-15 mix-blend-luminosity pointer-events-none transition-opacity duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#123B3A]/90 via-[#0D2D2C]/60 to-[#171B1B]/80 pointer-events-none" />
          </>
        )}
        <div className="absolute -right-20 -top-20 w-96 h-96 bg-[#C7A66A]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-96 h-96 bg-[#34745F]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {promo.campaign && (
                <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 bg-[#F2E9D8]/15 backdrop-blur-md font-label-caps text-[10px] uppercase tracking-widest text-[#C7A66A] font-bold border border-[#C7A66A]/40">
                  <HiSparkles className="text-sm text-[#C7A66A]" />
                  <span>{promo.campaign.toUpperCase()}</span>
                </div>
              )}
              {promo.showCountdown && promo.countdownEndsAt && !countdown.expired && (
                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 bg-[#C95F50]/90 text-[11px] font-bold">
                  <FiClock className="text-xs" />
                  Ends in {formatRemaining(countdown)}
                </span>
              )}
            </div>

            <h2 className="font-headline-lg text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight mb-3">
              {promo.title}
            </h2>
            {promo.subtitle && (
              <p className="font-body-lg text-sm sm:text-base text-white/85 leading-relaxed mb-5 max-w-xl">
                {promo.subtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-xs text-white/80 font-medium">
              {storeInfo?.freeShippingThreshold ? (
                <span className="flex items-center gap-1.5">
                  <FiTruck className="text-[#C7A66A]" />
                  Free Dispatch Above ₹{Number(storeInfo.freeShippingThreshold).toLocaleString("en-IN")}
                </span>
              ) : null}
              {storeInfo?.supportEmail ? (
                <span className="flex items-center gap-1.5">
                  <FiAward className="text-[#C7A66A]" /> Concierge: {storeInfo.supportEmail}
                </span>
              ) : null}
            </div>
          </div>

          {promo.ctaText && (
            <div className="flex-shrink-0">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleClick}
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#C7A66A] hover:bg-[#B28E52] text-[#171B1B] text-xs sm:text-sm uppercase tracking-wider font-bold shadow-xl transition-all cursor-pointer whitespace-nowrap"
              >
                <span>{promo.ctaText}</span>
                <FiArrowRight className="text-lg" />
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}