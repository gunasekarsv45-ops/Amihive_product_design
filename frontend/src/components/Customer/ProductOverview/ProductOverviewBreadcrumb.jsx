import React from "react";
import { useNavigate } from "react-router-dom";

export default function ProductOverviewBreadcrumb({
  category = "Watches",
  model = "",
  reference = "",
  calibre = "",
}) {
  const navigate = useNavigate();

  return (
    <section className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 pt-space-md pb-space-sm">
      <div className="flex flex-wrap items-center justify-between gap-space-sm">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-space-xs font-label-sm text-label-sm tracking-wider uppercase text-on-surface-variant"
        >
          <button
            onClick={() => navigate("/")}
            className="hover:text-primary transition-colors cursor-pointer bg-transparent border-none p-0 text-inherit font-inherit"
          >
            Home
          </button>
          {category && (
            <>
              <span>/</span>
              <button
                onClick={() => navigate("/products")}
                className="hover:text-primary transition-colors cursor-pointer bg-transparent border-none p-0 text-inherit font-inherit"
              >
                {category}
              </button>
            </>
          )}
          {model && (
            <>
              <span>/</span>
              <span className="text-primary font-bold">{model}</span>
            </>
          )}
        </nav>
        <div className="flex items-center gap-space-md font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">
          {reference && (
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
              {reference}
            </span>
          )}
          {reference && calibre && <span className="hidden sm:inline text-outline">|</span>}
          {calibre && <span className="hidden sm:inline">{calibre}</span>}
        </div>
      </div>
    </section>
  );
}
