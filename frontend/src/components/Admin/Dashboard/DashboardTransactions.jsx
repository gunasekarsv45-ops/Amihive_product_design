import React from "react";
import { useNavigate } from "react-router-dom";
import DashboardListCard from "../Universal/DashboardListCard";
import { FiTrendingUp, FiClock, FiRotateCcw } from "react-icons/fi";

export default function DashboardTransactions({
  items = [],
  onAction,
}) {
  const navigate = useNavigate();

  const formattedItems = (items || []).map(([r, d, a, s]) => ({
    id: r,
    icon:
      s === "Success"
        ? FiTrendingUp
        : s === "Pending"
        ? FiClock
        : FiRotateCcw,
    iconStyle: (s || "").toLowerCase(),
    title: r,
    subtitle: d,
    value: a,
    status: s,
    statusType: (s || "").toLowerCase(),
  }));

  const handleAction = () => {
    if (onAction) {
      onAction();
    } else {
      navigate("/payments");
    }
  };

  return (
    <DashboardListCard
      title="Recent Transactions"
      items={formattedItems}
      actionLabel="View all"
      onAction={handleAction}
      className="min-[1051px]:max-[1300px]:col-span-2 min-[1301px]:col-auto"
      emptyMessage="No recent transactions"
    />
  );
}
