// Shared date-range helpers used by MasterDatePicker, the dashboard and list pages.
// All dates are handled in LOCAL time (never toISOString, which shifts to UTC).

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const RANGE_PRESETS = [
  "Today",
  "Yesterday",
  "Last 7 Days",
  "Last 30 Days",
  "This Week",
  "Last Week",
  "This Month",
  "This Year",
];

export const SINGLE_PRESETS = ["Today", "Tomorrow", "In 7 Days", "In 30 Days"];

const pad2 = (n) => String(n).padStart(2, "0");

export const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

export const isSameDay = (a, b) =>
  Boolean(a && b) &&
  a.getDate() === b.getDate() &&
  a.getMonth() === b.getMonth() &&
  a.getFullYear() === b.getFullYear();

/** Date -> "YYYY-MM-DD" (local) */
export const toIsoDate = (d) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

/** Date -> "Dec 4, 2026" */
export const formatDisplayDate = (d) =>
  `${MONTH_NAMES[d.getMonth()].slice(0, 3)} ${d.getDate()}, ${d.getFullYear()}`;

/** (start, end) -> "Dec 1, 2026 – Dec 4, 2026" or a single date when both are the same day */
export const formatRangeLabel = (start, end) => {
  if (!start) return "";
  if (!end || isSameDay(start, end)) return formatDisplayDate(start);
  return `${formatDisplayDate(start)} – ${formatDisplayDate(end)}`;
};

const validDate = (y, m, d) => {
  const dt = new Date(y, m, d);
  return dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d ? dt : null;
};

const monthIndex = (name) =>
  MONTH_NAMES.findIndex(
    (n) => n.slice(0, 3).toLowerCase() === String(name).slice(0, 3).toLowerCase()
  );

/**
 * Parses "Dec 4, 2026", "4 Dec 2026", "2026-12-04", "2026-12-04T10:20:00" or a Date
 * into a local Date at 00:00. Returns null when it cannot be understood.
 */
export function parseDisplayDate(val) {
  if (val instanceof Date) return isNaN(val.getTime()) ? null : startOfDay(val);
  if (!val || typeof val !== "string") return null;
  const t = val.trim();
  if (!t) return null;

  let m = t.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return validDate(Number(m[1]), Number(m[2]) - 1, Number(m[3]));

  m = t.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})$/);
  if (m) {
    const idx = monthIndex(m[1]);
    if (idx >= 0) return validDate(Number(m[3]), idx, Number(m[2]));
  }

  m = t.match(/^(\d{1,2})\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})$/);
  if (m) {
    const idx = monthIndex(m[2]);
    if (idx >= 0) return validDate(Number(m[3]), idx, Number(m[1]));
  }

  const d = new Date(t);
  return isNaN(d.getTime()) ? null : startOfDay(d);
}

/** Named preset -> [startDate, endDate] (Date objects). Unknown name -> [null, null]. */
export function getPresetRange(name) {
  const today = startOfDay(new Date());
  switch (name) {
    case "Today":
      return [today, new Date(today)];
    case "Yesterday": {
      const y = addDays(today, -1);
      return [y, new Date(y)];
    }
    case "Last 7 Days":
      return [addDays(today, -6), new Date(today)];
    case "Last 30 Days":
      return [addDays(today, -29), new Date(today)];
    case "This Week": {
      const dow = today.getDay();
      const diff = dow === 0 ? -6 : 1 - dow; // week starts Monday
      return [addDays(today, diff), new Date(today)];
    }
    case "Last Week": {
      const dow = today.getDay();
      const diff = dow === 0 ? -6 : 1 - dow;
      const prevMon = addDays(addDays(today, diff), -7);
      return [prevMon, addDays(prevMon, 6)];
    }
    case "This Month":
      return [new Date(today.getFullYear(), today.getMonth(), 1), new Date(today)];
    case "This Year":
      return [new Date(today.getFullYear(), 0, 1), new Date(today)];
    default:
      return [null, null];
  }
}

/** Single-date picker presets ("Tomorrow", "In 7 Days"...) -> Date */
export function getSinglePresetDate(name) {
  const today = startOfDay(new Date());
  switch (name) {
    case "Today":
      return today;
    case "Tomorrow":
      return addDays(today, 1);
    case "In 7 Days":
      return addDays(today, 7);
    case "In 30 Days":
      return addDays(today, 30);
    default:
      return null;
  }
}

/** If (start, end) equals one of the named presets, returns its name, else "" */
export function detectPreset(start, end) {
  if (!start || !end) return "";
  const s = toIsoDate(start);
  const e = toIsoDate(end);
  for (const name of RANGE_PRESETS) {
    const [ps, pe] = getPresetRange(name);
    if (ps && pe && toIsoDate(ps) === s && toIsoDate(pe) === e) return name;
  }
  return "";
}

/**
 * Understands every value MasterDatePicker can hold:
 *   "Last 7 Days" | "Today" | "Dec 4, 2026" | "Dec 1, 2026 – Dec 4, 2026" | "2026-12-01 - 2026-12-04"
 * "All Time", "", placeholders -> null (meaning: no date filter)
 * Returns { startDate: Date, endDate: Date, preset: string, label: string } or null.
 */
export function parseDateRangeValue(value) {
  if (!value || typeof value !== "string") return null;
  const t = value.trim();
  if (!t || t.toLowerCase() === "all time") return null;

  let start = null;
  let end = null;
  let presetName = "";

  const named = RANGE_PRESETS.find((p) => p.toLowerCase() === t.toLowerCase());
  if (named) {
    presetName = named;
    [start, end] = getPresetRange(named);
  } else {
    const parts = t.split(/\s*[–—]\s*|\s+-\s+|\s+to\s+/i);
    if (parts.length >= 2) {
      start = parseDisplayDate(parts[0]);
      end = parseDisplayDate(parts[1]);
    } else {
      start = parseDisplayDate(t);
      end = start ? new Date(start) : null;
    }
  }

  if (!start || !end) return null;
  if (end < start) [start, end] = [end, start];

  return {
    startDate: start,
    endDate: end,
    preset: presetName || detectPreset(start, end),
    label: formatRangeLabel(start, end),
  };
}

/**
 * List-page helper: does `dateLike` (ISO string / display string / Date) fall inside the
 * range held by the picker value? No active range -> always true.
 */
export function matchesDateFilter(dateLike, filterValue) {
  const range = parseDateRangeValue(filterValue);
  if (!range) return true;
  const d = parseDisplayDate(dateLike);
  if (!d) return false;
  return d >= range.startDate && d <= range.endDate;
}