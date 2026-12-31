import { useState, useEffect } from "react";
import { homeService } from "../../../services/Customer/homeService";

export default function SHOPBYBUDGETHorizontalPill({
  className = "",
  containerClassName = "w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12",
  bgClass = "bg-[#F7F6F2]",
  cardBgClass = "bg-white border border-[#DDE9E4]",
  kickerClass = "text-[#123B3A]",
  activeBtnClass = "bg-[#123B3A] text-white shadow-md",
  inactiveBtnClass = "bg-[#F7F6F2] hover:bg-[#DDE9E4] text-[#171B1B] border border-[#DDE9E4]/60",
  activeKickerClass = "text-[#C7A66A]",
  inactiveKickerClass = "text-[#707776] group-hover:text-[#123B3A]",
  ctaBtnClass = "bg-[#34745F] hover:bg-[#2C604F] text-white font-bold",
  activeTierTextClass = "text-[#123B3A]",
  activeSnapshotBgClass = "bg-[#F7F6F2] border border-[#DDE9E4]",
  onNavigateToCatalogue,
}) {
  const [tiersList, setTiersList] = useState([]);
  const [selectedTier, setSelectedTier] = useState(0);
  const [loading, setLoading] = useState(true);
  const [hasActiveBanner, setHasActiveBanner] = useState(false);
  const [headerConfig, setHeaderConfig] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      homeService.getBanners({ placement: "Shop By Investment Range", signal: controller.signal }),
      homeService.getBudgetTiers({ signal: controller.signal }),
    ])
      .then(([banners, data]) => {
        // If there is no active banner for "Shop By Investment Range", hide the section completely
        if (!Array.isArray(banners) || banners.length === 0 || !banners[0]) {
          setHasActiveBanner(false);
          return;
        }

        const b = banners[0];
        setHasActiveBanner(true);
        setHeaderConfig({
          campaign: b.campaign || "",
          title: b.title || "Shop By Investment Range",
          subtitle: b.subtitle || b.description || "",
          cta: b.ctaText || "",
          linkUrl: b.linkUrl || "/products",
        });

        if (Array.isArray(data) && data.length > 0) {
          const mapped = data.map((t, idx) => {
            const formattedTitle = (t.label || "").replace(/Rs\.?\s*/g, "₹");
            const priceTag = t.maxPrice ? `₹${t.minPrice} – ₹${t.maxPrice}` : `₹${t.minPrice}+`;
            return {
              id: t.id ?? idx,
              kicker: `Tier ${idx + 1} (${priceTag})`,
              title: formattedTitle,
              subtitle: `${t.productCount} pieces available`,
              tierCategory: `${formattedTitle} Selection (${t.productCount} pieces ready for dispatch)`,
              cta: `Browse ${formattedTitle} Tier`,
              image: t.imageUrl || t.image || '',
              alt: `${formattedTitle} selection`,
              minPrice: t.minPrice,
              maxPrice: t.maxPrice,
            };
          });
          setTiersList(mapped);
          setSelectedTier(mapped.length - 1);
        }
      })
      .catch((err) => {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          console.error("Failed to load budget tiers or banner:", err);
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  const active = tiersList[selectedTier] || tiersList[0];

  if (loading || !hasActiveBanner || tiersList.length === 0) return null;

  return (
    <section className={`w-full py-8 sm:py-10 ${bgClass} ${className}`}>
      <div className={containerClassName}>
        <div className={`${cardBgClass} rounded-3xl p-6 sm:p-8 lg:p-10 shadow-xs`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5 sm:mb-6">
            <div>
              {headerConfig?.campaign ? (
                <span className={`font-label-caps text-xs ${kickerClass} uppercase tracking-widest block mb-1 font-bold`}>
                  {headerConfig.campaign}
                </span>
              ) : null}
              <h3 className="font-headline-md text-2xl sm:text-3xl text-[#171B1B] font-bold">
                {headerConfig?.title || "Shop By Investment Range"}
              </h3>
            </div>
            {headerConfig?.subtitle ? (
              <span className="font-body-sm text-xs sm:text-sm text-[#707776]">
                {headerConfig.subtitle}
              </span>
            ) : null}
          </div>

          {/* Interaction Pill Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-5 sm:mb-6">
            {tiersList.map((t, idx) => {
              const isSelected = selectedTier === idx;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTier(idx)}
                  className={`py-5 px-4 rounded-2xl transition-all text-center flex flex-col items-center justify-center cursor-pointer bg-white border ${
                    isSelected
                      ? "border-[#123B3A] ring-2 ring-[#123B3A]/20 shadow-sm"
                      : "border-[#DDE9E4] hover:border-[#123B3A]/40 hover:shadow-2xs"
                  }`}
                >
                  <span
                    className={`text-[11px] uppercase tracking-wide mb-1.5 font-bold transition-colors ${
                      isSelected ? "text-[#123B3A]" : "text-[#707776]"
                    }`}
                  >
                    {t.kicker}
                  </span>
                  <span className="font-headline-sm text-lg sm:text-xl font-bold text-[#171B1B] leading-tight mb-2">
                    {t.title}
                  </span>
                  <span
                    className={`inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                      isSelected
                        ? "bg-[#123B3A] text-white"
                        : "bg-[#EAF1EF] text-[#2C604F]"
                    }`}
                  >
                    {t.subtitle}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Curated Snapshot For Selected Tier */}
          {active && (
            <div className={`${activeSnapshotBgClass} p-4 sm:p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6`}>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-white overflow-hidden shrink-0 shadow-xs border border-[#DDE9E4]">
                  <img
                    className="w-full h-full object-cover transition-all duration-300"
                    alt={active.alt}
                    src={active.image}
                  />
                </div>
                <div>
                  <div className={`font-label-caps text-[11px] ${activeTierTextClass} uppercase font-bold tracking-wider mb-0.5`}>
                    Active Tier Selection
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-[#171B1B]">
                    {active.tierCategory}
                  </div>
                </div>
              </div>
              <a
                className={`px-6 py-3 rounded-xl ${ctaBtnClass} font-label-caps text-xs uppercase tracking-wider font-bold whitespace-nowrap shadow-xs hover:shadow-md transition-all cursor-pointer`}
                href="#collection"
                onClick={(e) => {
                  e.preventDefault();
                  if (onNavigateToCatalogue) {
                    onNavigateToCatalogue({ minPrice: active.minPrice, maxPrice: active.maxPrice });
                  }
                }}
              >
                {active.cta}
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
