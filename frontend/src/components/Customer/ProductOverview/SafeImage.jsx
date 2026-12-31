import React, { useEffect, useState } from "react";

export default function SafeImage({
  sources = [],
  alt = "",
  className = "",
  fallbackIcon = "watch",
}) {
  const list = (Array.isArray(sources) ? sources : [sources]).filter(
    (s) => typeof s === "string" && s.trim()
  );
  const unique = [...new Set(list)];
  const key = unique.join("|");
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setIdx(0);
  }, [key]);

  if (idx >= unique.length) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-primary-container text-on-primary-container`}
      >
        <span className="material-symbols-outlined text-[48px] opacity-60">
          {fallbackIcon}
        </span>
      </div>
    );
  }

  return (
    <img
      key={unique[idx]}
      className={className}
      src={unique[idx]}
      alt={alt}
      loading="lazy"
      onError={() => setIdx((i) => i + 1)}
    />
  );
}