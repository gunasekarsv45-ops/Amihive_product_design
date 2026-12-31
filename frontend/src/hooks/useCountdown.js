import { useEffect, useMemo, useState } from "react";

const toMs = (v) => {
  const t = v ? new Date(v).getTime() : NaN;
  return Number.isNaN(t) ? null : t;
};

export const pad = (n) => String(n).padStart(2, "0");

/**
 * Live countdown. serverTime (from the API) corrects the browser clock,
 * so the timer is right even when the user's device time is wrong.
 */
export function useCountdown(endsAt, serverTime) {
  const [now, setNow] = useState(() => Date.now());
  const end = toMs(endsAt);

  const offset = useMemo(() => {
    const s = toMs(serverTime);
    return s ? s - Date.now() : 0;
  }, [serverTime]);

  useEffect(() => {
    if (!end) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [end]);

  if (!end) {
    return { expired: true, total: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const total = Math.max(0, end - (now + offset));
  return {
    expired: total <= 0,
    total,
    days: Math.floor(total / 86400000),
    hours: Math.floor((total / 3600000) % 24),
    minutes: Math.floor((total / 60000) % 60),
    seconds: Math.floor((total / 1000) % 60),
  };
}

export function formatRemaining(c) {
  if (c.days > 0) return `${c.days}d ${pad(c.hours)}h ${pad(c.minutes)}m`;
  return `${pad(c.hours)}:${pad(c.minutes)}:${pad(c.seconds)}`;
}

/** Forces a re-render every intervalMs (keeps one-shot formatters fresh). */
export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}