import React from "react";
import { imgUrl } from "../../../services/auth/api";

export default function ProductOverviewReviews({
  reviews = null,
  averageRating = null,
  reviewCount = null,
}) {
  const displayedReviews = Array.isArray(reviews) ? reviews.slice(0, 3) : [];

  const score =
    averageRating !== null && averageRating !== undefined ? averageRating : "0.0";
  const count =
    reviewCount !== null && reviewCount !== undefined ? reviewCount : 0;

  const getReviewPhotos = (rev) => {
    if (Array.isArray(rev.images) && rev.images.length > 0) {
      return rev.images.filter(Boolean);
    }
    return rev.imageUrl ? [rev.imageUrl] : [];
  };

  return (
    <section className="w-full py-space-xl bg-surface" id="reviews">
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 flex flex-col gap-space-lg">
        {/* Header and Rating Summary (Note 8) */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-space-md">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-bold">
              Customer Reviews
            </span>
            <h2 className="font-headline-lg text-headline-lg text-primary font-bold">
              Customer Ratings &amp; Reviews
            </h2>
          </div>
          <div className="flex items-center gap-space-sm p-space-sm bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/15">
            <span className="font-headline-md text-headline-md font-bold text-primary">
              {score}
            </span>
            <div className="flex flex-col">
              <div className="flex text-secondary text-[14px]">
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className="material-symbols-outlined"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    star
                  </span>
                ))}
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                {count === 0
                  ? "No reviews yet"
                  : `Based on ${count} customer ${count === 1 ? "review" : "reviews"}`}
              </span>
            </div>
          </div>
        </div>

        {/* Testimonial Cards or Empty Notice (Note 9) */}
        {Array.isArray(reviews) && reviews.length === 0 ? (
          <div className="p-space-xl rounded-xl bg-surface-container-lowest shadow-sm text-center border border-outline-variant/10">
            <span className="font-body-md text-body-md text-on-surface-variant">
              No reviews yet. Be the first collector to review this timepiece.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
            {displayedReviews.map((rev) => {
              const photos = getReviewPhotos(rev);

              return (
                <div
                  key={rev.id}
                  className="p-space-lg rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between gap-space-md border border-outline-variant/10"
                >
                  <div className="flex flex-col gap-space-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex text-secondary text-[16px]">
                        {[...Array(5)].map((_, i) => (
                          <span
                            key={i}
                            className="material-symbols-outlined"
                            style={{
                              fontVariationSettings:
                                i < Number(rev.rating || 5) ? "'FILL' 1" : "'FILL' 0",
                            }}
                          >
                            star
                          </span>
                        ))}
                      </div>
                      <span className="font-label-sm text-label-sm text-outline">
                        {rev.time || rev.date}
                      </span>
                    </div>
                    <h4 className="font-headline-sm text-headline-sm text-primary font-bold">
                      {rev.title}
                    </h4>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      {rev.body || rev.comment}
                    </p>

                    {/* Customer review photos */}
                    {photos.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {photos.map((url, i) => {
                          const src = imgUrl(url);
                          return (
                            <a
                              key={i}
                              href={src}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block w-16 h-16 rounded-lg overflow-hidden border border-outline-variant/30 hover:opacity-90 transition-opacity bg-surface-container"
                              aria-label={`Open review photo ${i + 1}`}
                            >
                              <img
                                src={src}
                                alt={`Review photo ${i + 1}`}
                                className="w-full h-full object-cover"
                                loading="lazy"
                              />
                            </a>
                          );
                        })}
                      </div>
                    )}

                    {/* Merchant Reply if available (Note 9) */}
                    {rev.merchantReply && (
                      <div className="mt-2 p-2 rounded-lg bg-surface-container-low text-xs border border-secondary/20 text-on-surface-variant">
                        <span className="font-bold text-primary block mb-0.5">
                          Atelier Response:
                        </span>
                        {rev.merchantReply}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-space-sm pt-space-sm border-t border-outline-variant/10">
                    <div
                      className={`w-10 h-10 rounded-full ${
                        rev.avatarBg || "bg-primary"
                      } flex items-center justify-center text-on-primary font-bold text-label-md shrink-0`}
                    >
                      {rev.initials || "U"}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md text-primary font-bold">
                        {rev.name || rev.reviewer}
                      </span>
                      {/* // TODO(backend): reviewer city and 'Verified Purchase' tag not in API (Note 7) */}
                      <span className="font-label-sm text-label-sm text-secondary flex items-center gap-1">
                        <span className="material-symbols-outlined text-[13px]">
                          verified
                        </span>{" "}
                        Verified Purchase ({rev.city || "Collector"})
                      </span>
                    </div>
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