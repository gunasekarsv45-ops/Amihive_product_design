import React from "react";
import { FiSearch, FiX } from "react-icons/fi";

const QUICK_SEARCH_TAGS = [
  "Track Order",
  "Vault Return",
  "Warranty",
  "Authenticity",
  "Delivery Timeline",
];

export default function HelpHeroSearch({
  searchQuery = "",
  onSearchChange,
  onTagClick,
}) {
  return (
    <section className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-6 sm:py-8">
      <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-3">
        <span className="inline-block px-3 py-1 rounded-full bg-[#123B3A]/10 text-[#123B3A] font-label-caps text-xs tracking-wider">
          CONCIERGE &amp; KNOWLEDGE DESK
        </span>
        <h1 className="font-headline-md text-2xl sm:text-3xl lg:text-4xl font-bold text-neutral-900 tracking-tight">
          How Can Our Atelier Assist You?
        </h1>
        <p className="font-body-md text-xs sm:text-sm text-neutral-600 max-w-xl">
          Search for order tracking, insured delivery timelines, 2-year movement warranty, or bespoke horology inquiries.
        </p>

        {/* Search Input Bar */}
        <div className="w-full max-w-2xl mt-2 relative">
          <div className="relative flex items-center">
            <FiSearch className="absolute left-4 text-neutral-400 text-lg pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search answers, policies, order coordinates..."
              className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-white border border-neutral-200/90 shadow-sm focus:border-[#123B3A] focus:ring-2 focus:ring-[#123B3A]/15 text-sm sm:text-base outline-none transition-all placeholder:text-neutral-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-3.5 p-1 rounded-full text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer bg-transparent border-0"
                aria-label="Clear search"
              >
                <FiX className="text-base" />
              </button>
            )}
          </div>
        </div>

        {/* Quick Suggestion Pills */}
        <div className="flex items-center gap-2 flex-wrap justify-center mt-2">
          <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
            Popular:
          </span>
          {QUICK_SEARCH_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => (onTagClick ? onTagClick(tag) : onSearchChange(tag))}
              className="px-2.5 py-1 rounded-full bg-white hover:bg-neutral-100 text-neutral-700 text-xs font-medium border border-neutral-200/80 transition-colors cursor-pointer shadow-2xs"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
