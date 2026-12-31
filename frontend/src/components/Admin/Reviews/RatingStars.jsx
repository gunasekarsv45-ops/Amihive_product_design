import React from "react";

export default function RatingStars({ rating, compact = false }) {
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((value) => (
        <span
          key={value}
          className={`leading-none select-none ${
            value > rating ? "text-[#dfe3ea]" : "text-[#f5a000]"
          } ${compact ? "text-[11px]" : "text-sm"}`}
        >
          ★
        </span>
      ))}
    </div>
  );
}
