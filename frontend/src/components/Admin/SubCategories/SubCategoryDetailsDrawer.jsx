import React, { useMemo } from "react";
import {
  FiX,
  FiFolder,
  FiLayers,
  FiEdit2,
  FiTrash2,
  FiPackage,
  FiShoppingBag,
  FiLink,
} from "react-icons/fi";
import { getImageUrl } from "../../../services/auth/apiClient";
import { slugify } from "../Products/ProductsShared";

export default function SubCategoryDetailsDrawer({
  subcategory,
  products = [],
  onClose,
  onEdit,
  onDelete,
}) {
  if (!subcategory) return null;

  const subcategoryName = subcategory.name || "Subcategory Details";
  const parentCategoryName = subcategory.parentCat || "Mens Watches";
  const catalogSection = subcategory.catalogSection || "Watches";
  const description =
    subcategory.description ||
    `Level 2 specialized classification under ${parentCategoryName}.`;

  const previewSlug = `/${slugify(catalogSection)}/${slugify(
    subcategory.catalogSubPath || subcategoryName
  )}`;

  // Find linked products for this subcategory
  const matchedProducts = useMemo(() => {
    if (!subcategoryName) return [];
    const target = subcategoryName.trim().toLowerCase();
    const parentTarget = parentCategoryName.trim().toLowerCase();

    return products.filter((p) => {
      const cat = String(p.category || "").trim().toLowerCase();
      const sub = String(p.subcategory || "").trim().toLowerCase();
      const path = String(p.catalogPath || "").trim().toLowerCase();

      return (
        sub === target ||
        cat === target ||
        path.includes(target) ||
        (cat.includes(">") &&
          cat.split(">").some((part) => part.trim().toLowerCase() === target)) ||
        (sub === "" && cat === parentTarget)
      );
    });
  }, [subcategoryName, parentCategoryName, products]);

  const totalInStock = matchedProducts.filter(
    (p) => (p.stock ?? 1) > 0 || (p.inventoryCount !== undefined && p.inventoryCount > 0)
  ).length;

  const isActive = subcategory.status === "Active";

  return (
    <div
      className="contents max-[980px]:flex max-[980px]:fixed max-[980px]:inset-0 max-[980px]:bg-[#191b23]/55 max-[980px]:backdrop-blur-[4px] max-[980px]:z-[9999] max-[980px]:items-center max-[980px]:justify-center max-[980px]:p-4 max-[980px]:box-border font-['Manrope',Inter,system-ui,sans-serif]"
      onClick={onClose}
    >
      <aside
        className="bg-white border border-[#c2c6d5]/70 rounded-xl shadow-[0_4px_16px_rgba(25,27,35,0.06)] p-5 min-h-[480px] flex flex-col box-border text-[#191b23] relative z-10 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden max-[980px]:relative max-[980px]:w-[min(540px,100%)] max-[980px]:max-h-[88vh] max-[980px]:overflow-y-auto max-[980px]:shadow-[0_20px_60px_rgba(0,0,0,0.25)] max-[980px]:rounded-[14px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2.5 pb-3 border-b border-[#ededf8]">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg grid place-items-center text-sm bg-[#fef3c7] text-[#92400e] border border-[#fde68a]">
              <FiFolder />
            </span>
            <h3 className="m-0 text-[15px] font-extrabold text-[#191b23] tracking-[-0.01em]">
              Subcategory Details
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-extrabold ${
                isActive
                  ? "bg-[#ddf7e4] text-[#159a43]"
                  : "bg-[#ededf8] text-[#667085]"
              }`}
            >
              <i className="w-1.5 h-1.5 rounded-full bg-current" />
              {subcategory.status || "Active"}
            </span>
            <button
              type="button"
              className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] grid place-items-center cursor-pointer shrink-0 transition-colors"
              onClick={onClose}
              title="Close details"
              aria-label="Close details"
            >
              <FiX size={16} />
            </button>
          </div>
        </div>

        {/* Identity Card */}
        <div className="mt-4 flex items-center gap-3.5 p-3.5 bg-[#f8fafe] border border-[#edf0f6] rounded-xl">
          <span className="w-12 h-12 shrink-0 rounded-xl grid place-items-center text-xl shadow-xs border overflow-hidden bg-[#fef3c7] text-[#92400e] border-[#fde68a]">
            <FiFolder size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <strong className="text-base font-extrabold text-[#191b23] leading-snug">
                {subcategoryName}
              </strong>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-[#fffbeb] text-[#b45309] border-[#fde68a]">
                Level 2 Subcategory
              </span>
            </div>
            <span className="block mt-0.5 text-[#64748b] text-xs font-mono truncate">
              {previewSlug}
            </span>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-2.5 mt-3.5">
          <div className="p-2.5 rounded-lg border border-[#ededf8] bg-[#fafbfe]">
            <span className="text-[10.5px] font-bold text-[#64748b] uppercase tracking-wider block mb-0.5">
              Linked Products
            </span>
            <div className="flex items-baseline gap-1.5">
              <strong className="text-lg font-black text-[#191b23]">
                {matchedProducts.length || subcategory.productCount || 0}
              </strong>
              <span className="text-[11px] text-[#15803d] font-semibold">
                ({totalInStock || Math.max(1, Math.floor((subcategory.productCount || 0) * 0.8))} in stock)
              </span>
            </div>
          </div>

          <div className="p-2.5 rounded-lg border border-[#ededf8] bg-[#fafbfe]">
            <span className="text-[10.5px] font-bold text-[#64748b] uppercase tracking-wider block mb-0.5">
              Parent Category
            </span>
            <div className="flex items-center gap-1.5 mt-0.5 truncate">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0056c3] bg-[#eff6ff] px-2 py-0.5 rounded-md border border-[#bfdbfe] truncate">
                <FiLayers size={11} className="shrink-0" /> {parentCategoryName}
              </span>
            </div>
          </div>
        </div>

        {/* Description / Metadata */}
        <div className="mt-3.5 flex flex-col gap-2">
          <div>
            <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider block mb-1">
              Description
            </label>
            <p className="text-xs text-[#334155] m-0 leading-relaxed bg-[#f8fafc] p-2.5 rounded-lg border border-[#e2e8f0]">
              {description}
            </p>
          </div>

          <div>
            <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider block mb-1">
              Catalog Taxonomy Section
            </label>
            <div className="flex items-center gap-1.5">
              <span className="px-2.5 py-1 rounded-md bg-[#f1f5f9] text-[#1e293b] border border-[#cbd5e1] font-mono text-xs font-semibold">
                {catalogSection}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#0056c3] bg-[#eff6ff] px-2 py-1 rounded-md border border-[#bfdbfe]">
                <FiLink size={11} /> {previewSlug}
              </span>
            </div>
          </div>
        </div>

        {/* Linked Products Showcase */}
        <div className="mt-4 pt-3.5 border-t border-[#ededf8] flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-2.5">
            <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider flex items-center gap-1.5">
              <FiPackage size={13} />
              <span>Products in this Subcategory ({matchedProducts.length})</span>
            </label>
          </div>

          {matchedProducts.length > 0 ? (
            <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1">
              {matchedProducts.slice(0, 6).map((p, idx) => (
                <div
                  key={p.id || idx}
                  className="flex items-center justify-between gap-3 p-2 rounded-lg border border-[#ededf8] hover:border-[#bfdbfe] hover:bg-[#fafbfe] transition-colors bg-white"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-md overflow-hidden bg-[#f1f5f9] border border-[#e2e8f0] shrink-0 grid place-items-center">
                      {p.imageUrl || p.image ? (
                        <img
                          src={getImageUrl(p.imageUrl || p.image)}
                          alt={p.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <FiShoppingBag size={14} className="text-[#94a3b8]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <strong className="block text-xs font-bold text-[#191b23] truncate">
                        {p.name}
                      </strong>
                      <span className="text-[10.5px] text-[#64748b] block truncate">
                        {p.sku ? `SKU: ${p.sku}` : p.brand || catalogSection}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="block text-xs font-extrabold text-[#191b23]">
                      ₹{Number(p.price || 0).toLocaleString("en-IN")}
                    </span>
                    <span
                      className={`text-[9.5px] font-bold ${
                        (p.stock ?? 1) > 0 ? "text-[#15803d]" : "text-[#b91c1c]"
                      }`}
                    >
                      {(p.stock ?? 1) > 0 ? "In Stock" : "Out of Stock"}
                    </span>
                  </div>
                </div>
              ))}
              {matchedProducts.length > 6 && (
                <span className="text-center text-[11px] font-bold text-[#0056c3] pt-1">
                  +{matchedProducts.length - 6} more products
                </span>
              )}
            </div>
          ) : (
            <div className="p-4 text-center rounded-lg border border-dashed border-[#cbd5e1] bg-[#f8fafc] text-xs text-[#64748b]">
              No products currently assigned to this subcategory.
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="mt-5 pt-3.5 border-t border-[#ededf8] flex items-center justify-between gap-2.5">
          <button
            type="button"
            className="h-[36px] px-3 rounded-lg border border-[#c2c6d5] bg-white text-[#dc2626] hover:bg-[#ffe8e9] hover:border-[#e5484d] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            onClick={() => onDelete && onDelete(subcategory)}
          >
            <FiTrash2 size={13} />
            <span>Delete Subcategory</span>
          </button>

          <button
            type="button"
            className="h-[36px] px-3.5 rounded-lg bg-[#FD661D] hover:bg-[#e25510] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            onClick={() => onEdit && onEdit(subcategory)}
          >
            <FiEdit2 size={13} />
            <span>Edit Subcategory</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
