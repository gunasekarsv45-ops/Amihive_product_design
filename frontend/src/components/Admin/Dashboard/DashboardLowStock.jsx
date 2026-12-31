import React from "react";
import { useNavigate } from "react-router-dom";
import LowStockCard from "./LowStockCard";

export default function DashboardLowStock({ items = [], onAction }) {
  const navigate = useNavigate();

  const handleAction = () => {
    if (onAction) {
      onAction();
    } else {
      navigate("/inventory", {
        state: { status: "Low Stock", tab: "Low Stock" },
      });
    }
  };

  return (
    <LowStockCard
      items={items}
      actionLabel="View all"
      onAction={handleAction}
    />
  );
}
