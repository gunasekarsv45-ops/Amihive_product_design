import React from "react";
import ActiveBannersCard from "./ActiveBannersCard";
import DashboardListCard from "../Universal/DashboardListCard";

export default function BannersBottomGrid({
  banners = [],
  updates = [],
  notes = [],
  loading = false,
  onOpenPreviewsModal = () => {},
  onOpenUpdatesModal = () => {},
  onOpenNotesModal = () => {},
}) {
  const activeItems = Array.isArray(banners)
    ? banners.filter((b) => b.status === "Active")
    : [];

  return (
    <section className="grid grid-cols-3 max-[1200px]:grid-cols-1 gap-3.5 max-md:gap-3 mt-4">
      <ActiveBannersCard
        title="Active Banner Previews"
        items={activeItems}
        loading={loading}
        actionLabel={activeItems.length > 0 ? "View all" : undefined}
        onAction={onOpenPreviewsModal}
      />

      <DashboardListCard
        title="Recent Banner Updates"
        actionLabel={updates.length > 0 ? "View all" : undefined}
        onAction={onOpenUpdatesModal}
        loading={loading}
        emptyMessage="No recent banner updates"
        items={updates.map((u) => ({
          id: u.id,
          icon: u.icon,
          iconStyle: u.tone,
          title: u.title,
          subtitle: u.text,
          value: u.date ? `${u.date} · ${u.time || ""}` : "",
          valueStyle: { fontSize: "11px", fontWeight: 600, color: "var(--admin-muted)" },
        }))}
      />

      <DashboardListCard
        title="Optimization Notes"
        actionLabel={notes.length > 0 ? "View all" : undefined}
        onAction={onOpenNotesModal}
        loading={loading}
        emptyMessage="No optimization notes logged"
        items={notes.map((n) => ({
          id: n.id,
          icon: n.icon,
          iconStyle: n.tone,
          title: n.title,
          subtitle: n.author ? `${n.date || ""} · By ${n.author}` : n.text || "",
        }))}
      />
    </section>
  );
}
