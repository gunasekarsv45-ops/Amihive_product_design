
import React from "react";
import { FiChevronRight } from "react-icons/fi";

export const mobileTableCardsCss = "";

/**
 * MobileTableCard - Standalone responsive card component
 * representing a single table row.
 */

const badgeVariants = {
  pending: "bg-[#fff0d8] text-[#d66c00]",
  "pending-approval": "bg-[#fff0d8] text-[#d66c00]",
  processing: "bg-[#fff0d8] text-[#d66c00]",
  scheduled: "bg-[#fff0d8] text-[#d66c00]",
  "low-stock": "bg-[#fff0d8] text-[#d66c00]",

  shipped: "bg-[#dfebff] text-[#1764cf]",
  "pickup-scheduled": "bg-[#dfebff] text-[#1764cf]",
  requested: "bg-[#dfebff] text-[#1764cf]",
  incoming: "bg-[#dfebff] text-[#1764cf]",

  delivered: "bg-[#def6e5] text-[#138a42]",
  approved: "bg-[#def6e5] text-[#138a42]",
  refunded: "bg-[#def6e5] text-[#138a42]",
  paid: "bg-[#def6e5] text-[#138a42]",
  active: "bg-[#def6e5] text-[#138a42]",
  published: "bg-[#def6e5] text-[#138a42]",
  verified: "bg-[#def6e5] text-[#138a42]",
  "in-stock": "bg-[#def6e5] text-[#138a42]",

  cancelled: "bg-[#ffe2df] text-[#b12626]",
  failed: "bg-[#ffe2df] text-[#b12626]",
  rejected: "bg-[#ffe2df] text-[#b12626]",
  inactive: "bg-[#ffe2df] text-[#b12626]",
  "out-of-stock": "bg-[#ffe2df] text-[#b12626]",

  received: "bg-[#ede8ff] text-[#674ccd]",
  draft: "bg-[#efe8ff] text-[#7a4cdb]",
  archived: "bg-[#edf0f5] text-[#667085]",
  packed: "bg-[#e9e3ff] text-[#6651c9]",
  "out-for-delivery": "bg-[#e2f3ff] text-[#0f6c9f]",
  "ready-for-pickup": "bg-[#e8f4ff] text-[#1764cf]",
  vip: "bg-[#eee5ff] text-[#7649e9]",
  repeat: "bg-[#fff0df] text-[#f07413]",
  new: "bg-[#e4efff] text-[#1670e8]",
};

const normalizeBadgeStatus = (value) =>
  value.toLowerCase().replace(/[^a-z0-9]/g, "-");

const baseBadgeClass =
  "inline-flex h-6 flex-shrink-0 items-center justify-center whitespace-nowrap rounded-full px-3 font-['Manrope',system-ui,sans-serif] text-[11.5px] font-extrabold";

/**
 * MobileTableCard
 */
export function MobileTableCard({
  title,
  subtitle,
  avatar,
  badge,
  badgeStatus,
  meta = [],
  actionLabel,
  onAction,
  actions,
  children,
  className = "",
  style = {},
}) {
  const badgeKey =
    typeof badgeStatus === "string"
      ? normalizeBadgeStatus(badgeStatus)
      : typeof badge === "string"
      ? normalizeBadgeStatus(badge)
      : "";

  const normalizedBadgeClass = `${baseBadgeClass} ${
    badgeVariants[badgeKey] || "bg-[#edf0f5] text-[#495057]"
  }`;

  return (
    <article
      className={`box-border flex w-full min-w-0 flex-col rounded-[10px] border border-[#c2c6d5] bg-white px-[14px] pb-3 pt-[14px] font-['Manrope',system-ui,sans-serif] transition-all duration-[180ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#0056c3] hover:shadow-[0_4px_14px_rgba(0,86,195,0.08)] ${className}`}
      style={style}
    >
      {/* Card Header */}
      <div className="mb-[10px] flex min-w-0 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {avatar &&
            (typeof avatar === "string" ? (
              <span className="grid h-[30px] w-[30px] flex-shrink-0 place-items-center rounded-full bg-[#004094] text-[11px] font-extrabold text-white">
                {avatar}
              </span>
            ) : (
              avatar
            ))}

          <div className="min-w-0">
            {title && (
              <strong className="block overflow-hidden text-ellipsis whitespace-nowrap text-[15px] font-extrabold tracking-[-0.02em] text-[#191b23]">
                {title}
              </strong>
            )}

            {subtitle && (
              <span className="mt-px block overflow-hidden text-ellipsis whitespace-nowrap text-[11.5px] font-semibold text-[#667085]">
                {subtitle}
              </span>
            )}
          </div>
        </div>

        {badge &&
          (typeof badge === "string" ? (
            <span className={normalizedBadgeClass}>{badge}</span>
          ) : (
            badge
          ))}
      </div>

      {/* Card Metadata */}
      {meta && meta.length > 0 && (
        <div className="mb-3 grid grid-cols-[auto_1fr] gap-x-[14px] gap-y-[6px] text-[12.5px]">
          {meta.map((item, idx) => {
            const isArray = Array.isArray(item);
            const label = isArray ? item[0] : item.label;
            const value = isArray ? item[1] : item.value;
            const valueClass = isArray ? "" : item.className || "";

            return (
              <React.Fragment key={idx}>
                <span className="text-[12.5px] font-semibold text-[#191b23]">
                  {label}:
                </span>

                <span
                  className={`overflow-hidden text-ellipsis whitespace-nowrap text-[12.5px] font-medium text-[#191b23] ${valueClass}`}
                >
                  {value}
                </span>
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* Additional Content */}
      {children}

      {/* Card Actions */}
      {actions ? (
        <div className="flex w-full gap-2">{actions}</div>
      ) : onAction && actionLabel ? (
        <button
          type="button"
          className="!flex !h-[34px] !w-full !items-center !justify-center !gap-[6px] !rounded-[7px] !border !border-[#c2c6d5] !bg-white !font-['Manrope',system-ui,sans-serif] !text-[11.5px] !font-bold !text-[#191b23] !shadow-none !transition-all !duration-[180ms] !ease-in-out hover:!border-[#0056c3] hover:!bg-[#f8f9fe] hover:!text-[#0056c3] active:!border-[#0056c3] active:!bg-[#f8f9fe] active:!text-[#0056c3]"
          onClick={onAction}
        >
          {actionLabel}
          <FiChevronRight />
        </button>
      ) : null}
    </article>
  );
}

/**
 * MobileTableCards
 * Responsive list container for mobile table views.
 */
export default function MobileTableCards({
  items = [],
  renderItem,
  children,
  className = "",
  style = {},
}) {
  return (
    <div
      className={`box-border hidden w-full flex-col gap-[10px] overflow-hidden p-3 min-[0px]:max-[980px]:!flex ${className}`}
      style={style}
    >
      {renderItem && items
        ? items.map((item, idx) => renderItem(item, idx))
        : children}
    </div>
  );
}
