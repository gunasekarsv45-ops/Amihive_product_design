import React, { useState, useRef, useEffect, useCallback } from "react";
import { FiCalendar, FiChevronDown, FiChevronLeft, FiChevronRight, FiCheck } from "react-icons/fi";
import {
  MONTH_NAMES,
  SINGLE_PRESETS,
  startOfDay,
  isSameDay,
  toIsoDate,
  formatDisplayDate,
  formatRangeLabel,
  parseDisplayDate,
  parseDateRangeValue,
  getPresetRange,
  getSinglePresetDate,
  detectPreset,
} from "../../../utils/dateRange";

/* ------------------------------------------------------------------ */
/* Tailwind class groups (replaces the old `datePickerCss` string).    */
/* The `!` prefix mirrors the `!important` flags of the original CSS.  */
/* ------------------------------------------------------------------ */

const FONT = "!font-['Manrope',system-ui,-apple-system,sans-serif]";

// Root wrapper (.master-date-picker)
const rootCls = `relative inline-block select-none ${FONT} !text-[12px] !box-border`;

// Trigger (.master-date-trigger)
const triggerCls =
  `h-[38px] !bg-white !border !rounded-[8px] !px-[12px] !py-0 ${FONT} !text-[12px] !font-bold !text-[#191b23] ` +
  "!inline-flex !items-center !gap-[8px] !cursor-pointer ![transition:all_180ms_ease] !whitespace-nowrap " +
  "!w-full !box-border !leading-none !tracking-[0] !normal-case hover:!bg-[#f8f9fe]";
const triggerClosedCls = "!border-[#c2c6d5]/[.8] hover:!border-[#0056c3]";
const triggerOpenCls = "!border-[#0056c3] !shadow-[0_0_0_3px_rgba(0,86,195,0.12)]";

// Panel (.master-date-panel)
const panelCls =
  "fixed w-[320px] !bg-white !border !border-[#dfe4ef] !rounded-[12px] !shadow-[0_16px_40px_rgba(25,27,35,0.18)] " +
  `!z-[99999] !p-[14px] !flex !flex-col !gap-[12px] ${FONT} !text-[12px] !box-border ` +
  "!max-h-[calc(100vh-24px)] !overflow-y-auto ![scrollbar-width:none] " +
  "[&::-webkit-scrollbar]:!hidden [&::-webkit-scrollbar]:!w-0 [&::-webkit-scrollbar]:!h-0 " +
  "max-[768px]:!w-[calc(100vw-20px)] max-[768px]:!max-w-[320px]";

// Presets
const presetsCls = "!flex !flex-wrap !gap-[6px]";
const presetBtnCls =
  `!border !rounded-[7px] !px-[10px] !py-[5px] ${FONT} !text-[11.5px] !cursor-pointer ` +
  "![transition:all_150ms_ease] !leading-[1.4] !tracking-[0] !normal-case !box-border";
const presetIdleCls =
  "!bg-[#f4f6fb] !text-[#191b23] !border-[#dfe4ef] !font-bold " +
  "hover:!bg-[#eef3ff] hover:!border-[#0056c3] hover:!text-[#0056c3]";
const presetActiveCls = "!bg-[#0056c3] !text-white !border-[#0056c3] !font-extrabold";

// Calendar header
const calHeaderCls = "!flex !items-center !justify-between !px-[2px] !py-0";
const calTitleCls =
  `${FONT} !text-[13.5px] !font-extrabold !text-[#191b23] !tracking-[-0.01em] !leading-[1.2] !normal-case ` +
  "!m-0 !p-0 !border-0 !bg-transparent !bg-none";
const calNavCls = "!flex !gap-[4px]";
const navBtnCls =
  "!w-[26px] !h-[26px] !border !border-[#dfe4ef] !rounded-[6px] !bg-white !grid !place-items-center " +
  "!text-[#191b23] !text-[13px] !cursor-pointer ![transition:all_150ms_ease] !p-0 !leading-none " +
  "hover:!bg-[#f3f3fe] hover:!border-[#0056c3] hover:!text-[#0056c3]";

// Calendar grid
const gridCls = "!grid !grid-cols-[repeat(7,1fr)] !gap-[2px] !text-center";
const dayNameCls =
  `${FONT} !text-[10px] !font-extrabold !text-[#667085] !py-[4px] !px-0 !uppercase !tracking-[0.04em] !leading-[1.4]`;

// Day cells (shared part; state classes are added in getDayClasses)
const dayCommonCls =
  `!h-[30px] ${FONT} !text-[12px] !grid !place-items-center ![transition:background_120ms_ease,color_120ms_ease] ` +
  "!tracking-[0] !normal-case !leading-none !p-0 !m-0 !box-border";
const dayEmptyCls = "!cursor-default !bg-transparent !text-transparent !border-0 !rounded-[6px] !font-semibold";

// Footer
const footerCls = "!flex !items-center !justify-between !pt-[10px] !border-t !border-[#ededf8] !m-0";
const clearBtnCls =
  `!border-0 !bg-transparent !text-[#667085] ${FONT} !text-[12px] !font-bold !cursor-pointer ` +
  "![transition:color_150ms_ease] !p-0 !tracking-[0] !normal-case !leading-none " +
  "hover:!text-[#b12626] hover:!underline";
const applyBtnCls =
  `!border-0 !bg-[#0056c3] !text-white !rounded-[7px] !px-[14px] !py-[6px] ${FONT} !text-[12px] !font-extrabold ` +
  "!cursor-pointer !inline-flex !items-center !gap-[5px] ![transition:background_150ms_ease] " +
  "!tracking-[0] !normal-case !leading-[1.4] hover:!bg-[#004094]";

const DAY_NAMES = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const RANGE_PRESET_BUTTONS = ["Today", "Yesterday", "Last 7 Days", "Last 30 Days", "This Month"];

/**
 * MasterDatePicker
 *
 * Contract (unchanged for existing pages):
 *   value     : text shown on the trigger. Understands "Last 7 Days", "Today", "Dec 4, 2026",
 *               "Dec 1, 2026 – Dec 4, 2026" and "All Time".
 *   onChange  : onChange(text, meta)
 *               text = "Dec 4, 2026" (single day) | "Dec 1, 2026 – Dec 4, 2026" (range)
 *                      | "All Time" (range cleared) | "" (single date cleared)
 *               meta = { startDate: "YYYY-MM-DD" | null, endDate: "YYYY-MM-DD" | null, preset: string }
 *               (meta is an extra argument; callers that ignore it keep working)
 */
export default function MasterDatePicker({
  value,
  onChange = () => {},
  placeholder = "Filter by Date",
  rightAlign = false,
  className = "",
  singleDate = false,
  disabled = false,
}) {
  const today = startOfDay(new Date());

  const presets = singleDate ? SINGLE_PRESETS : RANGE_PRESET_BUTTONS;

  // Works controlled (value passed) or uncontrolled (value omitted)
  const [internalValue, setInternalValue] = useState("");
  const currentValue = value !== undefined && value !== null ? value : internalValue;

  const [isOpen, setIsOpen] = useState(false);
  const [preset, setPreset] = useState("");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [hoverDate, setHoverDate] = useState(null);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [panelPos, setPanelPos] = useState({ top: 0, left: 0 });

  const triggerRef = useRef(null);
  const panelRef = useRef(null);

  // Keep the panel selection in sync with the APPLIED value (on mount, on value change,
  // and every time the panel opens/closes so unapplied picks are discarded).
  useEffect(() => {
    let s = null;
    let e = null;
    let p = "";

    if (singleDate) {
      s = parseDisplayDate(currentValue);
      if (s) {
        p = SINGLE_PRESETS.find((n) => isSameDay(getSinglePresetDate(n), s)) || "";
      }
    } else if (typeof currentValue === "string") {
      const parsed = parseDateRangeValue(currentValue);
      if (parsed) {
        s = parsed.startDate;
        e = parsed.endDate;
        p = RANGE_PRESET_BUTTONS.includes(parsed.preset) ? parsed.preset : "";
      }
    }

    setStartDate(s);
    setEndDate(e);
    setPreset(p);
    setHoverDate(null);

    const anchor = s || startOfDay(new Date());
    setViewYear(anchor.getFullYear());
    setViewMonth(anchor.getMonth());
  }, [currentValue, singleDate, isOpen]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      const inTrigger = triggerRef.current && triggerRef.current.contains(e.target);
      const inPanel = panelRef.current && panelRef.current.contains(e.target);
      if (!inTrigger && !inPanel) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen]);

  // Position the panel dynamically and clamp safely to viewport
  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const panelWidth = 320;
    const panelHeight = panelRef.current ? panelRef.current.offsetHeight : 390;

    let left = rightAlign ? rect.right - panelWidth : rect.left;
    if (left + panelWidth > window.innerWidth - 12) {
      left = window.innerWidth - panelWidth - 12;
    }
    if (left < 12) left = 12;

    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;

    let top;
    if (spaceBelow >= panelHeight || spaceBelow >= spaceAbove) {
      top = rect.bottom + 6;
      if (top + panelHeight > window.innerHeight - 12) {
        top = Math.max(12, window.innerHeight - panelHeight - 12);
      }
    } else {
      top = rect.top - panelHeight - 6;
      if (top < 12) top = 12;
    }

    setPanelPos({ top, left });
  }, [rightAlign]);

  useEffect(() => {
    if (!isOpen) return undefined;
    updatePosition();
    const handleEvents = () => updatePosition();
    window.addEventListener("resize", handleEvents);
    window.addEventListener("scroll", handleEvents, true);
    return () => {
      window.removeEventListener("resize", handleEvents);
      window.removeEventListener("scroll", handleEvents, true);
    };
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(updatePosition);
    }
  }, [isOpen, updatePosition, viewMonth, viewYear, preset]);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay(); // 0 = Sun

  const emit = (text, meta) => {
    setInternalValue(text);
    onChange(text, meta);
  };

  const handlePresetClick = (p) => {
    setPreset(p);
    if (singleDate) {
      const d = getSinglePresetDate(p);
      if (d) {
        setStartDate(d);
        setEndDate(null);
        setViewYear(d.getFullYear());
        setViewMonth(d.getMonth());
      }
      return;
    }
    const [s, e] = getPresetRange(p);
    if (s && e) {
      setStartDate(s);
      setEndDate(e);
      setViewYear(s.getFullYear());
      setViewMonth(s.getMonth());
    }
  };

  const handleDayClick = (day) => {
    const clicked = new Date(viewYear, viewMonth, day);

    if (singleDate) {
      setStartDate(clicked);
      setEndDate(null);
      setPreset("");
      return;
    }

    // Start a fresh range when nothing is picked yet or a full range already exists
    if (!startDate || (startDate && endDate)) {
      setStartDate(clicked);
      setEndDate(null);
      setPreset("");
      return;
    }

    // Second click completes the range (clicking before the start swaps them)
    if (clicked < startDate) {
      setEndDate(startDate);
      setStartDate(clicked);
    } else {
      setEndDate(clicked);
    }
    setPreset("");
  };

  const handleApply = () => {
    if (singleDate) {
      if (!startDate) {
        setIsOpen(false);
        return;
      }
      emit(formatDisplayDate(startDate), {
        startDate: toIsoDate(startDate),
        endDate: toIsoDate(startDate),
        preset,
      });
      setIsOpen(false);
      return;
    }

    if (!startDate) {
      setIsOpen(false);
      return;
    }

    // Only one day picked -> treat it as a one-day range
    const finalEnd = endDate || startDate;
    emit(formatRangeLabel(startDate, finalEnd), {
      startDate: toIsoDate(startDate),
      endDate: toIsoDate(finalEnd),
      preset: preset || detectPreset(startDate, finalEnd),
    });
    setIsOpen(false);
  };

  const handleClear = () => {
    setStartDate(null);
    setEndDate(null);
    setPreset("");
    emit(singleDate ? "" : "All Time", { startDate: null, endDate: null, preset: "" });
    setIsOpen(false);
  };

  const getDisplayText = () => {
    if (currentValue instanceof Date) return formatDisplayDate(currentValue);
    const text = typeof currentValue === "string" ? currentValue.trim() : "";
    if (text) return text; // includes "All Time"
    return placeholder;
  };

  /*
   * Day-cell state classes:
   *  - selected  -> blue bg, white text
   *  - in-range  -> light-blue bg, blue text
   *  - today (not selected) -> blue border
   *  - idle      -> transparent
   */
  const getDayClasses = (day) => {
    const d = new Date(viewYear, viewMonth, day);
    const isToday = isSameDay(d, today);
    const isStart = startDate && isSameDay(d, startDate);
    const isEnd = endDate && isSameDay(d, endDate);
    const isSelected = isStart || isEnd;

    let inRange = false;
    const compareEnd = endDate || (hoverDate && startDate && !endDate ? hoverDate : null);
    if (!singleDate && startDate && compareEnd) {
      const lo = startDate < compareEnd ? startDate : compareEnd;
      const hi = startDate < compareEnd ? compareEnd : startDate;
      inRange = d > lo && d < hi;
    }

    if (isSelected) {
      let radius = "!rounded-[6px]";
      if (isStart && !singleDate && (endDate || hoverDate) && !isSameDay(startDate, endDate || hoverDate)) {
        radius = "!rounded-[6px_0_0_6px]";
      }
      if (isEnd && !singleDate && endDate && !isSameDay(startDate, endDate)) {
        radius = "!rounded-[0_6px_6px_0]";
      }
      return `${dayCommonCls} !cursor-pointer !bg-[#0056c3] !text-white !font-extrabold ${radius} !border-0`;
    }

    const todayBorder = isToday ? "!border-[1.5px] !border-[#0056c3]" : "!border-0";
    const weight = isToday ? "!font-bold" : "!font-semibold";

    if (inRange) {
      return `${dayCommonCls} !cursor-pointer !bg-[#eef4ff] !text-[#0056c3] ${weight} !rounded-none ${todayBorder} hover:!bg-[#f3f3fe]`;
    }

    const color = isToday ? "!text-[#0056c3]" : "!text-[#191b23]";
    return `${dayCommonCls} !cursor-pointer !bg-transparent ${color} ${weight} !rounded-[6px] ${todayBorder} hover:!bg-[#f3f3fe] hover:!text-[#0056c3]`;
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className={`${rootCls} ${className}`}>
      <div
        ref={triggerRef}
        className={`${triggerCls} ${disabled ? "!cursor-not-allowed !opacity-60 pointer-events-none" : ""} ${isOpen ? triggerOpenCls : triggerClosedCls}`}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
      >
        <FiCalendar className="text-[#0056c3] text-[14px] shrink-0" />
        <span className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap">{getDisplayText()}</span>
        <FiChevronDown className="text-[13px] text-[#667085] shrink-0" />
      </div>

      {isOpen && (
        <div
          ref={panelRef}
          className={panelCls}
          style={{ top: panelPos.top, left: panelPos.left }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Presets */}
          <div className={presetsCls}>
            {presets.map((p) => (
              <button
                key={p}
                type="button"
                className={`${presetBtnCls} ${preset === p ? presetActiveCls : presetIdleCls}`}
                onClick={() => handlePresetClick(p)}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Month Navigation */}
          <div className={calHeaderCls}>
            <strong className={calTitleCls}>{MONTH_NAMES[viewMonth]} {viewYear}</strong>
            <div className={calNavCls}>
              <button type="button" className={navBtnCls} onClick={prevMonth} title="Previous Month">
                <FiChevronLeft />
              </button>
              <button type="button" className={navBtnCls} onClick={nextMonth} title="Next Month">
                <FiChevronRight />
              </button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className={gridCls}>
            {DAY_NAMES.map((d) => (
              <div key={d} className={dayNameCls}>{d}</div>
            ))}

            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`pad-${i}`} className={`${dayCommonCls} ${dayEmptyCls}`} />
            ))}

            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => (
              <div
                key={day}
                className={getDayClasses(day)}
                onClick={() => handleDayClick(day)}
                onMouseEnter={() => {
                  if (!singleDate && startDate && !endDate) {
                    setHoverDate(new Date(viewYear, viewMonth, day));
                  }
                }}
                onMouseLeave={() => setHoverDate(null)}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className={footerCls}>
            <button type="button" className={clearBtnCls} onClick={handleClear}>
              Clear
            </button>
            <button type="button" className={applyBtnCls} onClick={handleApply}>
              <FiCheck /> {singleDate ? "Select Date" : "Apply Range"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}