import React from "react";
import DonutOverviewCard from "./DonutOverviewCard";

export default function TrafficOverview({
  items = [],
  centerValue = "0",
  loading = false,
  onViewAll,
  className = "",
}) {
  return (
    <DonutOverviewCard
      title="Traffic Overview"
      donutClass="traffic-donut"
      centerLabel="Total Sessions"
      centerValue={centerValue}
      items={items}
      loading={loading}
      onViewAll={onViewAll}
      className={`min-[769px]:max-[1420px]:col-span-2 ${className}`}
      emptyMessage="No traffic sessions recorded yet"
    />
  );
}
