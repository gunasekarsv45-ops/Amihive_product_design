import React from "react";
import { motion } from "framer-motion";
import {
  FiX,
  FiEdit2,
  FiArchive,
  FiRotateCcw,
  FiTrash2,
} from "react-icons/fi";

export default function ProductDrawer({ product, onClose, onEdit, onArchive, onDelete }) {
  if (!product) return null;
  return (
    <motion.div
      className="fixed inset-0 bg-[#0e162b]/45 z-[100] backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.aside
        className="absolute right-0 top-0 w-[min(540px,100%)] h-full bg-white overflow-y-auto shadow-[-18px_0_55px_rgba(16,24,40,0.16)] p-5 max-sm:w-full max-sm:p-4"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.24 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between pb-3.5 border-b border-[#ededf8]">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-extrabold m-0 text-[#191b23]">
                {product.name}
              </h2>
              {product.brandVariant && (
                <span className="inline-flex items-center gap-1 px-1.75 py-0.5 rounded-[5px] bg-[#fef3c7] text-[#92400e] border border-[#fde68a] text-[10.5px] font-bold">
                  {product.brandVariant}
                </span>
              )}
            </div>
            <span
              className={`inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[11px] font-extrabold whitespace-nowrap mt-1.5 ${
                product.status.toLowerCase() === "archived"
                  ? "bg-[#edf0f5] text-[#667085]"
                  : "bg-[#ddf7e4] text-[#159a43]"
              }`}
            >
              <i className="w-1.25 h-1.25 rounded-full bg-current" />
              {product.status}
            </span>
          </div>
          <button
            type="button"
            className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors shrink-0"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            <FiX size={16} />
          </button>
        </div>

        <div className="py-4 border-b border-[#ededf8]">
          <h3 className="text-xs font-extrabold m-0 mb-2.5 text-[#191b23]">
            Product Details
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-2.75 border border-[#ededf8] rounded-[9px] bg-[#faf8ff] flex flex-col gap-0.75">
              <span className="text-[10px] text-[#667085] font-semibold">SKU</span>
              <strong className="block text-xs font-bold text-[#191b23]">{product.sku}</strong>
            </div>
            <div className="p-2.75 border border-[#ededf8] rounded-[9px] bg-[#faf8ff] flex flex-col gap-0.75">
              <span className="text-[10px] text-[#667085] font-semibold">Category</span>
              <strong className="block text-xs font-bold text-[#191b23]">{product.category}</strong>
            </div>
            <div className="p-2.75 border border-[#ededf8] rounded-[9px] bg-[#faf8ff] flex flex-col gap-0.75">
              <span className="text-[10px] text-[#667085] font-semibold">Brand</span>
              <strong className="block text-xs font-bold text-[#191b23]">{product.brand || "—"}</strong>
            </div>
            <div className="p-2.75 border border-[#ededf8] rounded-[9px] bg-[#faf8ff] flex flex-col gap-0.75">
              <span className="text-[10px] text-[#667085] font-semibold">Price</span>
              <strong className="block text-xs font-bold text-[#191b23]">₹{product.price.toLocaleString("en-IN")}</strong>
            </div>
            <div className="p-2.75 border border-[#ededf8] rounded-[9px] bg-[#faf8ff] flex flex-col gap-0.75">
              <span className="text-[10px] text-[#667085] font-semibold">Inventory</span>
              <strong className="block text-xs font-bold text-[#191b23]">{product.available} units in stock</strong>
            </div>
            <div className="p-2.75 border border-[#ededf8] rounded-[9px] bg-[#faf8ff] flex flex-col gap-0.75">
              <span className="text-[10px] text-[#667085] font-semibold">Catalog Path</span>
              <strong className="block text-xs font-bold text-[#191b23]">{product.variant}</strong>
            </div>
          </div>
        </div>

        {/* Product Variants Breakdown */}
        {((product.colors && product.colors.length > 0) ||
          (product.sizes && product.sizes.length > 0)) && (
          <div className="py-4 border-b border-[#ededf8]">
            <h3 className="text-xs font-extrabold m-0 mb-2.5 text-[#191b23]">
              Variants & Specifications
            </h3>
            {product.colors && product.colors.length > 0 && (
              <div className="mb-2.5">
                <span className="text-[11px] text-[#667085] font-semibold block mb-1.5">
                  Available Colors:
                </span>
                <div className="flex gap-1.5 flex-wrap">
                  {product.colors.map((c, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-[5px] bg-white border border-[#cbd5e1] text-[11px] font-bold text-[#334155]"
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/18 inline-block shrink-0"
                        style={{
                          backgroundColor: typeof c === "string" ? c : c.hex,
                        }}
                      />
                      {typeof c === "string" ? c : c.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {product.sizes && product.sizes.length > 0 && (
              <div>
                <span className="text-[11px] text-[#667085] font-semibold block mb-1.5">
                  Available Sizes / Dimensions:
                </span>
                <div className="flex gap-1.5 flex-wrap">
                  {product.sizes.map((sz, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 px-1.75 py-0.5 rounded-[5px] bg-[#f1f5f9] border border-[#e2e8f0] text-[11px] font-bold text-[#334155]"
                    >
                      {sz}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {product.variants && product.variants.length > 0 && (
              <div className="mt-3">
                <span className="text-[11px] text-[#667085] font-semibold block mb-1.5">
                  Variant Stock Allocation:
                </span>
                <div className="overflow-x-auto border border-[#ededf8] rounded-lg">
                  <table className="w-full text-xs bg-[#fafbfe] border-collapse">
                    <thead>
                      <tr className="border-b border-[#ededf8] bg-[#f1f5f9]">
                        <th className="p-2 text-left text-[11px] font-extrabold text-[#475569]">
                          Variant
                        </th>
                        <th className="p-2 text-left text-[11px] font-extrabold text-[#475569]">
                          SKU
                        </th>
                        <th className="p-2 text-right text-[11px] font-extrabold text-[#475569]">
                          Stock
                        </th>
                        <th className="p-2 text-right text-[11px] font-extrabold text-[#475569]">
                          Price
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {product.variants.map((v, i) => (
                        <tr key={i} className="border-b border-[#ededf8] last:border-0">
                          <td className="p-2 font-semibold text-[#191b23]">{v.name}</td>
                          <td className="p-2 text-[#64748b] font-mono">{v.sku || "-"}</td>
                          <td className="p-2 text-right font-bold text-[#191b23]">{v.stock}</td>
                          <td className="p-2 text-right text-[#191b23]">
                            ₹{v.price ? Number(v.price).toLocaleString("en-IN") : "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="py-4 border-b border-[#ededf8]">
          <h3 className="text-xs font-extrabold m-0 mb-2.5 text-[#191b23]">
            Inventory Health
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-2.75 border border-[#ededf8] rounded-[9px] bg-[#faf8ff] flex flex-col gap-0.75">
              <span className="text-[10px] text-[#667085] font-semibold">Available</span>
              <strong className="block text-xs font-bold text-[#191b23]">{product.available}</strong>
            </div>
            <div className="p-2.75 border border-[#ededf8] rounded-[9px] bg-[#faf8ff] flex flex-col gap-0.75">
              <span className="text-[10px] text-[#667085] font-semibold">Reorder Level</span>
              <strong className="block text-xs font-bold text-[#191b23]">10</strong>
            </div>
            <div className="p-2.75 border border-[#ededf8] rounded-[9px] bg-[#faf8ff] flex flex-col gap-0.75">
              <span className="text-[10px] text-[#667085] font-semibold">Reserved</span>
              <strong className="block text-xs font-bold text-[#191b23]">{product.reserved}</strong>
            </div>
            <div className="p-2.75 border border-[#ededf8] rounded-[9px] bg-[#faf8ff] flex flex-col gap-0.75">
              <span className="text-[10px] text-[#667085] font-semibold">Incoming</span>
              <strong className="block text-xs font-bold text-[#191b23]">
                {product.available < 10 ? 50 : 20}
              </strong>
            </div>
          </div>
        </div>

        <div className="flex gap-2.5 pt-4 sticky bottom-0 bg-white border-t border-[#ededf8] mt-6">
          <button
            type="button"
            className="flex-1 h-[38px] rounded-[9px] px-3 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold border-0 bg-[#fd661d] text-white shadow-[0_4px_12px_rgba(253,102,29,0.2)] hover:bg-[#e25510] transition-colors cursor-pointer"
            onClick={() => onEdit(product)}
          >
            <FiEdit2 /> Edit Product
          </button>
          <button
            type="button"
            className="flex-1 h-[38px] rounded-[9px] px-3 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors cursor-pointer"
            onClick={() => onArchive(product.id)}
          >
            {product.status?.toLowerCase() === "archived" || Boolean(product.archived) ? (
              <>
                <FiRotateCcw /> Unarchive
              </>
            ) : (
              <>
                <FiArchive /> Archive
              </>
            )}
          </button>
          {onDelete && (
            <button
              type="button"
              className="h-[38px] px-3 rounded-[9px] inline-flex items-center justify-center gap-1.5 text-xs font-extrabold border border-[#c2c6d5] bg-white text-[#dc2626] hover:bg-[#ffe8e9] hover:border-[#e5484d] hover:text-[#b91c1c] transition-colors cursor-pointer shrink-0"
              onClick={() => onDelete(product)}
              title="Delete Product"
            >
              <FiTrash2 /> Delete
            </button>
          )}
        </div>
      </motion.aside>
    </motion.div>
  );
}
