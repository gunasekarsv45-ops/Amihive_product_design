import { useState, useEffect } from "react";
import { FiTag, FiCheckCircle } from "react-icons/fi";
import { homeContentService } from "../../../services/Customer/homeContentService";
import { useCountdown, pad } from "../../../hooks/useCountdown";

const inr = (v) => `₹${Number(v).toLocaleString("en-IN")}`;

const savingsText = (offer) => {
  if (offer.discountType === "PERCENTAGE") return `${offer.discountValue}% off your order`;
  if (offer.discountType === "SHIPPING") return "Free shipping on your order";
  if (offer.discountValue) return `Flat ${inr(offer.discountValue)} off your order`;
  return null;
};

export default function VALUEDEALSECTIONDeepBlue({
  className = "",
  containerClassName = "w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12",
  bgClass = "bg-[#0056C3]",
  badgeClass = "bg-[#388E3C] text-white",
  checkColorClass = "text-[#388E3C]",
  btnClass = "bg-[#FD661D] hover:bg-[#a63b00] text-white",
  clockBoxClass = "bg-black/30",
  onNavigateToCatalogue,
}) {
  const [offer, setOffer] = useState(null);
  const [loading, setLoading] = useState(true);
  const countdown = useCountdown(offer?.endsAt, offer?.serverTime);

  useEffect(() => {
    const controller = new AbortController();

    homeContentService
      .getValueDeal({ signal: controller.signal })
      .then((deal) => setOffer(deal))
      .catch((err) => {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          console.error("Failed to load value deal:", err);
        }
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, []);

  // Still loading or no active offer (or it just ended): hide the whole section
  if (loading || !offer || countdown.expired) return null;

  const savings = savingsText(offer);

  const boxes = [
    { v: pad(countdown.days), l: "DAYS" },
    { v: pad(countdown.hours), l: "HRS" },
    { v: pad(countdown.minutes), l: "MIN" },
  ];

  return (
    <section className={`w-full py-8 sm:py-10 text-white overflow-hidden relative ${bgClass} ${className}`}>
      <div className="absolute inset-0 opacity-10 pointer-events-none flex items-center justify-center">
        <svg className="w-[900px] h-[900px] stroke-white fill-none" strokeWidth="1.5" viewBox="0 0 1000 1000">
          <circle cx="500" cy="500" r="450"></circle>
          <circle cx="500" cy="500" r="350"></circle>
          <circle cx="500" cy="500" r="250"></circle>
          <circle cx="500" cy="500" r="150"></circle>
          <path d="M 500,50 L 500,950 M 50,500 L 950,500"></path>
        </svg>
      </div>
      <div className={`${containerClassName} relative z-10`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7">
            <div className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full font-label-caps text-xs uppercase tracking-wider mb-3.5 font-bold ${badgeClass}`}>
              <FiTag className="text-[13px]" />
              {offer.title}
            </div>
            {offer.description && (
              <h2 className="font-headline-lg text-2xl sm:text-3xl lg:text-4xl text-white mb-2 font-bold tracking-tight">
                {offer.description}
              </h2>
            )}
            {offer.couponCode && (
              <p className="font-body-lg text-sm sm:text-base text-slate-100 max-w-xl mb-6 leading-relaxed">
                Apply voucher code "{offer.couponCode}" during checkout to claim your savings.
              </p>
            )}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              {savings && (
                <div className="flex items-center gap-2">
                  <FiCheckCircle className={`text-xl ${checkColorClass}`} />
                  <span className="font-body-sm text-xs sm:text-sm text-white font-medium">{savings}</span>
                </div>
              )}
              {offer.couponCode && (
                <div className="flex items-center gap-2">
                  <FiCheckCircle className={`text-xl ${checkColorClass}`} />
                  <span className="font-body-sm text-xs sm:text-sm text-white font-medium">
                    Code: <strong className="font-bold underline tracking-wider">{offer.couponCode}</strong>
                    {offer.minOrderValue ? ` (Min. Order ${inr(offer.minOrderValue)})` : ""}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row items-center justify-end gap-4">
            <div className="w-full sm:w-auto bg-white/10 backdrop-blur-md p-6 rounded-2xl text-center sm:text-left flex flex-col items-center sm:items-start border border-white/15 shadow-xl">
              <span className="font-label-caps text-[11px] text-slate-200 uppercase tracking-widest font-bold">
                Offer Closes In
              </span>
              <div className="flex items-center gap-2 my-3 text-white font-numeric-price text-lg font-bold">
                {boxes.map((b, i) => (
                  <div key={b.l} className="flex items-center gap-2">
                    {i > 0 && <span className="font-bold">:</span>}
                    <div className={`${clockBoxClass} px-3 py-1.5 rounded-lg flex flex-col items-center min-w-[50px]`}>
                      <span className="text-base sm:text-lg font-bold leading-tight">{b.v}</span>
                      <span className="text-[9px] block text-slate-300 font-label-caps uppercase tracking-wider">
                        {b.l}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <a
                className={`w-full mt-2 py-3 px-6 rounded-xl ${btnClass} font-label-caps text-xs uppercase tracking-wider text-center transition-all shadow-md active:scale-95 cursor-pointer font-bold`}
                href="#collection"
                onClick={(e) => {
                  if (onNavigateToCatalogue) {
                    e.preventDefault();
                    onNavigateToCatalogue();
                  }
                }}
              >
                Explore Value Curation
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}