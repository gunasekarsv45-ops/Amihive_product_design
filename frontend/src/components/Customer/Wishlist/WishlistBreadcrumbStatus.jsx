import React from "react";
import { useNavigate } from "react-router-dom";
import { FiShare2, FiShoppingBag } from "react-icons/fi";

export default function WishlistBreadcrumbStatus({
  totalItems = 0,
  onShare,
  onMoveAllToCart,
}) {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-space-sm mb-space-md">
      {/* Breadcrumb Navigation */}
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
        <button
          onClick={() => navigate("/products")}
          type="button"
          className="hover:text-primary transition-colors cursor-pointer bg-transparent border-none p-0 uppercase"
        >
          Atelier
        </button>
        <span className="text-outline-variant font-mono">/</span>
        <span className="text-primary font-bold">Curated Wishlist</span>
      </nav>

      {/* Right: Status Tag & Quick Action Pill Buttons */}
      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
        <div className="flex items-center gap-space-xs font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant bg-surface-container-high px-space-sm py-1.5 rounded-lg border border-outline-variant/15">
          <span className="w-2 h-2 rounded-full bg-[#C7A66A] animate-pulse"></span>
          <span className="font-mono text-[11px] font-bold text-primary">
            VAULT REGISTRY: {totalItems} {totalItems === 1 ? "ALLOCATION" : "ALLOCATIONS"} HELD
          </span>
        </div>

        {totalItems > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={onShare}
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline-variant/20 text-xs font-semibold text-primary transition-colors cursor-pointer"
              title="Share private vault registry link"
            >
              <FiShare2 className="text-[#C7A66A]" size={13} />
              <span>Share Vault</span>
            </button>

            {onMoveAllToCart && (
              <button
                onClick={onMoveAllToCart}
                type="button"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary hover:bg-[#0D2D2C] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <FiShoppingBag size={13} className="text-[#C7A66A]" />
                <span>Move All to Cart</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
