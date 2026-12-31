import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FiPackage,
  FiRotateCcw,
  FiShield,
  FiMessageSquare,
  FiArrowRight,
} from "react-icons/fi";

export default function HelpQuickTiles({ onSelectCategory, onScrollToForm }) {
  const navigate = useNavigate();

  const handleReturnsClick = () => {
    if (onSelectCategory) onSelectCategory("returns");
    const target = document.getElementById("faq-accordion");
    if (target) target.scrollIntoView({ behavior: "smooth" });
  };

  const handleWarrantyClick = () => {
    if (onSelectCategory) onSelectCategory("authenticity");
    const target = document.getElementById("faq-accordion");
    if (target) target.scrollIntoView({ behavior: "smooth" });
  };

  const handleConciergeClick = () => {
    if (onScrollToForm) {
      onScrollToForm();
    } else {
      const formSection = document.getElementById("concierge-form");
      if (formSection) formSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
      {/* Mobile → 2×2 bento grid | lg → 4-col row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">

        {/* Tile 1: Track Orders */}
        <div
          onClick={() => navigate("/orders")}
          className="group p-4 sm:p-5 bg-white rounded-2xl border border-neutral-200/80 shadow-md hover:shadow-xl hover:border-[#123B3A] transition-all cursor-pointer flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4"
        >
          <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-[#123B3A]/10 text-[#123B3A] flex items-center justify-center text-lg sm:text-2xl shrink-0 group-hover:bg-[#123B3A] group-hover:text-white transition-colors">
            <FiPackage />
          </div>
          <div>
            <h2 className="font-headline-md text-xs sm:text-sm font-bold text-neutral-900 group-hover:text-[#123B3A] leading-tight">
              Track Orders
            </h2>
            <p className="text-[11px] sm:text-xs text-neutral-500 mt-1 leading-snug">
              View milestone dispatch and real-time courier updates.
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-[#123B3A] mt-2 group-hover:underline">
              Track Manifest <FiArrowRight className="text-[10px]" />
            </span>
          </div>
        </div>

        {/* Tile 2: 7-Day Vault Return */}
        <div
          onClick={handleReturnsClick}
          className="group p-4 sm:p-5 bg-white rounded-2xl border border-neutral-200/80 shadow-md hover:shadow-xl hover:border-[#123B3A] transition-all cursor-pointer flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4"
        >
          <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-[#C7A66A]/15 text-[#8F6F2D] flex items-center justify-center text-lg sm:text-2xl shrink-0 group-hover:bg-[#C7A66A] group-hover:text-[#0D2D2C] transition-colors">
            <FiRotateCcw />
          </div>
          <div>
            <h2 className="font-headline-md text-xs sm:text-sm font-bold text-neutral-900 group-hover:text-[#123B3A] leading-tight">
              7-Day Vault Return
            </h2>
            <p className="text-[11px] sm:text-xs text-neutral-500 mt-1 leading-snug">
              Hassle-free complimentary return pickup policy.
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-[#8F6F2D] mt-2 group-hover:underline">
              View Policy <FiArrowRight className="text-[10px]" />
            </span>
          </div>
        </div>

        {/* Tile 3: Movement Warranty */}
        <div
          onClick={handleWarrantyClick}
          className="group p-4 sm:p-5 bg-white rounded-2xl border border-neutral-200/80 shadow-md hover:shadow-xl hover:border-[#123B3A] transition-all cursor-pointer flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4"
        >
          <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center text-lg sm:text-2xl shrink-0 group-hover:bg-teal-800 group-hover:text-white transition-colors">
            <FiShield />
          </div>
          <div>
            <h2 className="font-headline-md text-xs sm:text-sm font-bold text-neutral-900 group-hover:text-[#123B3A] leading-tight">
              Movement Warranty
            </h2>
            <p className="text-[11px] sm:text-xs text-neutral-500 mt-1 leading-snug">
              2-year atelier mechanical calibre warranty coverage.
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-teal-800 mt-2 group-hover:underline">
              Check Coverage <FiArrowRight className="text-[10px]" />
            </span>
          </div>
        </div>

        {/* Tile 4: Atelier Concierge */}
        <div
          onClick={handleConciergeClick}
          className="group p-4 sm:p-5 bg-white rounded-2xl border border-neutral-200/80 shadow-md hover:shadow-xl hover:border-[#123B3A] transition-all cursor-pointer flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4"
        >
          <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-[#0D2D2C]/10 text-[#0D2D2C] flex items-center justify-center text-lg sm:text-2xl shrink-0 group-hover:bg-[#0D2D2C] group-hover:text-white transition-colors">
            <FiMessageSquare />
          </div>
          <div>
            <h2 className="font-headline-md text-xs sm:text-sm font-bold text-neutral-900 group-hover:text-[#123B3A] leading-tight">
              Atelier Concierge
            </h2>
            <p className="text-[11px] sm:text-xs text-neutral-500 mt-1 leading-snug">
              Direct inquiry desk with horological specialists.
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-[#0D2D2C] mt-2 group-hover:underline">
              Message Team <FiArrowRight className="text-[10px]" />
            </span>
          </div>
        </div>

      </div>
    </section>
  );
}
