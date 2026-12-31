import { useState, useEffect } from "react";
import { homeContentService } from "../../../services/Customer/homeContentService";
import { getImageUrl } from "../../../services/auth/apiClient";

export default function WATCHMATERIALSTRIPTYCHConnected3({
  className = "",
  containerClassName = "w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12",
  bgClass = "bg-[#F7F6F2]",
  kickerClass = "text-[#123B3A]",
  cardBgClass = "bg-white border border-[#DDE9E4] shadow-xs",
  fieldTagClass = "bg-white/95 text-[#123B3A] border border-[#DDE9E4]",
  borderClass = "border-[#DDE9E4]",
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    homeContentService
      .getContent("material_spotlight", { signal: controller.signal })
      .then((data) => {
        if (Array.isArray(data)) setItems(data);
      })
      .catch((err) => {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          console.error("Failed to load material spotlight:", err);
        }
      })
      .finally(() => {
        setLoading(false);
      });
    return () => controller.abort();
  }, []);

  if (!loading && items.length === 0) return null;

  return (
    <section className={`w-full py-8 sm:py-10 ${bgClass} ${className}`} id="specification-triptych">
      <div className={containerClassName}>
        <div className="text-center max-w-xl mx-auto mb-6 sm:mb-8">
          <span className={`font-label-caps text-xs ${kickerClass} uppercase tracking-widest block mb-1 font-bold`}>
            Horological Anatomy
          </span>
          <h2 className="font-headline-lg text-2xl sm:text-3xl lg:text-4xl text-[#171B1B] mb-2 font-bold tracking-tight">
            Tolerances Without Compromise
          </h2>
          <p className="font-body-md text-xs sm:text-sm text-[#707776]">
            Every component sourced from verified artisanal ateliers, calibrated to resist the rigours of everyday heirloom ownership.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {items.map((item) => (
            <div key={item.id} className={`${cardBgClass} rounded-2xl overflow-hidden flex flex-col`}>
              <div className="w-full h-64 overflow-hidden relative bg-[#DDE9E4]">
                {item.imageUrl && (
                  <img
                    className="w-full h-full object-cover"
                    alt={item.title}
                    src={getImageUrl(item.imageUrl)}
                    loading="lazy"
                  />
                )}
                {item.tag && (
                  <div className={`absolute bottom-3 left-3 ${fieldTagClass} px-3 py-1 rounded-md font-label-caps text-[11px] font-bold shadow-xs`}>
                    {item.tag}
                  </div>
                )}
              </div>
              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-headline-sm text-base sm:text-lg text-[#171B1B] mb-2 font-bold">{item.title}</h3>
                  <p className="font-body-sm text-xs sm:text-sm text-[#707776] mb-4 leading-relaxed">{item.description}</p>
                </div>
                {(item.statOneLabel || item.statTwoLabel) && (
                  <div className={`pt-3 border-t ${borderClass} flex items-center justify-between text-[#707776] font-label-caps text-[11px] uppercase`}>
                    <span>{item.statOneLabel ? `${item.statOneLabel}: ${item.statOneValue}` : ""}</span>
                    <span>{item.statTwoLabel ? `${item.statTwoLabel}: ${item.statTwoValue}` : ""}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}