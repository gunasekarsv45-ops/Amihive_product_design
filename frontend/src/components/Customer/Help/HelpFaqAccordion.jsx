import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiChevronDown, FiHelpCircle } from "react-icons/fi";
import { FAQ_CATEGORIES } from "./HelpShared";

export default function HelpFaqAccordion({
  faqs = [],
  openFaqId,
  onToggle,
  selectedCategory = "all",
  searchQuery = "",
  onResetFilter,
}) {
  const categoryLabel =
    selectedCategory === "all"
      ? "Frequently Asked Questions"
      : FAQ_CATEGORIES.find((c) => c.id === selectedCategory)?.label;

  return (
    <div className="lg:col-span-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-headline-md text-xl sm:text-2xl font-bold text-neutral-900">
          {categoryLabel}
        </h2>
        {searchQuery && (
          <span className="text-xs text-neutral-500">
            Results for &ldquo;<strong className="text-neutral-800">{searchQuery}</strong>&rdquo;
          </span>
        )}
      </div>

      {faqs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-neutral-200/80 p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-neutral-100 text-neutral-400 mx-auto flex items-center justify-center text-3xl mb-3">
            <FiHelpCircle />
          </div>
          <h3 className="font-headline-md text-lg font-bold text-neutral-800 mb-1">
            {searchQuery ? "No matching answers found" : "No FAQs currently available"}
          </h3>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-md mx-auto mb-6">
            {searchQuery
              ? "We could not find an exact match for your search. Try another query or send a query directly to our concierge team."
              : "Our knowledge base entries will appear once loaded. In the meantime, you can message our concierge desk below."}
          </p>
          <button
            type="button"
            onClick={onResetFilter}
            className="px-5 py-2.5 rounded-xl bg-[#123B3A] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#0D2D2C] transition-all cursor-pointer"
          >
            Reset Search Filter
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {faqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden shadow-xs ${
                  isOpen
                    ? "border-[#123B3A] shadow-md ring-1 ring-[#123B3A]/10"
                    : "border-neutral-200/80 hover:border-neutral-300"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggle(faq.id)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer bg-transparent border-0"
                >
                  <div className="flex items-start sm:items-center gap-3">
                    {faq.popular && (
                      <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-[#C7A66A]/20 text-[#8F6F2D] text-[10px] font-bold uppercase tracking-wider shrink-0">
                        Popular
                      </span>
                    )}
                    <h3 className="text-sm sm:text-base font-bold text-neutral-900 leading-snug">
                      {faq.question}
                    </h3>
                  </div>
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                      isOpen
                        ? "bg-[#123B3A] text-white rotate-180"
                        : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    <FiChevronDown className="text-sm" />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-neutral-600 leading-relaxed border-t border-neutral-100">
                        <p>{faq.answer}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
