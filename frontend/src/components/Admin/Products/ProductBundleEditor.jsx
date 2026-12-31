import React, { useMemo, useState } from "react";
import { FiLink, FiPlus, FiSearch, FiTrash2, FiLoader } from "react-icons/fi";
import { AdminBundleProvider, useAdminBundle } from "../../../context/BundleContext";
import { useAdminProducts } from "../../../context/AdminProductContext";
import { imgUrl } from "../../../services/auth/api";

function BundleEditorInner({ productId }) {
  const {
    links,
    maxLinks,
    isLoading,
    isMutating,
    error,
    successMessage,
    addLink,
    removeLink,
  } = useAdminBundle();

  const { products = [] } = useAdminProducts() || {};
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRelatedId, setSelectedRelatedId] = useState("");

  const linkedIds = useMemo(
    () => new Set(links.map((l) => Number(l.relatedProductId))),
    [links]
  );

  const availableCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((p) => {
        if (!p || Number(p.id) === Number(productId)) return false;
        if (linkedIds.has(Number(p.id))) return false;
        if (p.archived || String(p.status || "").toLowerCase() === "archived") {
          return false;
        }
        if (!q) return true;
        return (
          String(p.name || "").toLowerCase().includes(q) ||
          String(p.sku || "").toLowerCase().includes(q) ||
          String(p.category || "").toLowerCase().includes(q)
        );
      })
      .slice(0, 30);
  }, [products, productId, linkedIds, searchQuery]);

  const handleLink = () => {
    if (!selectedRelatedId || isMutating || links.length >= maxLinks) return;
    addLink(Number(selectedRelatedId)).then((res) => {
      if (res) {
        setSelectedRelatedId("");
        setSearchQuery("");
      }
    });
  };

  const atLimit = links.length >= maxLinks;

  return (
    <div className="col-span-2 max-[768px]:col-span-1 mt-2 rounded-xl border border-[#c2c6d5] bg-[#fafbfe] p-4 space-y-3.5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FiLink className="text-[#0056c3]" size={15} />
          <div>
            <h4 className="text-[12.5px] font-extrabold text-[#191b23]">
              Frequently Bought Together (Bundle Links)
            </h4>
            <p className="text-[11px] text-[#64748b]">
              Link up to {maxLinks} complementary products (e.g., watch + strap).
            </p>
          </div>
        </div>
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#e0ecff] text-[#004094]">
          {links.length} / {maxLinks} linked
        </span>
      </div>

      {/* Add Link Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
        <div className="sm:col-span-5 relative">
          <FiSearch
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b] pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter products by name or SKU..."
            disabled={atLimit || isMutating}
            className="w-full h-9 pl-8 pr-3 rounded-lg border border-[#c2c6d5] bg-white text-[12px] text-[#191b23] outline-none focus:border-[#0056c3] disabled:opacity-60"
          />
        </div>

        <div className="sm:col-span-5">
          <select
            value={selectedRelatedId}
            onChange={(e) => setSelectedRelatedId(e.target.value)}
            disabled={atLimit || isMutating}
            aria-label="Select related product to link"
            className="w-full h-9 px-2.5 rounded-lg border border-[#c2c6d5] bg-white text-[12px] text-[#191b23] outline-none focus:border-[#0056c3] disabled:opacity-60"
          >
            <option value="">
              {atLimit
                ? `Maximum ${maxLinks} links reached`
                : availableCandidates.length === 0
                ? "No matching products"
                : "Select a product to link..."}
            </option>
            {availableCandidates.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} {p.sku ? `(${p.sku})` : ""} — ₹{Math.round(Number(p.price || 0))}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <button
            type="button"
            disabled={!selectedRelatedId || atLimit || isMutating}
            onClick={handleLink}
            className="w-full h-9 px-3 rounded-lg bg-[#0056c3] text-white text-[12px] font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[#004094] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isMutating ? (
              <FiLoader className="animate-spin" size={13} />
            ) : (
              <FiPlus size={14} />
            )}
            <span>Link</span>
          </button>
        </div>
      </div>

      {/* Feedback */}
      {error && (
        <p
          role="alert"
          className="text-[11.5px] font-semibold text-[#b12626] bg-[#fee2e2] px-3 py-1.5 rounded-lg"
        >
          {error}
        </p>
      )}
      {successMessage && !error && (
        <p
          role="status"
          className="text-[11.5px] font-semibold text-[#166534] bg-[#dcfce7] px-3 py-1.5 rounded-lg"
        >
          {successMessage}
        </p>
      )}

      {/* Linked Products List */}
      {isLoading ? (
        <div className="text-[12px] text-[#64748b] py-2 flex items-center gap-2">
          <FiLoader className="animate-spin" size={14} />
          <span>Loading linked bundle items...</span>
        </div>
      ) : links.length === 0 ? (
        <p className="text-[12px] text-[#64748b] py-1">
          No manual bundle links yet. Storefront will fall back to same-category in-stock items.
        </p>
      ) : (
        <div className="space-y-2">
          {links.map((link) => {
            const thumb = imgUrl(link.imageUrl || "");
            return (
              <div
                key={link.linkId ?? link.relatedProductId}
                className="flex items-center justify-between gap-3 bg-white border border-[#e2e8f0] rounded-lg px-3 py-2"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={link.name}
                      className="w-9 h-9 rounded-md object-cover border border-[#e2e8f0] shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-md bg-[#f1f5f9] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-bold text-[#191b23] truncate">
                      {link.name}
                    </p>
                    <p className="text-[11px] text-[#64748b] truncate">
                      {link.sku ? `SKU: ${link.sku} · ` : ""}
                      ₹{Math.round(Number(link.price || 0)).toLocaleString("en-IN")} · Stock:{" "}
                      {link.stock ?? 0} · {link.status || "Published"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => removeLink(link.relatedProductId)}
                  title="Remove bundle link"
                  className="h-8 px-2.5 rounded-md border border-[#fecaca] bg-[#fff5f5] text-[#b12626] hover:bg-[#fee2e2] text-[11.5px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <FiTrash2 size={12} />
                  <span>Remove</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ProductBundleEditor({ productId }) {
  if (!productId) return null;
  return (
    <AdminBundleProvider productId={productId}>
      <BundleEditorInner productId={productId} />
    </AdminBundleProvider>
  );
}
