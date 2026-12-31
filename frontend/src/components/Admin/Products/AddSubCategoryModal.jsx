import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiX, FiCheck, FiLayers, FiPlus, FiLink } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import { slugify, initialCategoryTaxonomy, initialCatalogPathTaxonomy } from "./ProductsShared";

export default function AddSubCategoryModal({
  onClose,
  onSave,
  categoryTaxonomy = {},
  catalogPathTaxonomy = {},
  defaultParent = "",
  isPage = false,
}) {
  const parentOptions = Object.keys(categoryTaxonomy || {});
  const catalogOptions = Object.keys(catalogPathTaxonomy || {});

  const [parentCat, setParentCat] = useState(defaultParent && parentOptions.includes(defaultParent) ? defaultParent : parentOptions[0] || "");
  const [subCat, setSubCat] = useState("");
  const [catalogSection, setCatalogSection] = useState(catalogOptions[0] || "General");
  const [catalogSubPath, setCatalogSubPath] = useState("");
  const [description, setDescription] = useState("");

  const effectiveCatalogSection = catalogSection;
  const effectiveCatalogSubPath = catalogSubPath.trim() || subCat.trim();
  const previewSlug = `/${slugify(effectiveCatalogSection || parentCat)}/${slugify(effectiveCatalogSubPath || subCat)}`;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!parentCat || !subCat.trim()) return;

    onSave({
      parentCat,
      subCat: subCat.trim(),
      catalogSection: effectiveCatalogSection,
      catalogSubPath: effectiveCatalogSubPath,
      description: description.trim()
    });
    onClose();
  };

  const formContent = (
    <>
      <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-[#ededf8]">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 py-0.5 px-2 bg-[#fef3c7] text-[#92400e] border border-[#fde68a] rounded-md text-[11px] font-bold">Level 2</span>
              <h2 className="text-[17.5px] font-extrabold m-0 text-[#10172f]">Add Subcategory</h2>
            </div>
            <div className="text-[11.5px] text-[#667085] mt-1">
              Create a child sub-category under an existing parent category
            </div>
          </div>
          <button
            type="button"
            className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] grid place-items-center cursor-pointer shrink-0 transition-colors"
            onClick={onClose}
          >
            <FiX size={16} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-3.5 max-[768px]:grid-cols-1">
          {/* Parent Category Selection */}
          <div className="col-span-2 max-[768px]:col-span-1 flex flex-col gap-1.5">
            <label className="text-[11.5px] font-bold text-[#191b23]">Select Parent Category (Level 1) *</label>
            <MasterDropdown
              className="w-full relative"
              options={parentOptions}
              value={parentCat}
              onChange={setParentCat}
            />
          </div>

          {/* Sub-Category Name */}
          <div className="col-span-2 max-[768px]:col-span-1 flex flex-col gap-1.5">
            <label className="text-[11.5px] font-bold text-[#191b23]">Subcategory Name (Level 2) *</label>
            <input
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
              value={subCat}
              onChange={(e) => {
                setSubCat(e.target.value);
                if (!catalogSubPath) setCatalogSubPath(e.target.value);
              }}
              placeholder="e.g. Smartwatches, Casual Shirts, Running Shoes"
              required
              autoFocus
            />
          </div>

          {/* Catalog Path Section & Subroute */}
          <div className="col-span-1 flex flex-col gap-1.5">
            <label className="text-[11.5px] font-bold text-[#191b23]">Storefront Catalog Section *</label>
            <MasterDropdown
              className="w-full relative"
              options={catalogOptions}
              value={catalogSection}
              onChange={setCatalogSection}
            />
          </div>

          <div className="col-span-1 flex flex-col gap-1.5">
            <label className="text-[11.5px] font-bold text-[#191b23]">Catalog Path Sub-route *</label>
            <input
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
              value={catalogSubPath}
              onChange={(e) => setCatalogSubPath(e.target.value)}
              placeholder={subCat || "e.g. smartwatches"}
              required
            />
          </div>

          {/* Description */}
          <div className="col-span-2 max-[768px]:col-span-1 flex flex-col gap-1.5">
            <label className="text-[11.5px] font-bold text-[#191b23]">Subcategory Description (Optional)</label>
            <input
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Connected fitness trackers and smart notification watches"
            />
          </div>

          {/* Live Storefront URL preview */}
          <div className="col-span-2 max-[768px]:col-span-1 flex flex-col gap-1.5 mt-0.5">
            <label className="flex items-center gap-1.5 text-[11px] font-bold text-[#191b23]">
              <FiLink size={11} className="text-[#0056c3]" /> Storefront Breadcrumb & URL Slug Preview
            </label>
            <div className="bg-[#f8faff] border border-[#dbeafe] p-2 px-3 rounded-lg text-[11.5px] text-[#1e3a8a] flex items-center gap-1.5">
              <span className="font-extrabold text-[#0056c3]">
                {typeof window !== "undefined" ? `${window.location.origin}/shop` : "https://amihive.com/shop"}
              </span>
              <span className="font-bold">{previewSlug || "/..."}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 mt-4 pt-2.5 border-t border-[#ededf8] max-[768px]:flex-col-reverse max-[768px]:[&>button]:w-full">
          <button
            type="button"
            className="h-[38px] rounded-[9px] px-4 inline-flex items-center justify-center text-xs font-extrabold cursor-pointer whitespace-nowrap select-none shrink-0 border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-[38px] rounded-[9px] px-4 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap select-none shrink-0 border-0 bg-[#fd661d] text-white shadow-[0_4px_12px_rgba(253,102,29,0.2)] hover:bg-[#e25510] disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!parentCat || !subCat.trim()}
          >
            <FiPlus /> Add Subcategory
          </button>
        </div>
    </>
  );

  if (isPage) {
    return (
      <div className="w-full min-h-[calc(100vh-80px)] bg-[#faf8ff] p-4 sm:p-6 lg:p-8 font-['Manrope',system-ui,sans-serif]">
        <div className="max-w-2xl mx-auto">
          <form
            className="bg-white rounded-[16px] border border-[#c2c6d5]/80 shadow-[0_4px_20px_rgba(17,19,27,0.06)] p-6 sm:p-8 max-[768px]:p-4"
            onSubmit={handleSubmit}
          >
            {formContent}
          </form>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="fixed inset-0 bg-[#11131b]/[0.42] flex items-center justify-center z-[999999] p-4 max-[768px]:p-[8px_6px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        className="bg-white rounded-[14px] border border-[#c2c6d5] shadow-[0_18px_48px_rgba(17,19,27,0.24)] w-[min(560px,100%)] p-5 max-[768px]:p-[16px_12px] overflow-visible max-[768px]:w-[calc(100vw-16px)]"
        initial={{ y: 16, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 16, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        {formContent}
      </motion.form>
    </motion.div>
  );
}
