import React from "react";
import KpiCard from "../Universal/KpiCard";
import { defaultSegmentKpis } from "./SegmentsShared";

export default function SegmentsKpis({ kpis = defaultSegmentKpis, loading = false }) {
  return (
    <section className="grid grid-cols-5 max-[1250px]:grid-cols-3 max-[650px]:grid-cols-2 gap-3.5 max-[650px]:gap-2 mb-5 max-[650px]:mb-3.5 [&>*:last-child:nth-child(odd)]:max-[650px]:col-span-full">
      {kpis.map((x) => (
        <KpiCard key={x[0]} item={x} loading={loading} />
      ))}
    </section>
  );
}
