import React, { useMemo } from "react";
import {
  FiX,
  FiLayers,
  FiFolder,
  FiPlus,
  FiTrash2,
  FiPackage,
  FiTag,
  FiFolderPlus,
  FiShoppingBag,
} from "react-icons/fi";
import { getImageUrl } from "../../../services/auth/apiClient";

export default function CategoryDetailsDrawer({
  category,
  products = [],
  onClose,
  onDeleteCategory,
  onDeleteSubCategory,
}) {
  if (!category) return null;

  const isLevel2 = Boolean(category.isLevel2 || category.parentCat);
  const categoryName = category.name || "Category Details";
  const catalogSection = category.catalogSection || "General";
  const description =
    category.description ||
    (isLevel2
      ? `Child subcategory under ${category.parentCat}`
      : `Storefront category group for ${categoryName}`);

  // Find linked products
  const matchedProducts = useMemo(() => {
    if (!categoryName) return [];
    const target = categoryName.trim().toLowerCase();
    return products.filter((p) => {
      const cat = String(p.category || "").trim().toLowerCase();
      const sub = String(p.subcategory || "").trim().toLowerCase();
      return (
        cat === target ||
        sub === target ||
        (cat.includes(">") && cat.split(">").some((part) => part.trim() === target))
      );
    });
  }, [categoryName, products]);

  const totalInStock = matchedProducts.filter(
    (p) => (p.stock ?? 1) > 0 || (p.inventoryCount !== undefined && p.inventoryCount > 0)
  ).length;

  return (
    <div
      className="contents max-[980px]:flex max-[980px]:fixed max-[980px]:inset-0 max-[980px]:bg-[#191b23]/55 max-[980px]:backdrop-blur-[4px] max-[980px]:z-[9999] max-[980px]:items-center max-[980px]:justify-center max-[980px]:p-4 max-[980px]:box-border"
      onClick={onClose}
    >
      <aside
        className="bg-white border border-[#c2c6d5]/70 rounded-xl shadow-[0_4px_16px_rgba(25,27,35,0.06)] p-5 min-h-[480px] flex flex-col box-border font-['Manrope',Inter,system-ui,sans-serif] text-[#191b23] relative z-10 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden max-[980px]:relative max-[980px]:w-[min(540px,100%)] max-[980px]:max-h-[88vh] max-[980px]:overflow-y-auto max-[980px]:shadow-[0_20px_60px_rgba(0,0,0,0.25)] max-[980px]:rounded-[14px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2.5 pb-3 border-b border-[#ededf8]">
          <div className="flex items-center gap-2">
            <span
              className={`w-7 h-7 rounded-lg grid place-items-center text-sm ${
                isLevel2
                  ? "bg-[#fef3c7] text-[#92400e] border border-[#fde68a]"
                  : "bg-[#eff6ff] text-[#1e40af] border border-[#bfdbfe]"
              }`}
            >
              {isLevel2 ? <FiFolder /> : <FiLayers />}
            </span>
            <h3 className="m-0 text-[15px] font-extrabold text-[#191b23] tracking-[-0.01em]">
              {isLevel2 ? "Subcategory Details" : "Category Details"}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-extrabold bg-[#ddf7e4] text-[#159a43]">
              <i className="w-1.5 h-1.5 rounded-full bg-current" /> Active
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

        {/* Category Identity Card */}
        <div className="mt-4 flex items-center gap-3.5 p-3.5 bg-[#f8fafe] border border-[#edf0f6] rounded-xl">
          <span
            className={`w-12 h-12 shrink-0 rounded-xl grid place-items-center text-xl shadow-xs border overflow-hidden ${
              isLevel2
                ? "bg-[#fef3c7] text-[#92400e] border-[#fde68a]"
                : "bg-[#eff6ff] text-[#0056c3] border-[#bfdbfe]"
            }`}
          >
            {category.imageUrl ? (
              <img
                src={category.imageUrl}
                alt={categoryName}
                className="w-full h-full object-cover"
              />
            ) : isLevel2 ? (
              <FiFolder size={22} />
            ) : (
              <FiLayers size={22} />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <strong className="text-base font-extrabold text-[#191b23] leading-snug">
                {categoryName}
              </strong>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  isLevel2
                    ? "bg-[#fffbeb] text-[#b45309] border-[#fde68a]"
                    : "bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]"
                }`}
              >
                {isLevel2 ? "Level 2 Subcategory" : "Level 1 Parent"}
              </span>
            </div>
            <span className="block mt-0.5 text-[#64748b] text-xs font-mono">
              {isLevel2
                ? `/${String(category.parentCat || "").toLowerCase()}/${categoryName.toLowerCase()}`
                : `/${catalogSection.toLowerCase().replace(/\s+/g, "-")}/${categoryName.toLowerCase().replace(/\s+/g, "-")}`}
            </span>
          </div>
        </div>

        {category.imageUrl && (
          <div className="mt-3 relative w-full h-[120px] rounded-xl overflow-hidden border border-[#cbd5e1] shadow-xs">
            <img
              src={category.imageUrl}
              alt={categoryName}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-2.5">
              <span className="text-[10.5px] font-extrabold text-white bg-black/60 px-2 py-0.5 rounded-md backdrop-blur-xs">
                Storefront Showcase Cover
              </span>
            </div>
          </div>
        )}

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-2.5 mt-3.5">
          <div className="p-2.5 rounded-lg border border-[#ededf8] bg-[#fafbfe]">
            <span className="text-[10.5px] font-bold text-[#64748b] uppercase tracking-wider block mb-0.5">
              Linked Products
            </span>
            <div className="flex items-baseline gap-1.5">
              <strong className="text-lg font-black text-[#191b23]">
                {matchedProducts.length}
              </strong>
              <span className="text-[11px] text-[#15803d] font-semibold">
                ({totalInStock} in stock)
              </span>
            </div>
          </div>

          <div className="p-2.5 rounded-lg border border-[#ededf8] bg-[#fafbfe]">
            <span className="text-[10.5px] font-bold text-[#64748b] uppercase tracking-wider block mb-0.5">
              {isLevel2 ? "Parent Category" : "Subcategories"}
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              {isLevel2 ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0056c3] bg-[#eff6ff] px-2 py-0.5 rounded-md border border-[#bfdbfe]">
                  <FiLayers size={11} /> {category.parentCat}
                </span>
              ) : (
                <strong className="text-lg font-black text-[#191b23]">
                  {category.subcategories?.length || 0}
                </strong>
              )}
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
            </div>
          </div>
        </div>

        {/* Subcategories Roster (Only for Level 1 Category) */}
        {!isLevel2 && (
          <div className="mt-4 pt-3.5 border-t border-[#ededf8]">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider">
                Child Subcategories ({category.subcategories?.length || 0})
              </label>
            </div>

            {category.subcategories && category.subcategories.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto pr-1">
                {category.subcategories.map((sub, sIdx) => (
                  <span
                    key={sIdx}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#bfdbfe] text-xs font-bold text-[#1e40af] shadow-2xs"
                  >
                    <FiFolder size={11} className="text-[#0284c7]" />
                    <span>{sub}</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#94a3b8] italic m-0">
                No child subcategories registered under this parent yet.
              </p>
            )}
          </div>
        )}

        {/* Linked Products Showcase */}
        <div className="mt-4 pt-3.5 border-t border-[#ededf8] flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-2.5">
            <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider flex items-center gap-1.5">
              <FiPackage size={13} />
              <span>Products in this Category ({matchedProducts.length})</span>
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
              No products currently assigned to this category.
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="mt-5 pt-3.5 border-t border-[#ededf8] flex items-center justify-between gap-2.5">
          <button
            type="button"
            className="h-[36px] px-3 rounded-lg border border-[#c2c6d5] bg-white text-[#dc2626] hover:bg-[#ffe8e9] hover:border-[#e5484d] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            onClick={() => {
              if (isLevel2) {
                if (onDeleteSubCategory) onDeleteSubCategory(category);
              } else {
                if (onDeleteCategory) onDeleteCategory(category);
              }
            }}
          >
            <FiTrash2 size={13} />
            <span>Delete {isLevel2 ? "Subcategory" : "Category"}</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
