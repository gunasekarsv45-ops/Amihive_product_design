import React, { useState, useRef, useEffect } from "react";
import { FiBell, FiCheck, FiLoader } from "react-icons/fi";

export default function NotifyMeButton({
  subscribed = false,
  onToggle,
  className = "",
  disabled = false,
}) {
  const [status, setStatus] = useState("idle"); // idle | loading | done
  const [doneText, setDoneText] = useState("We'll Notify You!");
  const [loadingText, setLoadingText] = useState("Subscribing...");
  const [ripples, setRipples] = useState([]);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const later = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
  };

  const addRipple = (e) => {
    if (!e || !e.currentTarget) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
    const y = e.clientY ? e.clientY - rect.top : rect.height / 2;
    setRipples((r) => [...r, { id, x, y }]);
    later(() => setRipples((r) => r.filter((rp) => rp.id !== id)), 650);
  };

  const handleClick = (e) => {
    if (e) {
      if (e.preventDefault) e.preventDefault();
      if (e.stopPropagation) e.stopPropagation();
    }
    if (status !== "idle" || disabled) return;

    const wasSubscribed = subscribed;
    setLoadingText(wasSubscribed ? "Turning Off..." : "Subscribing...");
    setDoneText(wasSubscribed ? "Alert Turned Off" : "We'll Notify You!");

    addRipple(e);
    setStatus("loading");

    Promise.all([
      onToggle ? Promise.resolve(onToggle(e)) : Promise.resolve(true),
      new Promise((r) => setTimeout(r, 650)),
    ])
      .then(([result]) => {
        if (result === false) {
          setStatus("idle");
          return;
        }
        setStatus("done");
        later(() => setStatus("idle"), 1800);
      })
      .catch(() => {
        setStatus("idle");
      });
  };

  const isBusy = status !== "idle";
  const idleLabel = subscribed ? "We will notify you" : "Notify Me";

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isBusy || disabled}
      aria-live="polite"
      className={`relative flex h-10 w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl transition-all duration-300 select-none active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123B3A] disabled:pointer-events-none disabled:opacity-50 ${
        status === "done"
          ? "bg-[#1f9d55]"
          : subscribed
          ? "bg-[#34745F] hover:bg-[#2a5e4d]"
          : "bg-[#123B3A] hover:bg-[#0D2D2C]"
      } ${className}`}
    >
      {/* Active expansion pill (expands on click / loading / done) */}
      <span
        className={`z-2 flex h-8 items-center justify-center overflow-hidden transition-all duration-300 ease-out text-white ${
          isBusy
            ? `w-[calc(100%-0.5rem)] rounded-lg px-3 ${
                status === "done"
                  ? "bg-[#1f9d55]"
                  : subscribed
                  ? "bg-[#2a5e4d]"
                  : "bg-[#0D2D2C]"
              }`
            : "w-8 rounded-full shrink-0"
        }`}
      >
        {status === "idle" && (
          <span key="idle-icon" className="mtc-anim flex items-center justify-center">
            {subscribed ? (
              <FiCheck size={15} strokeWidth={2.5} />
            ) : (
              <FiBell size={15} />
            )}
          </span>
        )}
        {status === "loading" && (
          <span key="loading" className="mtc-anim flex items-center justify-center gap-2">
            <FiLoader size={16} className="animate-spin shrink-0" />
            <span className="text-xs sm:text-sm font-bold tracking-wide uppercase whitespace-nowrap animate-[mtc-text-in_.25s_ease-out]">
              {loadingText}
            </span>
          </span>
        )}
        {status === "done" && (
          <span key="done" className="mtc-anim flex items-center justify-center gap-2">
            <FiCheck
              size={18}
              strokeWidth={3}
              className="shrink-0 animate-[mtc-pop_.4s_ease-out]"
            />
            <span className="text-xs sm:text-sm font-bold tracking-wide uppercase whitespace-nowrap animate-[mtc-text-in_.25s_ease-out]">
              {doneText}
            </span>
          </span>
        )}
      </span>

      {/* Idle label: visible during idle, collapses cleanly when clicked/animating */}
      <span
        className={`z-1 flex h-full items-center justify-center overflow-hidden font-bold tracking-wide whitespace-nowrap text-white uppercase transition-all duration-300 ease-out ${
          isBusy
            ? "w-0 opacity-0 translate-x-2.5 text-[0px] px-0"
            : subscribed
            ? "w-36 sm:w-44 text-[11px] sm:text-xs px-1"
            : "w-28 sm:w-32 text-xs sm:text-sm px-1"
        }`}
      >
        <span key="idle-label" className="mtc-anim truncate">
          {idleLabel}
        </span>
      </span>

      {/* Click ripples */}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="mtc-anim pointer-events-none absolute -mt-2.5 -ml-2.5 h-5 w-5 animate-[mtc-ripple_.6s_ease-out_forwards] rounded-full bg-white/45"
          style={{ left: r.x, top: r.y }}
        />
      ))}
    </button>
  );
}
