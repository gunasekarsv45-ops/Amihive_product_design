import React from "react";
import { useNavigate } from "react-router-dom";

export default function CartBreadcrumbStatus() {
  const navigate = useNavigate();

  return (
    <div className="mb-space-md">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-space-xs font-label-md text-label-md uppercase tracking-wider text-outline"
      >
        <button
          onClick={() => navigate("/")}
          type="button"
          className="hover:text-primary transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
        >
          Home
        </button>
        <span className="text-outline-variant font-mono">/</span>
        <span className="text-primary font-bold">Shopping Cart</span>
      </nav>
    </div>
  );
}
