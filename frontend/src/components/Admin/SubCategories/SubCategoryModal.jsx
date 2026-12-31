import React, { useState, useEffect } from "react";
import { FiX, FiCheck, FiFolder, FiLink } from "react-icons/fi";
import { slugify } from "../Products/ProductsShared";

export default function SubCategoryModal({
  isOpen,
  onClose,
  onSave,
  subcategory = null, // null for create, object for edit
  categories = [],
  loading = false,
}) {
  const isEdit = Boolean(subcategory && subcategory.id);

  const categoryNames = categories.map((c) => c.name || c).filter(Boolean);

  const [parentCat, setParentCat] = useState(
    subcategory?.parentCat || categoryNames[0] || "Mens Watches"
  );
  const [name, setName] = useState(subcategory?.name || "");
  const [catalogSection, setCatalogSection] = useState(
    subcategory?.catalogSection || "Watches"
  );
  const [catalogSubPath, setCatalogSubPath] = useState(
    subcategory?.catalogSubPath || ""
  );
  const [description, setDescription] = useState(subcategory?.description || "");
  const [status, setStatus] = useState(subcategory?.status || "Active");
  const [error, setError] = useState("");

  useEffect(() => {
    if (subcategory) {
      setParentCat(subcategory.parentCat || categoryNames[0] || "Mens Watches");
      setName(subcategory.name || "");
      setCatalogSection(subcategory.catalogSection || "Watches");
      setCatalogSubPath(subcategory.catalogSubPath || slugify(subcategory.name || ""));
      setDescription(subcategory.description || "");
      setStatus(subcategory.status || "Active");
    } else {
      setParentCat(categoryNames[0] || "Mens Watches");
      setName("");
      setCatalogSection("Watches");
      setCatalogSubPath("");
      setDescription("");
      setStatus("Active");
    }
    setError("");
  }, [subcategory, isOpen]);

  if (!isOpen) return null;

  const effectiveSlug = catalogSubPath.trim() || slugify(name);
  const previewUrl = `/${slugify(catalogSection)}/${effectiveSlug}`;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Subcategory name is required.");
      return;
    }
    if (!parentCat) {
      setError("Please select a parent category.");
      return;
    }

    const payload = {
      name: name.trim(),
      parentCat,
      catalogSection: catalogSection.trim() || "Watches",
      catalogSubPath: effectiveSlug,
      description: description.trim(),
      status,
      badgeTag: status === "Active" ? "Active" : "Inactive",
    };

    onSave(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs font-['Manrope',system-ui,sans-serif]">
      <div
        className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center">
              <FiFolder size={17} />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-800 m-0">
                {isEdit ? "Edit Subcategory" : "Create New Subcategory"}
              </h2>
              <p className="text-[11px] text-slate-500 m-0">
                {isEdit
                  ? `Editing subcategory ID #${subcategory.id}`
                  : "Add a Level-2 child subcategory under a parent category"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center transition-colors"
          >
            <FiX size={15} />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg font-medium">
              {error}
            </div>
          )}

          {/* Parent Category */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Parent Category (Level 1) <span className="text-red-500">*</span>
            </label>
            <select
              value={parentCat}
              onChange={(e) => setParentCat(e.target.value)}
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all"
              required
            >
              {categoryNames.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Subcategory Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Subcategory Name (Level 2) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!catalogSubPath || catalogSubPath === slugify(name)) {
                  setCatalogSubPath(slugify(e.target.value));
                }
              }}
              placeholder="e.g. Automatic Watches, Chronograph, Diver's Watches"
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all"
              required
              autoFocus
            />
          </div>

          {/* Catalog Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Storefront Section
              </label>
              <select
                value={catalogSection}
                onChange={(e) => setCatalogSection(e.target.value)}
                className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              >
                <option value="Watches">Watches</option>
                <option value="Jewelry & Watches">Jewelry & Watches</option>
                <option value="Electronics">Electronics</option>
                <option value="Straps & Bands">Straps & Bands</option>
                <option value="Accessories">Accessories</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              >
                <option value="Active">Active (Published)</option>
                <option value="Inactive">Inactive (Hidden)</option>
              </select>
            </div>
          </div>

          {/* Catalog Sub Path */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              URL Slug / Catalog Path
            </label>
            <input
              type="text"
              value={catalogSubPath}
              onChange={(e) => setCatalogSubPath(slugify(e.target.value))}
              placeholder="e.g. automatic-watches"
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 font-mono"
            />
            {previewUrl && (
              <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-blue-600 font-mono bg-blue-50/60 px-2.5 py-1 rounded-md border border-blue-100">
                <FiLink size={12} className="shrink-0" />
                <span className="truncate">{previewUrl}</span>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional overview explaining this subcategory taxonomy..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all resize-none"
            />
          </div>

          {/* Footer buttons */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-[#FD661D] hover:bg-[#e25510] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs disabled:opacity-50"
            >
              {loading ? (
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <FiCheck size={14} />
              )}
              <span>{isEdit ? "Save Changes" : "Create Subcategory"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
