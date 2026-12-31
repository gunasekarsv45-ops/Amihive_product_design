import { useEffect, useState } from "react";
import { FiShield, FiAward, FiZap, FiCheckCircle, FiTruck, FiRotateCcw, FiCheck } from "react-icons/fi";
import { homeContentService } from "../../../services/Customer/homeContentService";
import { homeService } from "../../../services/Customer/homeService";

/*
 * Four Pillars of Material Integrity + trust bar.
 * Fully dynamic: fetches from GET /api/home/content?section=... and GET /api/home/banners.
 * No hardcoded default texts.
 */
const ICONS = {
  "shield": FiShield,
  "award": FiAward,
  "zap": FiZap,
  "check-circle": FiCheckCircle,
  "truck": FiTruck,
  "rotate-ccw": FiRotateCcw,
  "rotate": FiRotateCcw,
  "check": FiCheck,
};

const iconFor = (key, Fallback) => ICONS[String(key || "").trim().toLowerCase()] || Fallback;

const DEFAULT_PILLAR_PALETTES = [
  { icon: "bg-[#DDE9E4] text-[#123B3A]", tag: "text-[#123B3A]" },
  { icon: "bg-[#F2E9D8] text-[#C7A66A]", tag: "text-[#C7A66A]" },
  { icon: "bg-[#E8E2EE] text-[#123B3A]", tag: "text-[#123B3A]" },
  { icon: "bg-[#DCE8EE] text-[#123B3A]", tag: "text-[#707776]" },
];

export default function PRODUCTINTEGRITYTRIPTYCH({
  className = "",
  containerClassName = "w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12",
  bgClass = "bg-[#F7F6F2]",
  cardBgClass = "bg-white border border-[#DDE9E4] shadow-xs",
  kickerClass = "text-[#123B3A]",
  pillar1IconClass,
  pillar1TagClass,
  pillar2IconClass,
  pillar2TagClass,
  pillar3IconClass,
  pillar3TagClass,
  pillar4IconClass,
  pillar4TagClass,
  trustBarIconClass = "text-[#123B3A]",
  trustBarBgClass = "bg-white border border-[#DDE9E4] shadow-xs",
}) {
  const [heading, setHeading] = useState(null);
  const [pillars, setPillars] = useState([]);
  const [trustItems, setTrustItems] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    // 1. Fetch live heading from API (content API or banners API)
    homeContentService
      .getContent("integrity_heading", { signal })
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          setHeading(rows[0]);
        } else {
          homeService
            .getBanners({ placement: "Four Pillars of Material Integrity", signal })
            .then((banners) => {
              if (Array.isArray(banners) && banners.length > 0) {
                const b = banners[0];
                setHeading({
                  title: b.title || b.name,
                  tag: b.campaign,
                  description: b.subtitle,
                });
              }
            })
            .catch(() => {});
        }
      })
      .catch(() => {
        homeService
          .getBanners({ placement: "Four Pillars of Material Integrity", signal })
          .then((banners) => {
            if (Array.isArray(banners) && banners.length > 0) {
              const b = banners[0];
              setHeading({
                title: b.title || b.name,
                tag: b.campaign,
                description: b.subtitle,
              });
            }
          })
          .catch(() => {});
      });

    // 2. Fetch live pillars dynamically from API
    homeContentService
      .getContent("integrity_pillars", { signal })
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          setPillars(rows);
        } else {
          setPillars([]);
        }
      })
      .catch(() => {
        setPillars([]);
      });

    // 3. Fetch live trust bar dynamically from API
    homeContentService
      .getContent("trust_bar", { signal })
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          setTrustItems(rows);
        } else {
          setTrustItems([]);
        }
      })
      .catch(() => {
        setTrustItems([]);
      });

    return () => {
      controller.abort();
    };
  }, []);

  // Style set per pillar position (design only, not content)
  const pillarStyles = [
    { icon: pillar1IconClass || DEFAULT_PILLAR_PALETTES[0].icon, tag: pillar1TagClass || DEFAULT_PILLAR_PALETTES[0].tag },
    { icon: pillar2IconClass || DEFAULT_PILLAR_PALETTES[1].icon, tag: pillar2TagClass || DEFAULT_PILLAR_PALETTES[1].tag },
    { icon: pillar3IconClass || DEFAULT_PILLAR_PALETTES[2].icon, tag: pillar3TagClass || DEFAULT_PILLAR_PALETTES[2].tag },
    { icon: pillar4IconClass || DEFAULT_PILLAR_PALETTES[3].icon, tag: pillar4TagClass || DEFAULT_PILLAR_PALETTES[3].tag },
  ];

  const activePillars = pillars.filter((p) => p.active !== false);

  // If nothing returned from API or local storage, do not render static fallback
  if (!heading && activePillars.length === 0 && trustItems.length === 0) return null;

  return (
    <section className={`w-full pt-8 sm:pt-10 pb-6 ${bgClass} ${className}`}>
      <div className={containerClassName}>
        {heading && (
          <div className="border-b border-transparent pb-4 mb-6 sm:mb-8 text-center">
            {heading.tag && (
              <span className={`font-label-caps text-xs ${kickerClass} uppercase tracking-widest block mb-1 font-bold`}>
                {heading.tag}
              </span>
            )}
            <h2 className="font-headline-lg text-2xl sm:text-3xl lg:text-4xl text-[#171B1B] font-bold tracking-tight">
              {heading.title}
            </h2>
            {heading.description && (
              <p className="text-xs sm:text-sm text-[#707776] mt-1 max-w-xl mx-auto">
                {heading.description}
              </p>
            )}
          </div>
        )}

        {activePillars.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {activePillars.map((p, i) => {
              const style = pillarStyles[i % pillarStyles.length];
              const Icon = iconFor(p.icon, FiShield);
              return (
                <div
                  key={p.id || i}
                  className={`${cardBgClass} rounded-2xl p-5 sm:p-6 flex flex-col justify-between`}
                >
                  <div className={`w-12 h-12 rounded-xl ${style.icon} flex items-center justify-center mb-4 shadow-xs`}>
                    <Icon className="text-2xl" />
                  </div>
                  <div>
                    <h4 className="font-headline-sm text-base sm:text-lg text-[#171B1B] font-bold mb-1">
                      {p.title}
                    </h4>
                    {p.tag && (
                      <div className={`font-label-caps text-[11px] ${style.tag} uppercase tracking-wider mb-2 font-bold`}>
                        {p.tag}
                      </div>
                    )}
                    <p className="font-body-sm text-xs sm:text-sm text-[#707776] leading-relaxed">
                      {p.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Trust Bar */}
        {trustItems.length > 0 && (
          <div
            className={`mt-8 sm:mt-10 ${trustBarBgClass} rounded-2xl p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6`}
          >
            {trustItems.map((t, idx) => {
              const Icon = iconFor(t.icon, FiCheck);
              return (
                <div key={t.id || idx} className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#123B3A]/10 flex items-center justify-center shrink-0">
                    <Icon className={`${trustBarIconClass} text-xl`} />
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-[#171B1B]">{t.title}</div>
                    <div className="text-xs text-[#707776]">{t.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
