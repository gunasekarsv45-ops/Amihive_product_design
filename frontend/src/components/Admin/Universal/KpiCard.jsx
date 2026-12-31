import React from "react";
import { FiTrendingUp, FiTrendingDown, FiAlertTriangle } from "react-icons/fi";

export const kpiCardCss = "";

const CARD_THEMES = {
  trust: {
    bg: "bg-gradient-to-br from-[#f0f6ff] via-white to-[#e5efff]",
    iconBg: "bg-[#2563eb]/12 text-[#1d4ed8]",
  },
  blue: {
    bg: "bg-gradient-to-br from-[#f0f9ff] via-white to-[#e0f2fe]",
    iconBg: "bg-[#0284c7]/12 text-[#0369a1]",
  },
  purple: {
    bg: "bg-gradient-to-br from-[#fbf8ff] via-white to-[#f3ebff]",
    iconBg: "bg-[#9333ea]/12 text-[#7e22ce]",
  },
  warning: {
    bg: "bg-gradient-to-br from-[#fffdf5] via-white to-[#fef3c7]/60",
    iconBg: "bg-[#d97706]/12 text-[#b45309]",
  },
  orange: {
    bg: "bg-gradient-to-br from-[#fffdf5] via-white to-[#fef3c7]/60",
    iconBg: "bg-[#d97706]/12 text-[#b45309]",
  },
  success: {
    bg: "bg-gradient-to-br from-[#f0fdf4] via-white to-[#dcfce7]/70",
    iconBg: "bg-[#16a34a]/12 text-[#15803d]",
  },
  green: {
    bg: "bg-gradient-to-br from-[#f0fdf4] via-white to-[#dcfce7]/70",
    iconBg: "bg-[#16a34a]/12 text-[#15803d]",
  },
  danger: {
    bg: "bg-gradient-to-br from-[#fff5f5] via-white to-[#fee2e2]/70",
    iconBg: "bg-[#dc2626]/12 text-[#b91c1c]",
  },
  red: {
    bg: "bg-gradient-to-br from-[#fff5f5] via-white to-[#fee2e2]/70",
    iconBg: "bg-[#dc2626]/12 text-[#b91c1c]",
  },
  action: {
    bg: "bg-gradient-to-br from-[#fff7ed] via-white to-[#ffedd5]/70",
    iconBg: "bg-[#ea580c]/12 text-[#c2410c]",
  },
};

const TREND_COLOR_MAP = {
  negative: "text-[#D32F2F]",
  positive: "text-[#0b9e43]",
  "warning-text": "text-[#d77a00]",
  neutral: "text-[#64748b]",
};

export default function KpiCard(props) {
  // Support both item array [label, value, trend, caption, tone, Icon] or named props
  let label, title, value, trend, caption, tone, Icon, loading;

  if (props.item && Array.isArray(props.item)) {
    [label, value, trend, caption, tone, Icon] = props.item;
    loading = props.loading;
  } else {
    ({ label, title, value, trend, caption, tone = "trust", icon: Icon, loading } = props);
    label = label || title;
  }

  const normalizedTone = String(tone || "trust").toLowerCase();
  const theme = CARD_THEMES[normalizedTone] || CARD_THEMES.trust;

  const isDanger = normalizedTone === "danger" || normalizedTone === "red";
  const isWarning = normalizedTone === "warning" || normalizedTone === "orange";
  const isNegativeTrend = trend && String(trend).startsWith("-");
  const isPositiveTrend = trend && String(trend).startsWith("+");

  const trendClass = isNegativeTrend || isDanger
    ? "negative"
    : isPositiveTrend
    ? "positive"
    : isWarning
    ? "warning-text"
    : "neutral";

  const hasTrend = trend !== null && trend !== undefined && String(trend).trim() !== "";
  const hasCaption = caption !== null && caption !== undefined && String(caption).trim() !== "";

  const renderTrendIcon = () => {
    if (isNegativeTrend) return <FiTrendingDown className="shrink-0" />;
    if (isPositiveTrend) return <FiTrendingUp className="shrink-0" />;
    if (isDanger || isWarning) return <FiAlertTriangle className="shrink-0" />;
    return null;
  };

  return (
    <article
      onClick={props.onClick}
      role={props.onClick ? "button" : undefined}
      tabIndex={props.onClick ? 0 : undefined}
      onKeyDown={props.onClick ? (e) => (e.key === "Enter" || e.key === " ") && props.onClick(e) : undefined}
      className={`kpi-card tone-${normalizedTone} js-reveal relative min-h-[92px] min-[641px]:min-h-[100px] border border-[#c2c6d5]/65 rounded-[12px] min-[641px]:rounded-[14px] ${theme.bg} p-[12px_12px] min-[641px]:p-[14px_14px] flex flex-col items-start justify-between gap-1.5 shadow-[0_4px_16px_rgba(25,27,35,0.04)] font-['Manrope',sans-serif] transition-all duration-200 overflow-hidden hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(25,27,35,0.08)] outline-none focus:outline-none focus-visible:outline-none focus:ring-0 group ${props.onClick ? "cursor-pointer select-none" : ""} ${props.className || ""}`}
    >
      <div className="w-full flex items-center justify-between gap-1.5 min-w-0">
        <span
          className="kpi-label block text-[11.5px] min-[641px]:text-[13px] text-[#424753] font-bold tracking-[-0.01em] leading-[1.25] text-left truncate flex-1"
          title={label}
        >
          {label}
        </span>
      </div>

      <div className="kpi-main-row flex items-center gap-2.5 w-full min-w-0">
        {Icon && (
          <span className={`kpi-icon w-[28px] h-[28px] min-[641px]:w-[32px] min-[641px]:h-[32px] rounded-[8px] grid place-items-center text-[15px] min-[641px]:text-[16px] shrink-0 transition-transform duration-150 group-hover:scale-105 shadow-xs ${theme.iconBg}`}>
            <Icon />
          </span>
        )}
        {loading ? (
          <div className="skeleton-shimmer h-6 w-24 rounded-md" />
        ) : (
          <strong className="kpi-value block text-[18px] min-[641px]:text-[20px] font-extrabold text-[#191B23] leading-[1.15] tracking-[-0.02em] text-left truncate min-w-0 flex-1">{value}</strong>
        )}
      </div>

      {loading ? (
        <div className="skeleton-shimmer h-3.5 w-28 rounded-full mt-0.5" />
      ) : (hasTrend || hasCaption) ? (
        <small className={`kpi-trend flex items-center justify-start gap-1 text-[10px] min-[641px]:text-[11.5px] font-semibold text-left truncate w-full ${TREND_COLOR_MAP[trendClass] || "text-[#64748b]"}`}>
          {renderTrendIcon()}
          {hasTrend && <span className="font-bold">{trend}</span>}
          {hasCaption && (
            <em className={`not-italic truncate ${hasTrend ? "text-[#64748b] ml-0.5" : "text-[#64748b]"}`}>
              {caption}
            </em>
          )}
        </small>
      ) : null}
    </article>
  );
}
