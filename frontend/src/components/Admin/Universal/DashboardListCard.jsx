
import React, { useRef } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

// Kept for backward-compatible imports.
// Component styling is now handled by Tailwind.
export const dashboardListCardCss = "";

const BADGE_COLOR_MAP = {
  success: "bg-[#def6e5] text-[#138a42]",
  pending: "bg-[#fff0d8] text-[#d66c00]",
  refunded: "bg-[#dfebff] text-[#1764cf]",
  danger: "bg-[#ffe2df] text-[#b12626]",
};

const ICON_STYLE_MAP = {
  success: "bg-[#e0f7e7] text-[#18a550]",
  pending: "bg-[#fff0dd] text-[#fd661d]",
  refunded: "bg-[#e0ebff] text-[#2d6bdc]",
};

export default function DashboardListCard({
  title = "",
  items = [],
  renderItem,
  onItemClick = () => {},
  actionLabel,
  onAction,
  className = "",
  emptyMessage = "No items to display",
  loading = false,
}) {
  const sliderRef = useRef(null);

  const scrollUp = () => {
    sliderRef.current?.scrollBy({
      top: -90,
      behavior: "smooth",
    });
  };

  const scrollDown = () => {
    sliderRef.current?.scrollBy({
      top: 90,
      behavior: "smooth",
    });
  };

  const hasItems = Array.isArray(items) && items.length > 0;

  return (
    <section
      className={`
        dashboard-list-panel js-reveal
        w-full overflow-hidden rounded-[12px]
        border border-[rgba(194,198,213,0.62)]
        bg-white p-4
        shadow-[0_4px_14px_rgba(0,0,0,0.06)]
        ${className}
      `}
    >
      {/* Heading */}
      <div className="dashboard-list-heading flex items-center justify-between gap-3">
        <h3 className="m-0 font-['Manrope',system-ui,sans-serif] text-sm font-extrabold text-[#10172f]">
          {title}
        </h3>

        <div className="flex shrink-0 items-center gap-[10px]">
          {actionLabel && (
            <button
              type="button"
              className="
                dashboard-list-action-btn
                cursor-pointer whitespace-nowrap
                border-0 bg-transparent px-1
                text-[11.5px] font-extrabold text-[#0056c3]
                hover:underline
              "
              onClick={onAction}
            >
              {actionLabel}
            </button>
          )}

          {hasItems && (
            <div className="dashboard-slider-controls flex items-center gap-[5px]">
              <button
                type="button"
                className="
                  dashboard-slider-arrow
                  grid h-[26px] w-[26px] place-items-center
                  rounded-[6px] border border-[#c2c6d5]
                  bg-white text-sm text-[#191b23]
                  cursor-pointer transition-all duration-[180ms]
                  hover:border-[#0056c3] hover:bg-[#f3f3fe]
                  hover:text-[#0056c3]
                "
                onClick={scrollUp}
                title="Scroll Up"
              >
                <FiChevronLeft className="dashboard-rotate-90 rotate-90" />
              </button>

              <button
                type="button"
                className="
                  dashboard-slider-arrow
                  grid h-[26px] w-[26px] place-items-center
                  rounded-[6px] border border-[#c2c6d5]
                  bg-white text-sm text-[#191b23]
                  cursor-pointer transition-all duration-[180ms]
                  hover:border-[#0056c3] hover:bg-[#f3f3fe]
                  hover:text-[#0056c3]
                "
                onClick={scrollDown}
                title="Scroll Down"
              >
                <FiChevronRight className="dashboard-rotate-90 rotate-90" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Scrollable Content */}
      <div
        ref={sliderRef}
        className="
          dashboard-list-scroll
          mt-[10px] max-h-[250px] overflow-y-auto
          scroll-smooth pr-0
          [scrollbar-width:none]
          [-ms-overflow-style:none]
          [&::-webkit-scrollbar]:hidden
        "
      >
        {loading ? (
          <div className="dashboard-list-grid grid gap-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="
                  grid min-h-[48px]
                  grid-cols-[auto_minmax(0,1fr)_auto]
                  items-center gap-[10px]
                  rounded-[9px] border border-[#ededf8]
                  bg-white px-3 py-2
                "
              >
                <div className="skeleton-shimmer h-8 w-8 shrink-0 rounded-lg" />

                <div className="flex min-w-0 flex-col gap-1.5">
                  <div className="skeleton-shimmer h-3.5 w-24 rounded" />
                  <div className="skeleton-shimmer h-2.5 w-16 rounded" />
                </div>

                <div className="skeleton-shimmer h-5 w-16 rounded-full" />
              </div>
            ))}
          </div>
        ) : hasItems ? (
          <div className="dashboard-list-grid grid gap-2">
            {items.map((item, index) => {
              if (renderItem) {
                return renderItem(item, index);
              }

              const {
                id,
                icon: Icon,
                iconText,
                iconStyle,
                title: itemTitle,
                subtitle,
                value,
                valueStyle,
                status,
                statusType,
              } = item;

              const iconStyleClass =
                ICON_STYLE_MAP[iconStyle] ||
                "bg-[#f3f3fe] text-[#0056c3]";

              const badgeKey = (
                statusType || String(status || "")
              ).toLowerCase();

              const badgeClass =
                BADGE_COLOR_MAP[badgeKey] ||
                "bg-[#f3f3fe] text-[#0056c3]";

              return (
                <button
                  type="button"
                  className="
                    dashboard-list-row
                    grid w-full min-h-[48px]
                    grid-cols-[auto_minmax(0,1fr)_auto_auto]
                    items-center gap-[10px]
                    rounded-[9px] border border-[#ededf8]
                    bg-white px-3 py-2 text-left
                    cursor-pointer transition-all duration-[180ms]
                    hover:border-[#c2c6d5] hover:bg-[#f8faff]
                    hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)]
                  "
                  key={id || itemTitle || index}
                  onClick={() => onItemClick(item, index)}
                >
                  {/* Icon */}
                  {Icon ? (
                    <span
                      className={`
                        dashboard-list-icon
                        grid h-8 w-8 shrink-0 place-items-center
                        rounded-lg text-[13px] font-extrabold
                        ${iconStyleClass} ${iconStyle || ""}
                      `}
                    >
                      <Icon />
                    </span>
                  ) : iconText !== undefined ? (
                    <span
                      className={`
                        dashboard-list-icon
                        grid h-8 w-8 shrink-0 place-items-center
                        rounded-lg text-[13px] font-extrabold
                        ${iconStyleClass} ${iconStyle || ""}
                      `}
                    >
                      {iconText}
                    </span>
                  ) : null}

                  {/* Item Details */}
                  <div className="dashboard-list-meta min-w-0">
                    <strong className="block truncate text-[12px] font-medium text-[#191b23]">
                      {itemTitle}
                    </strong>

                    {subtitle && (
                      <small className="mt-0.5 block truncate text-[10px] font-medium text-[#424753]">
                        {subtitle}
                      </small>
                    )}
                  </div>

                  {/* Value */}
                  {value !== undefined && (
                    <b
                      className="dashboard-list-value whitespace-nowrap text-[12px] font-medium text-[#191b23]"
                      style={valueStyle}
                    >
                      {value}
                    </b>
                  )}

                  {/* Status */}
                  {status && (
                    <span
                      className={`
                        dashboard-list-badge
                        inline-flex h-[22px] items-center justify-center
                        whitespace-nowrap rounded-full px-[10px]
                        text-[10.5px] font-extrabold
                        ${badgeClass}
                        ${statusType || String(status).toLowerCase()}
                      `}
                    >
                      {status}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div
            className="
              my-2 flex min-h-[140px] flex-col
              items-center justify-center gap-1
              rounded-[9px] border border-dashed border-[#ededf8]
              text-[#737785]
            "
          >
            <span className="text-[12px] font-semibold">
              {emptyMessage}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
