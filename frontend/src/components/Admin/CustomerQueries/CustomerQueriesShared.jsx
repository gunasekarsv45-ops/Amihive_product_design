import React from "react";

export const CATEGORY_OPTIONS = [
  "All Categories",
  "Order Tracking & Delivery",
  "7-Day Vault Return Request",
  "Movement Warranty & Service",
  "Certificate & Provenance",
  "Bespoke Horology Commission",
  "General Enquiry",
];

export const STATUS_OPTIONS = [
  "All Statuses",
  "Open",
  "In Progress",
  "Resolved",
  "Closed",
];

export const PRIORITY_OPTIONS = [
  "All Priorities",
  "Urgent",
  "High",
  "Medium",
  "Low",
];

export const STAFF_CHOICES = [
  "Unassigned",
  "Watchmaker Concierge",
  "Master Horologist Dave",
  "Concierge Lead Sarah",
  "Vault Inspection Desk",
  "Support Supervisor",
];

export const CANNED_REPLIES = [
  {
    title: "Order Dispatch & Armoured Courier",
    text: "Dear Patron, thank you for reaching out. Your order manifest has been dispatched via armoured logistics. Transit takes 24 to 48 hours with OTP authentication required upon handover.",
    nextStatus: "IN_PROGRESS",
  },
  {
    title: "Movement Warranty Inspection",
    text: "Dear Patron, our atelier provides complimentary insured transit for warranty calibre timing regulation. We have initiated a courier pickup manifest for your address.",
    nextStatus: "IN_PROGRESS",
  },
  {
    title: "7-Day Vault Return Authorized",
    text: "Dear Patron, your 7-day vault return inspection has been authorized. A sealed, tamper-evident courier pack is scheduled for pickup. Refund will be credited promptly upon calibre verification.",
    nextStatus: "RESOLVED",
  },
  {
    title: "Bespoke Horology Consultation",
    text: "Dear Patron, our master watchmakers are delighted by your bespoke commission interest. Our concierge director will reach out via phone/email to discuss technical blueprints and material selections.",
    nextStatus: "IN_PROGRESS",
  },
  {
    title: "Certificate of Provenance & Archive",
    text: "Dear Patron, the cryptographic certificate of origin and timing calibration sheet have been reissued and dispatched to your email address in tamper-evident digital folio.",
    nextStatus: "RESOLVED",
  },
];

export const getCustomerQueryStatusBadgeClass = (status = "") => {
  const s = String(status || "").toLowerCase().replace(/[\s_-]+/g, "");
  if (s === "resolved" || s === "closedresolved") {
    return "bg-[#e6f6ec] text-[#0b6b1d]";
  }
  if (s === "open" || s === "pending" || s === "new") {
    return "bg-[#fff0dd] text-[#fd661d]";
  }
  if (s === "inprogress" || s === "processing" || s === "active") {
    return "bg-[#e8f0fe] text-[#0056c3]";
  }
  if (s === "closed" || s === "cancelled") {
    return "bg-[#fde8e8] text-[#d32f2f]";
  }
  return "bg-[#ededf8] text-[#191b23]";
};

export function StatusPill({ status }) {
  const norm = String(status || "").toLowerCase().replace(/[\s-]+/g, "_");
  const badgeClass = getCustomerQueryStatusBadgeClass(status);

  const display =
    norm === "in_progress"
      ? "In Progress"
      : norm === "open"
      ? "Open"
      : norm === "resolved"
      ? "Resolved"
      : norm === "closed"
      ? "Closed"
      : status || "Open";

  return (
    <span
      className={`inline-flex items-center justify-center px-3 h-6 rounded-full text-[11px] font-extrabold whitespace-nowrap leading-none ${badgeClass}`}
    >
      {display}
    </span>
  );
}

export const getPriorityBadgeClass = (priority = "") => {
  const p = String(priority || "").toLowerCase();
  if (p === "urgent") {
    return "bg-[#fde8e8] text-[#d32f2f]";
  }
  if (p === "high") {
    return "bg-[#fff0dd] text-[#fd661d]";
  }
  if (p === "medium") {
    return "bg-[#e8f0fe] text-[#0056c3]";
  }
  if (p === "low") {
    return "bg-[#ededf8] text-[#424753]";
  }
  return "bg-[#ededf8] text-[#191b23]";
};

export function PriorityPill({ priority }) {
  const badgeClass = getPriorityBadgeClass(priority);
  const norm = String(priority || "").toLowerCase();
  const display =
    norm === "urgent"
      ? "Urgent"
      : norm === "high"
      ? "High"
      : norm === "medium"
      ? "Medium"
      : norm === "low"
      ? "Low"
      : priority || "Medium";

  return (
    <span
      className={`inline-flex items-center justify-center px-3 h-6 rounded-full text-[11px] font-extrabold whitespace-nowrap leading-none ${badgeClass}`}
    >
      {display}
    </span>
  );
}

export function CategoryPill({ category }) {
  return (
    <span className="inline-block px-2.5 py-1 rounded-md text-[11.5px] font-medium bg-[#f3f4f6] text-[#191b23] border border-[#e5e7eb] whitespace-nowrap">
      {category || "General Enquiry"}
    </span>
  );
}

export function formatQueryDate(dateStr) {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);
    return d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return String(dateStr);
  }
}

export function getInitials(name) {
  if (!name || typeof name !== "string") return "PT";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatRelativeTime(dateStr) {
  if (!dateStr) return "Recently";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "Recently";
    const now = new Date();
    const diffMs = now - d;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return "Recently";
  }
}
