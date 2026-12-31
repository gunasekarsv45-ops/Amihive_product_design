import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FiStar } from "react-icons/fi";
import { homeService } from "../../../services/Customer/homeService";
import { homeContentService } from "../../../services/Customer/homeContentService";

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const diffDays = Math.floor((new Date() - date) / (1000 * 60 * 60 * 24));
  if (isNaN(diffDays)) return "";
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  const weeks = Math.floor(diffDays / 7);
  if (weeks < 5) return `${weeks} week${weeks > 1 ? "s" : ""} ago`;
  const months = Math.floor(diffDays / 30);
  return `${months} month${months > 1 ? "s" : ""} ago`;
};

export default function ContinuousReviewsCarousel({
  title = "Real Collector Voices & Verified Reviews",
  subtitle = "Direct feedback from collectors who wear and preserve our pieces daily.",
  className = "",
  theme = "default",
}) {
  const reduceMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);
  const isPetrol = theme === "variant5" || theme === "petrol";
  const [reviewsList, setReviewsList] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    homeService
      .getReviews({ limit: 8, signal: controller.signal })
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setReviewsList(
            data.map((r) => ({
              id: r.id,
              userName: r.userName || "",
              userInitials: r.userInitials || (r.userName ? r.userName.charAt(0).toUpperCase() : ""),
              ratings: typeof r.rating === "number" ? r.rating : 0,
              productName: r.productName || "",
              reviewText: r.text || "",
              timeAgo: formatTimeAgo(r.createdAt),
            }))
          );
        }
      })
      .catch((err) => {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          console.error("Failed to load reviews:", err);
        }
      })
      .finally(() => setLoading(false));

    homeContentService
      .getReviewSummary({ signal: controller.signal })
      .then((s) => setSummary(s))
      .catch((err) => {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          console.error("Failed to load review summary:", err);
        }
      })
      .finally(() => {});

    return () => controller.abort();
  }, []);

  if (!loading && reviewsList.length === 0) return null;

  const carouselTrack = [...reviewsList, ...reviewsList];

  const c = isPetrol
    ? {
        section: "bg-[#F7F6F2] border-y border-[#DDE9E4]",
        dot: "bg-[#34745F]",
        kicker: "text-[#34745F]",
        title: "text-[#171B1B]",
        sub: "text-[#707776]",
        meta: "text-[#707776]",
        star: "text-[#C7A66A]",
        card: "border border-[#DDE9E4] hover:border-[#123B3A]",
        line: "border-[#DDE9E4]",
        avatar: "bg-[#123B3A] text-white",
        name: "text-[#171B1B]",
        pill: "bg-[#F2E9D8] border-[#C7A66A]/40 text-[#171B1B]",
        pillStar: "fill-[#C7A66A] text-[#C7A66A]",
        product: "text-[#123B3A]",
        body: "text-[#707776]",
      }
    : {
        section: "bg-[#fafbfc] border-y border-[#e3e6e6]",
        dot: "bg-[#067d62]",
        kicker: "text-[#067d62]",
        title: "text-[#0f1111]",
        sub: "text-[#565959]",
        meta: "text-[#565959]",
        star: "text-[#e07f00]",
        card: "border border-[#e3e6e6] hover:border-[#007185]",
        line: "border-[#f0f2f2]",
        avatar: "bg-[#131a2c] text-white",
        name: "text-[#0f1111]",
        pill: "bg-[#fff8e7] border-[#ffe082] text-[#e07f00]",
        pillStar: "fill-[#e07f00] text-[#e07f00]",
        product: "text-[#007185]",
        body: "text-[#565959]",
      };

  return (
    <section
      id="reviews"
      className={`w-full py-6 sm:py-8 ${c.section} overflow-hidden select-none ${className}`}
      aria-label="Customer Reviews Carousel"
    >
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 mb-4 sm:mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`inline-block w-2 h-2 rounded-full ${c.dot}`}></span>
            <span className={`text-[11px] font-bold uppercase tracking-wider ${c.kicker}`}>
              Verified Studio Provenance
            </span>
          </div>
          <h2 className={`font-poppins text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight ${c.title}`}>{title}</h2>
          <p className={`font-instrument text-xs sm:text-sm mt-0.5 max-w-xl ${c.sub}`}>{subtitle}</p>
        </div>

        {summary && summary.totalReviews > 0 && (
          <div className={`flex items-center gap-2 text-xs font-medium pt-1 sm:pt-0 ${c.meta}`}>
            <span className={`font-bold ${c.star}`}>★ {Number(summary.averageRating).toFixed(1)} out of 5</span>
            <span>•</span>
            <span>Based on {Number(summary.totalReviews).toLocaleString("en-IN")} published reviews</span>
          </div>
        )}
      </div>

      <div
        className="relative w-full overflow-hidden"
        style={{
          WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
          maskImage: "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
        }}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <motion.div
          className="flex items-stretch gap-4 sm:gap-5 cursor-grab active:cursor-grabbing py-2 w-max"
          animate={reduceMotion || isPaused ? {} : { x: ["0%", "-50%"] }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        >
          {carouselTrack.map((review, idx) => (
            <div
              key={`${review.id}-${idx}`}
              className={`w-[300px] sm:w-[350px] bg-white rounded-lg p-4 sm:p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between flex-shrink-0 ${c.card}`}
            >
              <div>
                <div className={`flex items-center justify-between gap-3 pb-2 border-b ${c.line}`}>
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 ${c.avatar}`}>
                      {review.userInitials}
                    </div>
                    <strong className={`text-xs sm:text-sm font-semibold truncate block ${c.name}`}>
                      {review.userName}
                    </strong>
                  </div>
                  <div className={`flex items-center gap-1 flex-shrink-0 px-2 py-0.5 rounded border ${c.pill}`}>
                    <span className="text-xs font-bold flex items-center gap-0.5">
                      <FiStar className={`${c.pillStar} text-[11px]`} />
                      {review.ratings.toFixed(1)}
                    </span>
                  </div>
                </div>

                {review.productName && (
                  <div className="pt-2.5 pb-2">
                    <span className={`text-[10px] uppercase font-bold tracking-wider block truncate ${c.product}`}>
                      {review.productName}
                    </span>
                  </div>
                )}

                <p className={`font-instrument text-xs leading-relaxed line-clamp-3 ${c.body}`}>
                  "{review.reviewText}"
                </p>
              </div>

              {review.timeAgo && (
                <div className={`pt-3 mt-3 border-t flex items-center justify-end text-[10px] ${c.line} ${c.meta}`}>
                  <span>{review.timeAgo}</span>
                </div>
              )}
            </div>
          ))}
        </motion.div>
      </div>

      <div className={`w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 mt-3 flex items-center justify-between text-[11px] ${c.meta}`}>
        <span>Hover over any review card to pause</span>
      </div>
    </section>
  );
}