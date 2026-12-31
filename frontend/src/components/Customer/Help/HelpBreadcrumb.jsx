import React from "react";
import { useNavigate } from "react-router-dom";
import { FAQ_CATEGORIES } from "./HelpShared";

export default function HelpBreadcrumb({
  selectedCategory = "all",
  onSelectCategory,
  className = "",
}) {
  const navigate = useNavigate();
  const activeCategoryMeta = FAQ_CATEGORIES.find((c) => c.id === selectedCategory);

  return (
    <div className={`w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 pt-4 pb-2 ${className}`}>
      <nav className="flex items-center flex-wrap gap-1.5 text-xs text-neutral-500 font-medium" aria-label="Breadcrumb">
        <button
          type="button"
          onClick={() => navigate("/home")}
          className="hover:text-[#123B3A] transition-colors cursor-pointer bg-transparent border-0 p-0"
        >
          Home
        </button>
        <span className="text-neutral-400">/</span>
        <button
          type="button"
          onClick={() => {
            if (onSelectCategory) onSelectCategory("all");
            else navigate("/help");
          }}
          className={`hover:text-[#123B3A] transition-colors cursor-pointer bg-transparent border-0 p-0 ${
            selectedCategory === "all" ? "text-neutral-900 font-bold" : ""
          }`}
        >
          Help &amp; FAQs
        </button>
        {selectedCategory !== "all" && activeCategoryMeta && (
          <>
            <span className="text-neutral-400">/</span>
            <span className="text-neutral-900 font-bold">
              {activeCategoryMeta.label}
            </span>
          </>
        )}
      </nav>
    </div>
  );
}
