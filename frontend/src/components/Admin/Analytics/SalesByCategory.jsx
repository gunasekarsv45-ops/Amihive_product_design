import React from "react";
import DonutOverviewCard from "./DonutOverviewCard";

export default function SalesByCategory({
  items = [],
  centerValue = "₹0",
  loading = false,
  onViewAll,
}) {
  return (
    <DonutOverviewCard
      title="Sales by Category"
      donutClass="sales-donut"
      centerLabel="Total Sales"
      centerValue={centerValue}
      items={items}
      loading={loading}
      onViewAll={onViewAll}
      emptyMessage="No category sales recorded yet"
    />
  );
}
