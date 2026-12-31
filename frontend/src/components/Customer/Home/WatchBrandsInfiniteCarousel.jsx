import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { homeService } from "../../../services/Customer/homeService";
import { getImageUrl } from "../../../services/auth/apiClient";

const MAX_LOGOS = 20;
const SKELETON_COUNT = 7;

export default function WatchBrandsInfiniteCarousel({ className = "", theme }) {
  const [isPaused, setIsPaused] = useState(false);
  const [logos, setLogos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState({});

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);

    homeService
      .getBrandLogos({
        device: window.innerWidth < 768 ? "Mobile" : "Desktop",
        signal: controller.signal,
      })
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setLogos(
          list
            .filter((l) => l && l.logoUrl)
            .slice(0, MAX_LOGOS)
            .map((l, idx) => ({
              id: l.id ?? idx,
              src: getImageUrl(l.logoUrl),
              rawUrl: l.logoUrl,
            }))
        );
      })
      .catch((err) => {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          console.error("Failed to load brand logos from backend:", err);
          setLogos([]);
        }
      })
      .finally(() => {
        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, []);

  if (loading) {
    return (
      <section
        className={`w-full bg-transparent py-4 sm:py-5 overflow-hidden select-none border-0 ${className}`}
        aria-label="Loading partner logos"
      >
        <div className="w-full px-4 sm:px-8">
          <div className="flex items-center justify-between gap-6 sm:gap-10 overflow-hidden">
            {[...Array(SKELETON_COUNT)].map((_, idx) => (
              <div
                key={`brand-skeleton-${idx}`}
                className="flex items-center justify-center px-4 sm:px-8 h-10 sm:h-12 animate-pulse flex-shrink-0"
              >
                <div className="w-24 sm:w-28 h-6 sm:h-7 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const visible = logos.filter((l) => !failed[l.id]);

  if (visible.length === 0) {
    return null;
  }

  // Repeat the logos for a seamless infinite loop
  const logoTrack = [...visible, ...visible, ...visible];

  // Keep the scroll speed steady: more logos = longer loop duration
  const marqueeDuration = Math.max(24, visible.length * 3.5);

  return (
    <section
      className={`w-full bg-transparent py-4 sm:py-5 overflow-hidden select-none border-0 ${className}`}
      aria-label="Partner Logos"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        className="relative w-full overflow-hidden"
        style={{
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
          maskImage:
            "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
        }}
      >
        <motion.div
          className="partner-logo-marquee-track flex items-center gap-6 sm:gap-10 md:gap-14 py-1.5 w-max"
          animate={{ x: isPaused ? undefined : ["0%", "-33.333%"] }}
          transition={{ duration: marqueeDuration, repeat: Infinity, ease: "linear" }}
        >
          {logoTrack.map((logo, idx) => (
            <div
              key={`${logo.id}-${idx}`}
              className="flex items-center justify-center px-4 sm:px-8 h-10 sm:h-12 select-none flex-shrink-0 transition-transform duration-200 hover:scale-105"
            >
              <img
                src={logo.src}
                alt="Partner logo"
                className="h-8 sm:h-9 md:h-10 w-auto max-w-[140px] sm:max-w-[160px] object-contain mix-blend-multiply"
                onError={(e) => {
                  if (logo.rawUrl && !e.currentTarget.dataset.fallbackTried) {
                    e.currentTarget.dataset.fallbackTried = "true";
                    e.currentTarget.src = logo.rawUrl.startsWith("/") ? logo.rawUrl : `/${logo.rawUrl}`;
                    return;
                  }
                  setFailed((prev) => ({ ...prev, [logo.id]: true }));
                }}
              />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}