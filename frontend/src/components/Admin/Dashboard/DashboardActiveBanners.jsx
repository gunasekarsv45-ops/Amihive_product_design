import React from "react";
import { useNavigate } from "react-router-dom";
import ActiveBannersCard from "../Banners/ActiveBannersCard";

export default function DashboardActiveBanners({ items = [], onAction }) {
  const navigate = useNavigate();

  const handleAction = () => {
    if (onAction) {
      onAction();
    } else {
      navigate("/banners");
    }
  };

  return (
    <ActiveBannersCard
      items={items}
      actionLabel="View all"
      onAction={handleAction}
      className="min-[901px]:max-[1050px]:col-span-2 min-[1051px]:col-auto"
    />
  );
}
