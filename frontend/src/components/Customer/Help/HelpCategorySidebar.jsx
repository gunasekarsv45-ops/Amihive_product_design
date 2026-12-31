import React, { useState } from "react";
import { FiClock, FiMail, FiPhone, FiChevronDown } from "react-icons/fi";
import { FAQ_CATEGORIES } from "./HelpShared";

export default function HelpCategorySidebar({
  selectedCategory = "all",
  onSelectCategory,
  allFaqsCount = 0,
  categoryCountMap = {},
  storeInfo = null,
  searchQuery = "",
  onSearchChange,
}) {
  const [isOpen, setIsOpen] = useState(false);

  const nav = (
    <nav className="mt-3 space-y-1" aria-label="FAQ Topics">
      {FAQ_CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        const isActive = selectedCategory === cat.id;
        const count = cat.id === "all" ? allFaqsCount : (categoryCountMap[cat.id] ?? 0);

        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              onSelectCategory(cat.id);
              if (onSearchChange) onSearchChange("");
              // collapse on mobile after selection
              setIsOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer text-left ${
              isActive
                ? "bg-[#123B3A] text-white shadow-sm font-semibold"
                : "text-neutral-700 hover:bg-neutral-100/80"
            }`}
          >
            <div className="flex items-center gap-3">
              <Icon
                className={`text-base shrink-0 ${
                  isActive ? "text-[#C7A66A]" : "text-neutral-500"
                }`}
              />
              <span>{cat.label}</span>
            </div>
            <span
              className={`text-[11px] px-2 py-0.5 rounded-full font-mono font-semibold ${
                isActive
                  ? "bg-white/20 text-white"
                  : "bg-neutral-100 text-neutral-500"
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </nav>
  );

  const hasHours = Boolean(storeInfo?.supportHours);
  const hasEmail = Boolean(storeInfo?.supportEmail);
  const hasPhone = Boolean(storeInfo?.phoneNumber);

  const callout = (hasHours || hasEmail || hasPhone) ? (
    <div className="mt-6 pt-5 border-t border-neutral-100 bg-[#F7F6F2] -mx-5 -mb-5 p-5 rounded-b-2xl">
      {hasHours && (
        <>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#123B3A] mb-1">
            <FiClock className="text-[#C7A66A]" />
            <span>Concierge Hours</span>
          </div>
          <p className="text-xs text-neutral-600 leading-relaxed">
            {storeInfo.supportHours}
          </p>
        </>
      )}
      {(hasEmail || hasPhone) && (
        <div className={`${hasHours ? "mt-3 " : ""}flex flex-col gap-1.5 text-xs text-[#123B3A] font-semibold`}>
          {hasEmail && (
            <div className="flex items-center gap-2">
              <FiMail className="text-[#C7A66A]" />
              <a
                href={`mailto:${storeInfo.supportEmail}`}
                className="hover:underline"
              >
                {storeInfo.supportEmail}
              </a>
            </div>
          )}
          {hasPhone && (
            <div className="flex items-center gap-2 text-neutral-600 font-normal">
              <FiPhone className="text-[#C7A66A]" />
              <a href={`tel:${storeInfo.phoneNumber}`} className="hover:underline">
                {storeInfo.phoneNumber}
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  ) : null;

  return (
    <aside className="lg:col-span-4 bg-white rounded-2xl border border-neutral-200/80 shadow-sm lg:sticky lg:top-24">

      {/* ── Mobile: collapsible header ── */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="w-full flex items-center justify-between p-5 cursor-pointer"
          aria-expanded={isOpen}
        >
          <span className="font-headline-md text-sm font-bold uppercase tracking-wider text-[#123B3A]">
            Browse by Category
          </span>
          <FiChevronDown
            className={`text-[#123B3A] text-base transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {isOpen && (
          <div className="px-5 pb-5 border-t border-neutral-100">
            {nav}
            {callout}
          </div>
        )}
      </div>

      {/* ── Desktop: always expanded ── */}
      <div className="hidden lg:block p-5">
        <h2 className="font-headline-md text-sm font-bold uppercase tracking-wider text-[#123B3A] pb-3 border-b border-neutral-100">
          Browse by Category
        </h2>
        {nav}
        {callout}
      </div>

    </aside>
  );
}
