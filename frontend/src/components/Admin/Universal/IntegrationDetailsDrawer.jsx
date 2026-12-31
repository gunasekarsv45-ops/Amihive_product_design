import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiX,
  FiEye,
  FiEyeOff,
  FiCopy,
  FiPlay,
  FiChevronDown,
  FiCheckCircle,
  FiAlertTriangle,
  FiClock,
  FiShoppingBag,
  FiCreditCard,
  FiTruck,
  FiMail,
  FiMessageSquare,
  FiBarChart2,
  FiSearch,
  FiUser,
  FiShield,
  FiTag,
  FiPackage,
  FiLayers,
  FiImage,
  FiStar,
  FiRotateCcw,
} from "react-icons/fi";

const drawerCss = "";

function DefaultBrandIcon({ brand, item }) {
  if (brand) {
    switch (brand) {
      case "shopify":
        return <FiShoppingBag color="#95bf47" />;
      case "stripe":
        return <FiCreditCard color="#635bff" />;
      case "shiprocket":
        return <FiTruck color="#ff6b00" />;
      case "klaviyo":
        return <FiMail color="#222222" />;
      case "intercom":
        return <FiMessageSquare color="#1f8ded" />;
      case "ga4":
        return <FiBarChart2 color="#f9ab00" />;
      case "meta":
        return <FiSearch color="#0081fb" />;
      default:
        return <FiShoppingBag color="#0056c3" />;
    }
  }

  if (item?.reason || item?.order || String(item?.id || "").startsWith("#RTN")) return <FiRotateCcw color="#0056c3" />;
  if (item?.rating !== undefined || item?.reviewer) return <FiStar color="#f5a000" />;
  if (item?.placement || item?.image !== undefined) return <FiImage color="#fd661d" />;
  if (item?.code || item?.discount !== undefined) return <FiTag color="#fd661d" />;
  if (item?.sku || item?.available !== undefined || item?.warehouse) return <FiPackage color="#0056c3" />;
  if (item?.email || item?.phone || item?.role || item?.segment) return <FiUser color="#0056c3" />;
  if (item?.criteria || item?.share || item?.growth) return <FiLayers color="#7c4dff" />;
  if (item?.permissions) return <FiShield color="#0056c3" />;
  if (item?.amount || item?.gateway) return <FiCreditCard color="#0b6b1d" />;
  if (item?.customers !== undefined) return <FiLayers color="#7c4dff" />;
  if (String(item?.id || "").startsWith("#AMH") || item?.payment || item?.shipping) return <FiShoppingBag color="#0056c3" />;

  return <FiShoppingBag color="#0056c3" />;
}

function DefaultStatusBadge({ status }) {
  if (!status || status === "-") return null;

  let Icon = FiCheckCircle;
  let bg = "#def6e5";
  let color = "#138a42";

  const lower = String(status).toLowerCase();

  if (
    lower.includes("active") ||
    lower.includes("connected") ||
    lower.includes("success") ||
    lower.includes("in stock") ||
    lower.includes("in-stock") ||
    lower.includes("published") ||
    lower.includes("approved") ||
    lower.includes("delivered") ||
    lower.includes("paid") ||
    lower.includes("refunded") ||
    lower.includes("vip") ||
    lower.includes("repeat")
  ) {
    Icon = FiCheckCircle;
    bg = "#def6e5";
    color = "#138a42";
  } else if (
    lower.includes("sync") ||
    lower.includes("pending") ||
    lower.includes("processing") ||
    lower.includes("pickup") ||
    lower.includes("received") ||
    lower.includes("scheduled") ||
    lower.includes("low stock") ||
    lower.includes("low-stock") ||
    lower.includes("new") ||
    lower.includes("requested")
  ) {
    Icon = FiClock;
    bg = "#fff0d8";
    color = "#d66c00";
  } else if (
    lower.includes("error") ||
    lower.includes("fail") ||
    lower.includes("out of stock") ||
    lower.includes("out-of-stock") ||
    lower.includes("flagged") ||
    lower.includes("rejected") ||
    lower.includes("cancelled") ||
    lower.includes("archived")
  ) {
    Icon = FiAlertTriangle;
    bg = "#ffe8eb";
    color = "#D32F2F";
  } else if (
    lower.includes("pause") ||
    lower.includes("inactive") ||
    lower.includes("draft") ||
    lower.includes("custom") ||
    lower.includes("system") ||
    lower.includes("shipped")
  ) {
    Icon = FiClock;
    bg = "#efe8ff";
    color = "#704fd0";
  }

  return (
    <span
      className="status-badge"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "3px 10px",
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 800,
        background: bg,
        color: color,
      }}
    >
      <Icon size={12} />
      {status}
    </span>
  );
}

function DetailRow({ label, children }) {
  if (children === undefined || children === null || children === "") return null;
  return (
    <div className="grid grid-cols-[120px_minmax(0,1fr)] gap-2.5 items-start">
      <span className="text-[#5a6680] text-[11.5px] font-semibold">{label}</span>
      <div className="text-[#26324d] text-[11.5px] leading-[1.5] break-words overflow-wrap-break-word min-w-0 font-medium">{children}</div>
    </div>
  );
}

export default function IntegrationDetailsDrawer({
  integration,
  item,
  title = "Details",
  editLabel: customEditLabel,
  onClose,
  onEdit,
  onUpdatePayment,
  onTest,
  onToast,
  BrandIconComponent,
  StatusComponent,
  extraRows,
}) {
  const [showApi, setShowApi] = useState(false);
  const [testMenuOpen, setTestMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= 980 : false
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 980);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const targetItem = integration || item;
  if (!targetItem) return null;

  const isBanner = Boolean(
    targetItem.placement ||
    title === "Banner Details" ||
    (typeof targetItem.id === "string" && targetItem.id.startsWith("BNR-"))
  );

  const bannerPlacementName = targetItem.placement;

  const itemName = isBanner && bannerPlacementName
    ? bannerPlacementName
    : (
        targetItem.name ||
        targetItem.product ||
        targetItem.code ||
        targetItem.title ||
        targetItem.reviewer ||
        targetItem.id ||
        "Details"
      );

  const itemSubtitle = isBanner
    ? (targetItem.subtitle || (targetItem.campaign ? `Campaign: ${targetItem.campaign}` : (targetItem.id ? `ID: ${targetItem.id}` : "")))
    : (
        targetItem.subtitle ||
        targetItem.sku ||
        targetItem.customer ||
        targetItem.email ||
        targetItem.category ||
        targetItem.role ||
        targetItem.placement ||
        targetItem.discount ||
        ""
      );

  const itemDescription =
    targetItem.description ||
    targetItem.text ||
    targetItem.summary ||
    targetItem.review ||
    "";

  const itemStatus = targetItem.status;

  const masked = targetItem.apiKey
    ? targetItem.apiKey.replace(/.(?=.{4})/g, "•")
    : "••••••••••••••••";
  const BrandIcon = BrandIconComponent || DefaultBrandIcon;
  const StatusBadge = StatusComponent || DefaultStatusBadge;

  const editLabel =
    customEditLabel ||
    (targetItem.sku
      ? "Adjust / Edit Stock"
      : targetItem.reason || targetItem.order || String(targetItem.id || "").startsWith("#RTN")
      ? "Update Return Status"
      : String(targetItem.id || "").startsWith("#AMH") || targetItem.payment || targetItem.shipping
      ? "Update Order Status"
      : targetItem.code
      ? "Edit Coupon"
      : targetItem.rating !== undefined
      ? "Reply / Edit"
      : targetItem.placement
      ? "Edit Banner"
      : targetItem.criteria
      ? "Edit Segment"
      : "Edit Configuration");

  const drawerContent = (
    <div className="contents max-[980px]:flex max-[980px]:fixed max-[980px]:inset-0 max-[980px]:bg-[#191b23]/55 max-[980px]:backdrop-blur-[4px] max-[980px]:z-[9999] max-[980px]:items-center max-[980px]:justify-center max-[980px]:p-4 max-[980px]:box-border" onClick={onClose}>
      <aside className="bg-white border border-[#dfe4ef] rounded-xl shadow-[0_4px_14px_rgba(25,35,70,0.055)] p-5 min-h-[480px] flex flex-col box-border font-['Manrope',Inter,system-ui,-apple-system,sans-serif] text-[#10172f] relative z-10 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden max-[980px]:relative max-[980px]:w-[min(520px,100%)] max-[980px]:max-h-[88vh] max-[980px]:overflow-y-auto max-[980px]:shadow-[0_20px_60px_rgba(0,0,0,0.25)] max-[980px]:rounded-[14px] max-[980px]:animate-[modalPop_0.22s_cubic-bezier(0.16,1,0.3,1)_forwards]" onClick={(e) => e.stopPropagation()}>
        
        <div className="flex items-center justify-between gap-2.5">
        <div>
          <h3 className="m-0 text-[15px] font-extrabold text-[#10172f] tracking-[-0.01em]">
            {isBanner && bannerPlacementName
              ? `${bannerPlacementName} Details`
              : targetItem.name
              ? `${targetItem.name} Details`
              : title}
          </h3>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <StatusBadge status={itemStatus} />
          {onClose && (
            <button
              className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] grid place-items-center cursor-pointer shrink-0 transition-colors duration-180"
              type="button"
              onClick={onClose}
              title="Close details"
              aria-label="Close details"
            >
              <FiX size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="mt-[18px] flex items-center gap-3.5 p-[14px_16px] bg-[#f8fafe] border border-[#edf0f6] rounded-xl">
        <span className="w-[52px] h-[52px] shrink-0 rounded-xl grid place-items-center bg-white border border-[#dfe4ef] shadow-[0_4px_12px_rgba(16,24,40,0.06)] p-0 overflow-hidden text-[24px] [&>svg]:w-[26px] [&>svg]:h-[26px] [&>svg]:text-[26px] [&>svg]:block [&>svg]:m-auto">
          <BrandIcon brand={targetItem.brand} item={targetItem} />
        </span>
        <div style={{ minWidth: 0, flex: 1 }}>
          <strong className="block text-[15px] font-extrabold text-[#10172f] leading-[1.25]">{itemName}</strong>
          {itemSubtitle && <span className="block mt-[3px] text-[#667085] text-[11.5px] font-medium leading-[1.3]">{itemSubtitle}</span>}
        </div>
      </div>

      <div className="mt-[18px] grid gap-[11px] flex-1">
        {itemDescription && (
          <DetailRow label={targetItem.rating !== undefined ? "Review Text" : "Description"}>
            {itemDescription}
          </DetailRow>
        )}

        {/* Product / Inventory Specific Fields */}
        {targetItem.sku && (
          <DetailRow label="SKU">
            <code style={{ background: "#f3f5fb", padding: "2px 6px", borderRadius: 4, fontWeight: 700 }}>
              {targetItem.sku}
            </code>
          </DetailRow>
        )}
        {targetItem.category && <DetailRow label="Category">{targetItem.category}</DetailRow>}
        {targetItem.brand && <DetailRow label="Brand">{targetItem.brand}</DetailRow>}
        {targetItem.brandVariant && (
          <DetailRow label="Brand Variant">
            <span style={{ background: "#fef3c7", color: "#92400e", border: "1px solid #fde68a", padding: "2px 8px", borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
              {targetItem.brandVariant}
            </span>
          </DetailRow>
        )}
        {targetItem.colors && targetItem.colors.length > 0 && (
          <DetailRow label="Available Colors">
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              {targetItem.colors.map((c, i) => (
                <span
                  key={i}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "3px 8px",
                    borderRadius: 999,
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    fontSize: 11,
                    fontWeight: 600
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      backgroundColor: typeof c === "string" ? c : c.hex,
                      border: "1px solid rgba(0,0,0,0.15)"
                    }}
                  />
                  {typeof c === "string" ? c : c.name}
                </span>
              ))}
            </div>
          </DetailRow>
        )}
        {targetItem.sizes && targetItem.sizes.length > 0 && (
          <DetailRow label="Sizes / Options">
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {targetItem.sizes.map((sz, i) => (
                <span
                  key={i}
                  style={{
                    padding: "2px 8px",
                    borderRadius: 6,
                    background: "#f1f5f9",
                    border: "1px solid #cbd5e1",
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#334155"
                  }}
                >
                  {sz}
                </span>
              ))}
            </div>
          </DetailRow>
        )}
        {targetItem.variants && targetItem.variants.length > 0 && (
          <DetailRow label="Variant Breakdown">
            <div style={{ width: "100%", overflowX: "auto", marginTop: 4 }}>
              <table style={{ width: "100%", fontSize: 11, borderCollapse: "collapse", border: "1px solid #e2e8f0" }}>
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    <th style={{ padding: "4px 8px", textAlign: "left", borderBottom: "1px solid #e2e8f0", fontSize: 10 }}>Variant</th>
                    <th style={{ padding: "4px 8px", textAlign: "left", borderBottom: "1px solid #e2e8f0", fontSize: 10 }}>SKU</th>
                    <th style={{ padding: "4px 8px", textAlign: "right", borderBottom: "1px solid #e2e8f0", fontSize: 10 }}>Stock</th>
                    <th style={{ padding: "4px 8px", textAlign: "right", borderBottom: "1px solid #e2e8f0", fontSize: 10 }}>Price</th>
                  </tr>
                </thead>
                <tbody>
                  {targetItem.variants.map((v, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "4px 8px", fontWeight: 600 }}>{v.name}</td>
                      <td style={{ padding: "4px 8px", color: "#64748b" }}>{v.sku || "-"}</td>
                      <td style={{ padding: "4px 8px", textAlign: "right", fontWeight: 700 }}>{v.stock}</td>
                      <td style={{ padding: "4px 8px", textAlign: "right" }}>₹{v.price ? Number(v.price).toLocaleString("en-IN") : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DetailRow>
        )}
        {targetItem.variant && <DetailRow label="Catalog Route">{targetItem.variant}</DetailRow>}
        {targetItem.price !== undefined && (
          <DetailRow label="Unit Price">
            <strong style={{ color: "#191b23", fontSize: 13 }}>
              ₹{typeof targetItem.price === "number" ? targetItem.price.toLocaleString("en-IN") : targetItem.price}
            </strong>
          </DetailRow>
        )}
        {targetItem.available !== undefined && (
          <DetailRow label="Available Stock">
            <strong
              style={{
                color:
                  targetItem.available <= 0
                    ? "#e5484d"
                    : targetItem.available <= (targetItem.reorder || 10)
                    ? "#d66c00"
                    : "#138a42",
              }}
            >
              {targetItem.available} units
            </strong>
          </DetailRow>
        )}
        {targetItem.reserved !== undefined && (
          <DetailRow label="Reserved Units">{targetItem.reserved} units</DetailRow>
        )}
        {targetItem.incoming !== undefined && (
          <DetailRow label="Incoming Stock">{targetItem.incoming} units</DetailRow>
        )}
        {targetItem.reorder !== undefined && (
          <DetailRow label="Reorder Level">{targetItem.reorder} units</DetailRow>
        )}
        {targetItem.warehouse && <DetailRow label="Warehouse">{targetItem.warehouse}</DetailRow>}
        {targetItem.supplier && <DetailRow label="Supplier">{targetItem.supplier}</DetailRow>}
        {targetItem.tags && targetItem.tags.length > 0 && (
          <DetailRow label="Product Tags">
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {targetItem.tags.map((t) => (
                <span className="badge-pill" key={t}>{t}</span>
              ))}
            </div>
          </DetailRow>
        )}
        {targetItem.updated && <DetailRow label="Last Updated">{targetItem.updated}</DetailRow>}

        {/* Customer Specific Fields */}
        {targetItem.email && <DetailRow label="Email Address">{targetItem.email}</DetailRow>}
        {targetItem.phone && <DetailRow label="Phone Number">{targetItem.phone}</DetailRow>}
        {targetItem.segment && (
          <DetailRow label="Segment">
            <span className="badge-pill">{targetItem.segment}</span>
          </DetailRow>
        )}
        {targetItem.spent !== undefined && <DetailRow label="Total Spent">{targetItem.spent}</DetailRow>}
        {targetItem.orders !== undefined && (
          <DetailRow label="Total Orders">{targetItem.orders} orders</DetailRow>
        )}
        {targetItem.joined && <DetailRow label="Joined Date">{targetItem.joined}</DetailRow>}
        {targetItem.last && <DetailRow label="Last Order">{targetItem.last}</DetailRow>}

        {/* Segment Specific Fields */}
        {targetItem.type && (
          <DetailRow label="Segment Type">
            <span className="badge-pill">{targetItem.type}</span>
          </DetailRow>
        )}
        {targetItem.customers !== undefined && (
          <DetailRow label="Total Customers">
            {targetItem.customers.toLocaleString("en-IN")} customers
          </DetailRow>
        )}
        {targetItem.share && <DetailRow label="Audience Share">{targetItem.share}</DetailRow>}
        {targetItem.criteria && <DetailRow label="Criteria">{targetItem.criteria}</DetailRow>}
        {targetItem.growth && <DetailRow label="Growth Trend">{targetItem.growth}</DetailRow>}

        {/* Banner Specific Fields */}
        {targetItem.placement && <DetailRow label="Placement">{targetItem.placement}</DetailRow>}
        {(targetItem.title || targetItem.name) &&
          (targetItem.title !== targetItem.placement && targetItem.name !== targetItem.placement) && (
            <DetailRow label="Banner Content / Headline">
              <span style={{ fontSize: 12, color: "#191b23", lineHeight: 1.4, fontWeight: 600 }}>
                {targetItem.title || targetItem.name}
              </span>
            </DetailRow>
          )}
        {targetItem.device && <DetailRow label="Target Device">{targetItem.device}</DetailRow>}
        {targetItem.campaign && (
          <DetailRow label="Campaign Tag">
            <span style={{ background: "#f3efff", color: "#7c4dff", padding: "2px 8px", borderRadius: 6, fontSize: 11, fontWeight: 800, textTransform: "uppercase" }}>
              {targetItem.campaign}
            </span>
          </DetailRow>
        )}
        {targetItem.subtitle && (
          <DetailRow label="Storefront Subtitle">
            <span style={{ fontSize: 12, color: "#475467", lineHeight: 1.4 }}>
              {targetItem.subtitle}
            </span>
          </DetailRow>
        )}
        {targetItem.ctaText && (
          <DetailRow label="CTA Button Label">
            <span style={{ background: "#f8f9fc", border: "1px solid #dfe4ef", padding: "2px 8px", borderRadius: 6, fontSize: 11.5, fontWeight: 700, color: "#10172f" }}>
              {targetItem.ctaText}
            </span>
          </DetailRow>
        )}
        {(targetItem.linkUrl || targetItem.targetUrl || targetItem.link) && (
          <DetailRow label="Target URL">
            <a
              href={targetItem.linkUrl || targetItem.targetUrl || targetItem.link}
              target="_blank"
              rel="noreferrer"
              style={{ color: "#0056c3", textDecoration: "none", fontWeight: 700 }}
            >
              {targetItem.linkUrl || targetItem.targetUrl || targetItem.link}
            </a>
          </DetailRow>
        )}
        {targetItem.sortOrder !== undefined && (
          <DetailRow label="Display Priority">
            <span style={{ fontWeight: 800, color: "#10172f" }}>
              Order #{targetItem.sortOrder}
            </span>
          </DetailRow>
        )}
        {targetItem.showCountdown !== undefined && (
          <DetailRow label="Countdown Timer">
            <span style={{
              background: targetItem.showCountdown ? "#fef3c7" : "#f1f3f9",
              color: targetItem.showCountdown ? "#b45309" : "#667085",
              padding: "2px 8px",
              borderRadius: 6,
              fontSize: 11,
              fontWeight: 800
            }}>
              {targetItem.showCountdown ? `⏱️ Active (${targetItem.countdownEndsAt || "Running"})` : "Disabled"}
            </span>
          </DetailRow>
        )}
        {targetItem.schedule && <DetailRow label="Schedule">{targetItem.schedule}</DetailRow>}
        {targetItem.impressions !== undefined && (
          <DetailRow label="Impressions">{targetItem.impressions.toLocaleString("en-IN")}</DetailRow>
        )}
        {targetItem.clicks !== undefined && (
          <DetailRow label="Clicks">{targetItem.clicks.toLocaleString("en-IN")}</DetailRow>
        )}
        {targetItem.ctr !== undefined && (
          <DetailRow label="Performance CTR">
            <strong style={{ color: "#138a42" }}>
              {typeof targetItem.ctr === "number" ? `${targetItem.ctr.toFixed(1)}%` : targetItem.ctr}
            </strong>
          </DetailRow>
        )}

        {/* Coupon Specific Fields */}
        {targetItem.code && (
          <DetailRow label="Coupon Code">
            <code style={{ background: "#eef3ff", color: "#0056c3", padding: "2px 6px", borderRadius: 4, fontWeight: 800 }}>
              {targetItem.code}
            </code>
          </DetailRow>
        )}
        {targetItem.discount && <DetailRow label="Discount Value">{targetItem.discount}</DetailRow>}
        {(targetItem.used !== undefined || targetItem.usage !== undefined) && (
          <DetailRow label="Usage Count">
            {targetItem.used !== undefined
              ? `${targetItem.used.toLocaleString("en-IN")} / ${
                  targetItem.limit ? targetItem.limit.toLocaleString("en-IN") : "∞"
                }`
              : targetItem.usage}
          </DetailRow>
        )}
        {(targetItem.minOrder !== undefined || targetItem.minSpend !== undefined) && (
          <DetailRow label="Min. Order Value">
            ₹{(targetItem.minOrder || targetItem.minSpend).toLocaleString("en-IN")}
          </DetailRow>
        )}
        {targetItem.start && targetItem.end && (
          <DetailRow label="Validity Period">{`${targetItem.start} – ${targetItem.end}`}</DetailRow>
        )}
        {targetItem.expiry && <DetailRow label="Expiry Date">{targetItem.expiry}</DetailRow>}

        {/* Review Specific Fields */}
        {targetItem.rating !== undefined && (
          <DetailRow label="Rating">
            <span style={{ color: "#f5a000", fontSize: 13, letterSpacing: 1 }}>
              {"★".repeat(targetItem.rating)}
              {"☆".repeat(Math.max(0, 5 - targetItem.rating))}
            </span>
            <span style={{ marginLeft: 6, fontWeight: 700 }}>({targetItem.rating}/5)</span>
          </DetailRow>
        )}
        {(targetItem.submittedDate || targetItem.date) && (
          <DetailRow label="Submitted On">
            {targetItem.submittedDate || targetItem.date} {targetItem.submittedTime || ""}
          </DetailRow>
        )}
        {targetItem.response && (
          <DetailRow label="Store Response">
            <span className="badge-pill">{targetItem.response}</span>
          </DetailRow>
        )}

        {/* Review Images */}
        {targetItem.rating !== undefined && (targetItem.imageUrl || (targetItem.images && targetItem.images.length > 0)) && (
          <DetailRow label="Review Photos">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
              {(targetItem.images && targetItem.images.length > 0
                ? targetItem.images
                : [targetItem.imageUrl]
              ).map((url, i) => (
                <a key={i} href={url} target="_blank" rel="noopener noreferrer" style={{ display: 'block', width: 72, height: 72, borderRadius: 10, overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                  <img src={url} alt={`Review photo ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </a>
              ))}
            </div>
          </DetailRow>
        )}

        {/* Order Specific Fields */}
        {targetItem.items && targetItem.total ? (
          <>
            {targetItem.id && (
              <DetailRow label="Order ID">
                <code style={{ background: "#f3f5fb", padding: "2px 6px", borderRadius: 4, fontWeight: 700 }}>
                  {targetItem.id}
                </code>
              </DetailRow>
            )}
            {targetItem.customer && <DetailRow label="Customer">{targetItem.customer}</DetailRow>}
            {targetItem.email && <DetailRow label="Email Address">{targetItem.email}</DetailRow>}
            {targetItem.items && <DetailRow label="Ordered Items">{targetItem.items}</DetailRow>}
            {targetItem.total && (
              <DetailRow label="Order Total">
                <strong style={{ color: "#191b23", fontSize: 13 }}>{targetItem.total}</strong>
              </DetailRow>
            )}
            {targetItem.payment && (
              <DetailRow label="Payment Status">
                <div className="flex items-center gap-2">
                  <span className="badge-pill">{targetItem.payment}</span>
                  {onUpdatePayment && targetItem.payment !== "Paid" && (
                    <button
                      type="button"
                      onClick={() => onUpdatePayment(targetItem)}
                      className="text-[11px] font-bold text-[#0b6b1d] bg-[#e6f6ec] hover:bg-[#c9f0d5] border border-[#a3e2b5] px-2 py-0.5 rounded cursor-pointer transition-colors"
                      title="Update payment status to Paid"
                    >
                      Mark as Paid
                    </button>
                  )}
                </div>
              </DetailRow>
            )}
            {targetItem.shipping && <DetailRow label="Shipping Method">{targetItem.shipping}</DetailRow>}
            <DetailRow label="Delivery Address">
              {targetItem.address || targetItem.shippingAddress || "—"}
            </DetailRow>
            {targetItem.date && <DetailRow label="Order Date">{targetItem.date}</DetailRow>}
            <DetailRow label="Tracking ID">
              <code style={{ background: "#f3f5fb", padding: "2px 6px", borderRadius: 4, fontWeight: 700 }}>
                {targetItem.tracking || targetItem.trackingNumber || "—"}
              </code>
            </DetailRow>
            {targetItem.internalNote && <DetailRow label="Order Note">{targetItem.internalNote}</DetailRow>}
          </>
        ) : (
          <>
            {targetItem.total && <DetailRow label="Order Total"><strong>{targetItem.total}</strong></DetailRow>}
            {targetItem.items && <DetailRow label="Ordered Items">{targetItem.items}</DetailRow>}
            {targetItem.payment && (
              <DetailRow label="Payment Status">
                <div className="flex items-center gap-2">
                  <span className="badge-pill">{targetItem.payment}</span>
                  {onUpdatePayment && targetItem.payment !== "Paid" && (
                    <button
                      type="button"
                      onClick={() => onUpdatePayment(targetItem)}
                      className="text-[11px] font-bold text-[#0b6b1d] bg-[#e6f6ec] hover:bg-[#c9f0d5] border border-[#a3e2b5] px-2 py-0.5 rounded cursor-pointer transition-colors"
                      title="Update payment status to Paid"
                    >
                      Mark as Paid
                    </button>
                  )}
                </div>
              </DetailRow>
            )}
            {targetItem.paymentMethod && <DetailRow label="Payment Method">{targetItem.paymentMethod}</DetailRow>}
            {targetItem.shipping && <DetailRow label="Shipping Method">{targetItem.shipping}</DetailRow>}
            {targetItem.address && <DetailRow label="Delivery Address">{targetItem.address}</DetailRow>}
            {targetItem.date && <DetailRow label="Order Date">{targetItem.date}</DetailRow>}
            {targetItem.tracking && <DetailRow label="Tracking ID"><code>{targetItem.tracking}</code></DetailRow>}
            {targetItem.internalNote && <DetailRow label="Order Note">{targetItem.internalNote}</DetailRow>}
          </>
        )}

        {/* Return Specific Fields */}
        {targetItem.order && <DetailRow label="Original Order"><code>{targetItem.order}</code></DetailRow>}
        {targetItem.reason && <DetailRow label="Return Reason">{targetItem.reason}</DetailRow>}
        {(targetItem.comments || targetItem.adminComment) && (
          <DetailRow label="Admin Note / Rejection Reason">
            <span style={{ color: targetItem.status === "Rejected" ? "#b12626" : "inherit", fontWeight: 600 }}>
              {targetItem.comments || targetItem.adminComment}
            </span>
          </DetailRow>
        )}
        {targetItem.refund !== undefined && (
          <DetailRow label="Refund Amount">
            <strong style={{ color: "#168447" }}>
              ₹{typeof targetItem.refund === "number" ? targetItem.refund.toLocaleString("en-IN") : targetItem.refund}
            </strong>
          </DetailRow>
        )}
        {targetItem.refundStatus && targetItem.refundStatus !== "-" && (
          <DetailRow label="Refund Status">
            <span className="badge-pill">{targetItem.refundStatus}</span>
          </DetailRow>
        )}
        {targetItem.requested && <DetailRow label="Requested Date">{targetItem.requested}</DetailRow>}

        {/* Integration Specific Fields */}
        {targetItem.connectedOn && <DetailRow label="Connected On">{targetItem.connectedOn}</DetailRow>}
        {targetItem.createdOn && <DetailRow label="Created On">{targetItem.createdOn}</DetailRow>}
        {targetItem.created && <DetailRow label="Created On">{targetItem.created}</DetailRow>}

        {targetItem.apiKey && (
          <DetailRow label="API Key">
            <div className="flex items-center gap-2 min-w-0">
              <code className="text-[11px] tracking-[0.04em] bg-[#f3f5fb] py-0.5 px-1.5 rounded-md break-all min-w-0 font-mono">{showApi ? targetItem.apiKey : masked}</code>
              <button
                className="w-[26px] h-[26px] border-0 rounded-md bg-transparent hover:bg-[#f4f6fa] text-[#516079] hover:text-[#10172f] grid place-items-center cursor-pointer shrink-0 transition-colors duration-180"
                type="button"
                onClick={() => setShowApi((v) => !v)}
                aria-label={showApi ? "Hide API key" : "Show API key"}
              >
                {showApi ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </DetailRow>
        )}

        {targetItem.webhook && (
          <DetailRow label="Webhook URL">
            <div className="flex items-center gap-2 min-w-0">
              <a className="min-w-0 text-[#0056c3] hover:underline no-underline truncate whitespace-nowrap text-[11px] font-semibold" href={targetItem.webhook} target="_blank" rel="noreferrer">
                {targetItem.webhook}
              </a>
              <button
                className="w-[26px] h-[26px] border-0 rounded-md bg-transparent hover:bg-[#f4f6fa] text-[#516079] hover:text-[#10172f] grid place-items-center cursor-pointer shrink-0 transition-colors duration-180"
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(targetItem.webhook)
                    .then(() => {
                      if (onToast) onToast("Webhook URL copied.");
                    })
                    .catch(() => {
                      if (onToast) onToast("Webhook URL ready to copy.");
                    })
                    .finally(() => {});
                }}
                aria-label="Copy webhook URL"
              >
                <FiCopy />
              </button>
            </div>
          </DetailRow>
        )}

        {targetItem.frequency && <DetailRow label="Sync Frequency">{targetItem.frequency}</DetailRow>}
        {targetItem.lastSyncPrimary && (
          <DetailRow label="Last Sync">{`${targetItem.lastSyncPrimary} (${
            targetItem.lastSyncSecondary || ""
          })`}</DetailRow>
        )}
        {targetItem.amount && <DetailRow label="Amount">{targetItem.amount}</DetailRow>}

        {targetItem.dataSync && (
          <DetailRow label="Data Sync">
            <div className="flex flex-wrap gap-1.5">
              {targetItem.dataSync.map((item) => (
                <span className="inline-flex items-center gap-1.5 text-[11px] bg-[#f8f9fe] py-[3px] px-2 rounded-md border border-[#edf0f6] font-semibold" key={item}>
                  <i className="w-3.5 h-3.5 rounded-full bg-[#ddf7e6] text-[#159543] grid place-items-center not-italic text-[9px] font-black">✓</i>
                  {item}
                </span>
              ))}
            </div>
          </DetailRow>
        )}

        {extraRows}
      </div>

      <div className={`grid gap-2.5 mt-[18px] items-center w-full ${!onTest ? "grid-cols-1" : "grid-cols-[minmax(0,1fr)_minmax(0,1.18fr)]"}`}>
        {onEdit && (
          <button className="h-10 rounded-lg px-3.5 inline-flex items-center justify-center gap-2 font-['Manrope',system-ui,-apple-system,sans-serif] text-[12.5px] font-bold tracking-[-0.01em] cursor-pointer transition-all duration-180 outline-none box-border whitespace-nowrap w-full min-w-0 border border-[#c2c6d5] hover:border-[#0056c3] bg-white hover:bg-[#f3f3fe] text-[#191b23] hover:text-[#0056c3] shadow-[0_2px_6px_rgba(25,27,35,0.05)]" type="button" onClick={() => onEdit(targetItem)}>
            {editLabel}
          </button>
        )}

        {onTest && (
          <div className="grid grid-cols-[minmax(0,1fr)_38px] rounded-lg overflow-hidden bg-[#fd661d] relative shadow-[0_4px_10px_rgba(253,102,29,0.25)] h-10 w-full min-w-0">
            <button className="h-full px-2.5 border-0 bg-[#fd661d] hover:bg-[#e25510] text-white inline-flex items-center justify-center gap-2 font-['Manrope',system-ui,-apple-system,sans-serif] text-[12.5px] font-bold tracking-[-0.01em] cursor-pointer transition-colors duration-180 outline-none whitespace-nowrap" type="button" onClick={() => onTest(targetItem, "full")}>
              <FiPlay /> Test Connection
            </button>
            <button
              type="button"
              className="border-0 border-l border-white/30 bg-[#fd661d] hover:bg-[#e25510] text-white grid place-items-center cursor-pointer h-full w-[38px] p-0 transition-colors duration-180"
              onClick={() => setTestMenuOpen((v) => !v)}
              aria-label="More test options"
            >
              <FiChevronDown />
            </button>

            <AnimatePresence>
              {testMenuOpen && (
                <motion.div
                  className="absolute right-0 bottom-[46px] w-[190px] p-1.5 border border-[#dfe4ef] rounded-[10px] bg-white shadow-[0_14px_35px_rgba(16,24,40,0.14)] z-25 flex flex-col gap-0.5"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setTestMenuOpen(false);
                      onTest(targetItem, "auth");
                    }}
                  >
                    Test Authentication
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTestMenuOpen(false);
                      onTest(targetItem, "webhook");
                    }}
                  >
                    Test Webhook
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTestMenuOpen(false);
                      onTest(targetItem, "sync");
                    }}
                  >
                    Run Test Sync
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </aside>
  </div>
  );

  if (isMobile && typeof document !== "undefined") {
    return createPortal(drawerContent, document.body);
  }

  return drawerContent;
}
