import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiX, FiPlus, FiTag, FiAlertTriangle } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import { useAdminProducts } from "../../../context/AdminProductContext";

export default function BrandModal({
  brand = null,
  onClose,
  onSave,
  isPage = false,
}) {
  let adminCtx = null;
  try {
    adminCtx = useAdminProducts();
  } catch (e) {
    adminCtx = null;
  }

  const liveCategoryNames = (adminCtx?.categories || []).map((c) => c.name).filter(Boolean);

  const [name, setName] = useState(brand?.name || "");
  const [code, setCode] = useState(brand?.code || "");
  const [origin, setOrigin] = useState(brand?.countryOfOrigin || brand?.origin || "India");
  const [category, setCategory] = useState(
    brand?.primaryCategory || brand?.category || (liveCategoryNames[0] || "General")
  );
  const [description, setDescription] = useState(brand?.description || "");
  const [status, setStatus] = useState(brand?.status || "Active");
  const [editions, setEditions] = useState(
    Array.isArray(brand?.editions) && brand.editions.length > 0
      ? brand.editions
      : brand
      ? []
      : ["Standard Edition"]
  );
  const [newEditionInput, setNewEditionInput] = useState("");
  const [color, setColor] = useState(brand?.badgeColor || brand?.color || "#0056c3");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const categoryOptions = liveCategoryNames.length > 0
    ? (category && !liveCategoryNames.includes(category) ? [category, ...liveCategoryNames] : liveCategoryNames)
    : [category || "General"];

  useEffect(() => {
    if (brand) {
      setName(brand.name || "");
      setCode(brand.code || "");
      setOrigin(brand.countryOfOrigin || brand.origin || "");
      setCategory(brand.primaryCategory || brand.category || (liveCategoryNames[0] || "General"));
      setDescription(brand.description || "");
      setStatus(brand.status || "Active");
      setEditions(Array.isArray(brand.editions) ? brand.editions : []);
      setColor(brand.badgeColor || brand.color || "#0056c3");
    } else {
      setName("");
      setCode("");
      setOrigin("India");
      setCategory(liveCategoryNames[0] || "General");
      setDescription("");
      setStatus("Active");
      setEditions(["Standard Edition"]);
      setColor("#0056c3");
    }
    setErrorMsg("");
  }, [brand]);

  useEffect(() => {
    if (!brand && name.length >= 2 && !code) {
      setCode(name.slice(0, 3).toUpperCase());
    }
  }, [name, code, brand]);

  const handleAddEdition = () => {
    const trimmed = newEditionInput.trim();
    if (!trimmed) return;
    if (!editions.some((e) => e.toLowerCase() === trimmed.toLowerCase())) {
      setEditions([...editions, trimmed]);
    }
    setNewEditionInput("");
  };

  const handleRemoveEdition = (editionToRemove) => {
    setEditions(editions.filter((e) => e !== editionToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Brand name is required");
      return;
    }

    // Ensure 6-digit hex format #RRGGBB
    let hexColor = (color || "#0056c3").trim();
    if (!hexColor.startsWith("#")) hexColor = `#${hexColor}`;
    if (!/^#[0-9a-fA-F]{6}$/.test(hexColor)) {
      if (/^#[0-9a-fA-F]{3}$/.test(hexColor)) {
        hexColor = `#${hexColor[1]}${hexColor[1]}${hexColor[2]}${hexColor[2]}${hexColor[3]}${hexColor[3]}`;
      } else {
        hexColor = "#0056c3";
      }
    }

    // Sanitize editions: trim, remove duplicates case-insensitively, no empty items
    const cleanedEditions = [];
    const seen = new Set();
    editions.forEach((item) => {
      const trimmed = String(item || "").trim();
      if (trimmed && !seen.has(trimmed.toLowerCase())) {
        seen.add(trimmed.toLowerCase());
        cleanedEditions.push(trimmed);
      }
    });

    const payload = {
      id: brand?.id,
      name: name.trim(),
      code: (code || "").trim().toUpperCase(),
      primaryCategory: (category || "").trim(),
      countryOfOrigin: (origin || "").trim(),
      status: status === "Inactive" ? "Inactive" : "Active",
      badgeColor: hexColor.toLowerCase(),
      description: (description || "").trim().slice(0, 1000),
      editions: cleanedEditions,
    };

    setSubmitting(true);
    setErrorMsg("");
    try {
      await onSave(payload);
    } catch (err) {
      setErrorMsg(err?.message || "Failed to save brand. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const formContent = (
    <>
      {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-[#ededf8]">
          <div>
            <h2 className="m-0 text-[18px] font-extrabold text-[#191b23] leading-tight">
              {brand ? "Edit Brand" : "Add New Brand"}
            </h2>
            <div className="text-[11.5px] text-[#64748b] mt-1">
              Configure brand identity, origin, catalog category, and associated series/editions.
            </div>
          </div>
          <button
            type="button"
            className="p-0 w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] grid place-items-center cursor-pointer transition-colors"
            onClick={onClose}
            disabled={submitting}
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Error Notice Banner */}
        {errorMsg && (
          <div className="mt-3.5 p-3 bg-[#fef2f2] border border-[#fecaca] rounded-lg text-xs font-semibold text-[#b91c1c] flex items-center gap-2">
            <FiAlertTriangle className="shrink-0 text-[#b91c1c]" size={15} />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3.5 mt-4 max-[640px]:grid-cols-1">
          {/* Brand Name */}
          <div className="col-span-1 flex flex-col gap-1.5">
            <label className="text-[11.5px] font-bold text-[#191b23]">Brand Name *</label>
            <input
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="e.g. Titan, Contour, AMIHIVE"
              required
            />
          </div>

          {/* Brand Code */}
          <div className="col-span-1 flex flex-col gap-1.5">
            <label className="text-[11.5px] font-bold text-[#191b23]">Brand Code / SKU Prefix</label>
            <input
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 uppercase font-mono"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="e.g. TTN, AMH, CAS"
              maxLength={10}
            />
          </div>

          {/* Category Dropdown */}
          <div className="col-span-1 flex flex-col gap-1.5 relative z-30">
            <label className="text-[11.5px] font-bold text-[#191b23]">Primary Category</label>
            <MasterDropdown
              className="w-full"
              fullWidth
              options={categoryOptions}
              value={category}
              onChange={(val) => setCategory(val)}
            />
          </div>

          {/* Origin / Country */}
          <div className="col-span-1 flex flex-col gap-1.5">
            <label className="text-[11.5px] font-bold text-[#191b23]">Country of Origin</label>
            <input
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="e.g. India, Japan, Germany"
            />
          </div>

          {/* Status Dropdown */}
          <div className="col-span-1 flex flex-col gap-1.5 relative z-20">
            <label className="text-[11.5px] font-bold text-[#191b23]">Brand Status</label>
            <MasterDropdown
              className="w-full"
              fullWidth
              options={["Active", "Inactive"]}
              value={status}
              onChange={(val) => setStatus(val)}
            />
          </div>

          {/* Accent Color */}
          <div className="col-span-1 flex flex-col gap-1.5">
            <label className="text-[11.5px] font-bold text-[#191b23]">Brand Badge Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-9 h-9 p-0 border-0 rounded-md cursor-pointer bg-transparent shrink-0"
              />
              <input
                className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] font-mono text-xs uppercase"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                maxLength={7}
              />
            </div>
          </div>

          {/* Description */}
          <div className="col-span-2 max-[640px]:col-span-1 flex flex-col gap-1.5">
            <label className="text-[11.5px] font-bold text-[#191b23]">Brand Tagline / Description</label>
            <textarea
              className="w-full h-16 border border-[#c2c6d5] rounded-lg bg-white p-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] resize-none"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of brand identity and style (up to 1000 characters)..."
              maxLength={1000}
            />
          </div>

          {/* Brand Editions / Series */}
          <div className="col-span-2 max-[640px]:col-span-1 flex flex-col gap-1.5 border-t border-[#ededf8] pt-3">
            <label className="text-[11.5px] font-bold text-[#191b23] flex justify-between items-center">
              <span>Brand Editions / Series / Variants</span>
              <span className="text-[10.5px] text-[#64748b] font-normal">
                Configured editions are selectable when creating products
              </span>
            </label>

            {/* Input to add edition */}
            <div className="flex gap-2">
              <input
                className="w-full h-[36px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-[12px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] flex-1"
                value={newEditionInput}
                onChange={(e) => setNewEditionInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddEdition();
                  }
                }}
                placeholder="Add edition e.g. Octane Chrono Pro, Heritage Edition, Classic Series..."
              />
              <button
                type="button"
                className="h-[36px] px-3.5 inline-flex items-center justify-center gap-1.5 text-xs font-bold border-0 bg-[#fd661d] text-white rounded-lg hover:bg-[#e25510] cursor-pointer whitespace-nowrap shadow-[0_2px_8px_rgba(253,102,29,0.25)] transition-colors"
                onClick={handleAddEdition}
              >
                <FiPlus size={14} /> Add Edition
              </button>
            </div>

            {/* Existing editions chips */}
            <div className="flex gap-1.5 flex-wrap mt-2">
              {editions.map((ed, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 py-1 px-2.5 rounded-md bg-[#f1f5f9] border border-[#cbd5e1] text-[11.5px] font-bold text-[#334155]"
                >
                  <FiTag size={11} className="text-[#0056c3]" />
                  <span>{ed}</span>
                  <button
                    type="button"
                    className="border-0 bg-transparent text-[#94a3b8] hover:text-[#b12626] p-0 cursor-pointer ml-1 inline-flex items-center justify-center"
                    onClick={() => handleRemoveEdition(ed)}
                  >
                    <FiX size={12} />
                  </button>
                </span>
              ))}
              {editions.length === 0 && (
                <span className="text-[11.5px] text-[#94a3b8] italic">No editions added yet.</span>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-2.5 pt-4 mt-4 border-t border-[#ededf8]">
          <button
            type="button"
            className="h-[36px] px-4 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#424753] hover:bg-[#f3f3fe] cursor-pointer transition-colors"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="h-[36px] px-5 rounded-lg border-0 bg-[#fd661d] text-white text-xs font-bold shadow-[0_4px_12px_rgba(253,102,29,0.25)] hover:bg-[#e25510] cursor-pointer transition-colors disabled:opacity-50"
          >
            {submitting ? (brand ? "Saving..." : "Creating...") : (brand ? "Save Changes" : "Create Brand")}
          </button>
        </div>
    </>
  );

  if (isPage) {
    return (
      <div className="w-full min-h-[calc(100vh-80px)] bg-[#faf8ff] p-4 sm:p-6 lg:p-8 font-['Manrope',system-ui,sans-serif]">
        <div className="max-w-3xl mx-auto">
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
      className="fixed inset-0 bg-[#11131b]/[0.45] backdrop-blur-[2px] flex items-center justify-center z-[999999] p-4 max-[768px]:p-[10px_8px] font-['Manrope',system-ui,sans-serif]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        className="bg-white rounded-[14px] border border-[#c2c6d5] shadow-[0_20px_50px_rgba(17,19,27,0.25)] w-[min(580px,100%)] max-h-[92vh] overflow-y-auto p-6 max-[768px]:w-[calc(100vw-16px)] max-[768px]:p-[18px_14px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        initial={{ y: 15, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 15, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        {formContent}
      </motion.form>
    </motion.div>
  );
}
