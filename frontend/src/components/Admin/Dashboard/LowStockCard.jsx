import React from "react";
import DashboardListCard from "../Universal/DashboardListCard";

export default function LowStockCard({
  title = "Low Stock Items",
  items = [],
  onItemClick,
  actionLabel,
  onAction,
  onRestock,
  className = "",
  loading = false,
}) {
  const sourceItems = items || [];

  const formattedItems = sourceItems.map((item, index) => {
    if (Array.isArray(item)) {
      const [name, sku, count] = item;
      return {
        id: sku || index,
        iconText: String(index + 1).padStart(2, "0"),
        title: name,
        subtitle: `SKU: ${sku}`,
        value: `${count} left`,
        valueStyle: { color: "var(--admin-red, #D32F2F)", fontWeight: 700 },
      };
    }
    if (item && typeof item === "object") {
      const count = item.available !== undefined ? item.available : item.inventory !== undefined ? item.inventory : item.value;
      return {
        id: item.id || item.sku || index,
        iconText: String(index + 1).padStart(2, "0"),
        title: item.product || item.name || item.title || "Product",
        subtitle: item.sku ? `SKU: ${item.sku}` : item.subtitle || "",
        value: typeof count === "number" ? `${count} left` : count,
        valueStyle: { color: "var(--admin-red, #D32F2F)", fontWeight: 700 },
      };
    }
    return item;
  });

  return (
    <DashboardListCard
      title={title}
      items={formattedItems}
      loading={loading}
      onItemClick={onItemClick}
      actionLabel={actionLabel}
      onAction={onAction || onRestock}
      className={className}
      emptyMessage="No low stock items"
    />
  );
}
