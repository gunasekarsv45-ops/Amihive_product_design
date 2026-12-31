import React from "react";
import KpiCard from "../Universal/KpiCard";
import { defaultBannerKpis } from "./BannersShared";

export default function BannersKpis({ kpis = defaultBannerKpis, loading = false }) {
  const count = kpis.length;
  const gridCols =
    count === 6
      ? "grid-cols-2 min-[641px]:grid-cols-3 min-[1280px]:grid-cols-6"
      : count === 5
      ? "grid-cols-2 min-[641px]:grid-cols-3 min-[1280px]:grid-cols-5"
      : count === 4
      ? "grid-cols-2 min-[641px]:grid-cols-2 min-[1024px]:grid-cols-4"
      : "grid-cols-2 min-[641px]:grid-cols-3 min-[1280px]:grid-cols-6";

  return (
    <section className={`grid ${gridCols} gap-3 max-md:gap-2 mb-[18px] max-md:mb-3.5`}>
      {kpis.map((x) => (
        <KpiCard key={x[0]} item={x} loading={loading} />
      ))}
    </section>
  );
}
