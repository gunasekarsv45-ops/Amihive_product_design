import React, { useState, useRef, useEffect } from "react";
import { FiShoppingBag, FiCheck, FiLoader } from "react-icons/fi";

const DEFAULT_LABELS = {
  idle: "Add to Cart",
  loading: "Adding...",
  done: "Added!",
};

export default function AddToCartButton({
  onAdd,
  className = "",
  disabled = false,
  labels = DEFAULT_LABELS,
}) {
  const mergedLabels = { ...DEFAULT_LABELS, ...labels };
  const [status, setStatus] = useState("idle"); // idle | loading | done
  const [ripples, setRipples] = useState([]);
  const timers = useRef([]);

  // clear pending timers on unmount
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
    addRipple(e);
    setStatus("loading");

    Promise.all([
      onAdd ? onAdd(e) : Promise.resolve(),
      new Promise((r) => setTimeout(r, 650)),
    ])
      .then(() => {
        setStatus("done");
        later(() => setStatus("idle"), 1800);
      })
      .catch((err) => {
        console.error(err);
        setStatus("idle");
      })
      .finally(() => {
        // Complete click action
      });
  };

  const isBusy = status !== "idle";

  return (
<button
        type="button"
        onClick={handleClick}
        disabled={isBusy || disabled}
        aria-live="polite"
        className={`relative flex h-10 w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl transition-all duration-300 select-none active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f7a5c] disabled:pointer-events-none disabled:opacity-50 ${
          status === "done" ? "bg-[#1f9d55]" : "bg-[#2f7a5c] hover:bg-[#25634a]"
        } ${className}`}
      >
        {/* Active expansion pill (only expands on click / loading / done - NOT on hover) */}
        <span
          className={`z-2 flex h-8 items-center justify-center overflow-hidden transition-all duration-300 ease-out text-white ${
            isBusy
              ? `w-[calc(100%-0.5rem)] rounded-lg px-3 ${status === "done" ? "bg-[#1f9d55]" : "bg-[#25634a]"}`
              : "w-8 rounded-full shrink-0"
          }`}
        >
          {status === "idle" && (
            <span key="idle-icon" className="mtc-anim flex items-center justify-center">
              <FiShoppingBag size={15} />
            </span>
          )}
          {status === "loading" && (
            <span key="loading" className="mtc-anim flex items-center justify-center gap-2">
              <FiLoader size={16} className="animate-spin shrink-0" />
              <span className="text-xs sm:text-sm font-bold tracking-wide uppercase whitespace-nowrap animate-[mtc-text-in_.25s_ease-out]">
                {mergedLabels.loading}
              </span>
            </span>
          )}
          {status === "done" && (
            <span key="done" className="mtc-anim flex items-center justify-center gap-2">
              <FiCheck size={18} strokeWidth={3} className="shrink-0 animate-[mtc-pop_.4s_ease-out]" />
              <span className="text-xs sm:text-sm font-bold tracking-wide uppercase whitespace-nowrap animate-[mtc-text-in_.25s_ease-out]">
                {mergedLabels.done}
              </span>
            </span>
          )}
        </span>

        {/* Idle label: visible during idle, collapses cleanly when clicked/animating (NOT on hover) */}
        <span
          className={`z-1 flex h-full items-center justify-center overflow-hidden font-bold tracking-wide whitespace-nowrap text-white uppercase transition-all duration-300 ease-out ${
            isBusy
              ? "w-0 opacity-0 translate-x-2.5 text-[0px] px-0"
              : "w-28 sm:w-32 text-xs sm:text-sm px-1"
          }`}
        >
          <span key="idle-label" className="mtc-anim">
            {mergedLabels.idle}
          </span>
        </span>

        {/* click ripples */}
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

export const MoveToCartButton = AddToCartButton;
