
import React from "react";

export function parseItemData(item) {
  let label = "";
  let percent = "";
  let count = "";
  let color = "#10172f";

  if (Array.isArray(item)) {
    label = item[0] || "";
    const rawVal = String(item[1] || "");
    color = item.length >= 4 ? item[3] : item[2] || "#10172f";

    if (item.length >= 4) {
      percent = item[1] || "";
      count = item[2] || "";
    } else {
      const pctFirst = rawVal.match(/^(\d+(?:\.\d+)?%)\s*(?:\((.*?)\))?$/);
      const countFirst = rawVal.match(/^(.*?)\s*\((.*?%)\)$/);

      if (pctFirst) {
        percent = pctFirst[1];
        count = pctFirst[2] || "";
      } else if (countFirst) {
        count = countFirst[1];
        percent = countFirst[2];
      } else if (rawVal.includes("%")) {
        percent = rawVal;
      } else {
        count = rawVal;
      }
    }
  } else if (item && typeof item === "object") {
    label = item.label || item.name || "";
    color = item.color || "#10172f";

    if (item.percent) {
      percent = String(item.percent);
    } else if (item.percentage) {
      percent =
        typeof item.percentage === "number"
          ? `${item.percentage}%`
          : String(item.percentage);
    }

    if (item.count !== undefined) count = String(item.count);
    else if (item.orders !== undefined) count = String(item.orders);
    else if (item.amount !== undefined) count = String(item.amount);
    else if (item.value !== undefined) {
      const valStr = String(item.value);

      if (!percent && valStr.includes("%")) {
        const pctFirst = valStr.match(/^(\d+(?:\.\d+)?%)\s*(?:\((.*?)\))?$/);
        const countFirst = valStr.match(/^(.*?)\s*\((.*?%)\)$/);

        if (pctFirst) {
          percent = pctFirst[1];
          count = pctFirst[2] || "";
        } else if (countFirst) {
          count = countFirst[1];
          percent = countFirst[2];
        } else {
          percent = valStr;
        }
      } else if (percent && valStr !== percent) {
        count = valStr;
      } else if (!percent) {
        count = valStr;
      }
    }
  }

  if (typeof count === "string") {
    count = count.replace(/^\((.*)\)$/, "$1").trim();
  }

  if (percent && !percent.includes("%") && !isNaN(Number(percent))) {
    percent = `${percent}%`;
  }

  return { label, count, percent, color };
}

export default function MasterPieChart({
  data = [],
  centerTitle,
  centerLabel,
  centerValue,
  conicGradient,
  shape = "circle",
  donutWidth,
  donutHeight,
  className = "",
  style = {},
  onItemClick,
}) {
  const title = centerTitle || centerLabel || "Segments";

  const parsePercentage = (item) => {
    const { percent } = parseItemData(item);

    if (percent) {
      const match = percent.match(/(\d+(?:\.\d+)?)/);
      if (match) return parseFloat(match[1]);
    }

    return 0;
  };

  const computedGradient = React.useMemo(() => {
    if (conicGradient) return conicGradient;
    if (!data || data.length === 0) return "#7c4dff";

    let current = 0;

    const parts = data.map((item) => {
      const { color } = parseItemData(item);
      const pct = parsePercentage(item);
      const start = current;
      const end = current + pct;

      current = end;

      return `${color} ${start}% ${end}%`;
    });

    return `conic-gradient(${parts.join(", ")})`;
  }, [conicGradient, data]);

  const customDonutStyle = {};

  if (donutWidth) {
    customDonutStyle.width =
      typeof donutWidth === "number" ? `${donutWidth}px` : donutWidth;
  }

  if (donutHeight) {
    customDonutStyle.height =
      typeof donutHeight === "number" ? `${donutHeight}px` : donutHeight;
  }

  const donutSize =
    shape === "oval"
      ? "h-[120px] w-[90px] min-[481px]:h-[140px] min-[481px]:w-[105px]"
      : "h-[100px] w-[100px] min-[481px]:h-[120px] min-[481px]:w-[120px]";

  const donutInner =
    shape === "oval"
      ? "inset-[20px_14px] min-[481px]:inset-[24px_16px]"
      : "inset-[15px] min-[481px]:inset-[18px]";

  return (
    <div
      className={`my-auto flex w-full flex-1 items-center gap-3 py-2 min-[481px]:gap-[18px] ${className}`}
      style={style}
    >
      {/* Donut Chart */}
      <div
        className={`relative grid flex-none place-items-center rounded-full transition-transform duration-200 ${donutSize}`}
        style={{
          background: computedGradient,
          ...customDonutStyle,
        }}
      >
        <div
          className={`absolute rounded-full bg-white ${donutInner}`}
        />

        <div className="relative z-[2] flex flex-col items-center justify-center text-center">
          {title && (
            <span className="block text-[9px] font-black uppercase tracking-[0.02em] text-black">
              {title}
            </span>
          )}

          {centerValue && (
            <strong className="mt-0.5 block text-[11px] font-extrabold text-black">
              {centerValue}
            </strong>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="grid min-w-0 flex-1 gap-[9px]">
        {data.map((item, idx) => {
          const { label, count, percent, color } = parseItemData(item);

          return (
            <div
              key={label || idx}
              className={`grid grid-cols-[8px_minmax(0,1fr)_auto] items-center gap-2 text-[11.5px] font-medium text-black transition-opacity duration-150 ${
                onItemClick
                  ? "cursor-pointer hover:opacity-85"
                  : ""
              }`}
              onClick={() => onItemClick && onItemClick(item, idx)}
            >
              <i
                className="inline-block h-2 w-2 flex-shrink-0 rounded-full"
                style={{ background: color }}
              />

              <div className="flex min-w-0 items-center gap-1.5 overflow-hidden">
                <span className="overflow-hidden text-ellipsis whitespace-nowrap text-[11.5px] font-medium text-black">
                  {label}
                </span>

                {count && (
                  <span className="inline-flex flex-shrink-0 items-center whitespace-nowrap rounded border border-slate-200 bg-slate-100 px-[5px] text-[10px] font-medium leading-4 text-black">
                    {count}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-end text-right">
                <strong className="whitespace-nowrap text-[11.5px] font-medium text-black">
                  {percent}
                </strong>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
