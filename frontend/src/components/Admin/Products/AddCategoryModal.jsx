import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  FiX,
  FiCheck,
  FiLayers,
  FiPlus,
  FiLink,
  FiImage,
  FiUploadCloud,
  FiTrash2,
  FiLoader,
  FiStar,
} from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import { slugify } from "./ProductsShared";
import { uploadImage } from "../../../services/Admin/adminUploadService";

export default function AddCategoryModal({
  onClose,
  onSave,
  catalogPathTaxonomy = {},
  isPage = false,
  initialData = null,
}) {
  const catalogOptions = Object.keys(catalogPathTaxonomy || {});
  const [categoryName, setCategoryName] = useState(initialData?.name || "");
  const [catalogSection, setCatalogSection] = useState(
    initialData?.catalogSection || catalogOptions[0] || "General"
  );
  const [customCatalogSection, setCustomCatalogSection] = useState("");
  const [isCustomCatalog, setIsCustomCatalog] = useState(catalogOptions.length === 0);
  const [description, setDescription] = useState(initialData?.description || "");
  const [badgeTag, setBadgeTag] = useState(initialData?.badgeTag || "Active");
  const [status, setStatus] = useState(initialData?.status || "Active");

  // Showcase & Image Media State
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || "");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [addToShowcase, setAddToShowcase] = useState(
    initialData?.addToShowcase !== undefined ? initialData.addToShowcase : true
  );
  const [showcaseStatus, setShowcaseStatus] = useState(
    initialData?.showcaseStatus || "Published"
  );
  const [showcaseDescription, setShowcaseDescription] = useState(
    initialData?.showcaseDescription || ""
  );
  const [sortOrder, setSortOrder] = useState(initialData?.sortOrder || 1);

  const effectiveCatalogSection = isCustomCatalog ? customCatalogSection.trim() : catalogSection;
  const previewSlug = `/${slugify(effectiveCatalogSection || categoryName)}`;
  const previewShowcaseLink = `/products?category=${encodeURIComponent(categoryName.trim() || "category")}`;

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingImage(true);
    setUploadError("");
    try {
      const url = await uploadImage(file, "categories");
      setImageUrl(url);
    } catch (err) {
      setUploadError(err?.message || "Failed to upload category image.");
    } finally {
      setIsUploadingImage(false);
      // Reset input so same file can be reselected if needed
      e.target.value = "";
    }
  };

  const handleRemoveImage = () => {
    setImageUrl("");
    setUploadError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!categoryName.trim() || isUploadingImage) return;

    onSave({
      categoryName: categoryName.trim(),
      catalogSection: effectiveCatalogSection || categoryName.trim(),
      description: description.trim(),
      badgeTag,
      status: status || "Active",
      imageUrl: imageUrl.trim(),
      addToShowcase,
      showcaseStatus,
      showcaseDescription: (showcaseDescription || description).trim(),
      sortOrder: Number(sortOrder) || 1,
    });
    onClose();
  };

  const formContent = (
    <>
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#ededf8]">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 py-0.5 px-2 bg-[#eff6ff] text-[#1e40af] border border-[#bfdbfe] rounded-md text-[11px] font-bold">
              Level 1
            </span>
            <h2 className="text-[17.5px] font-extrabold m-0 text-[#10172f]">
              Add Category & Showcase
            </h2>
          </div>
          <div className="text-[11.5px] text-[#667085] mt-1">
            Create an active product category and optionally configure its storefront showcase banner card with images.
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

      <div className="grid grid-cols-1 gap-4 mt-4 max-h-[75vh] overflow-y-auto pr-1 [scrollbar-width:thin]">
        {/* Category Name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11.5px] font-bold text-[#191b23]">
            Parent Category Name (Level 1) *
          </label>
          <input
            className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 font-semibold"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            placeholder="e.g. Watches, Chronographs, Leather Goods, Accessories"
            required
            autoFocus
          />
        </div>

        {/* Catalog Section */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11.5px] font-bold text-[#191b23] flex justify-between items-center">
            <span>Storefront Catalog Section *</span>
            <button
              type="button"
              className="border-0 bg-transparent text-[#0056c3] text-[11px] font-bold cursor-pointer p-0 hover:underline"
              onClick={() => setIsCustomCatalog((v) => !v)}
            >
              {isCustomCatalog ? "Select Existing" : "+ New Section"}
            </button>
          </label>
          {!isCustomCatalog ? (
            <MasterDropdown
              className="w-full relative"
              options={catalogOptions.length > 0 ? catalogOptions : ["General"]}
              value={catalogSection}
              onChange={setCatalogSection}
            />
          ) : (
            <input
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
              value={customCatalogSection}
              onChange={(e) => setCustomCatalogSection(e.target.value)}
              placeholder="e.g. Timepieces, Outdoor Gear, Luxury Atelier"
              required
            />
          )}
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11.5px] font-bold text-[#191b23]">
            Category Description (Optional)
          </label>
          <input
            className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Artisanal automatic chronographs and precision timepieces"
          />
        </div>

        {/* Status & Badge Tag */}
        <div className="grid grid-cols-2 gap-3 max-[640px]:grid-cols-1">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11.5px] font-bold text-[#191b23]">Publication Status *</label>
            <MasterDropdown
              className="w-full relative"
              options={["Active", "Archived"]}
              value={status}
              onChange={setStatus}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11.5px] font-bold text-[#191b23]">Category Badge Tag</label>
            <MasterDropdown
              className="w-full relative"
              options={["Active", "Featured", "Trending", "Seasonal", "New Arrival"]}
              value={badgeTag}
              onChange={setBadgeTag}
            />
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            SHOWCASE & IMAGE MEDIA SECTION
            ───────────────────────────────────────────────────────────── */}
        <div className="p-3.5 bg-[#f8fafc] border border-[#cbd5e1] rounded-xl flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 border-b border-[#e2e8f0] pb-2.5">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                className="w-4 h-4 rounded border-[#94a3b8] text-[#0056c3] focus:ring-[#0056c3]/20 cursor-pointer"
                checked={addToShowcase}
                onChange={(e) => setAddToShowcase(e.target.checked)}
              />
              <span className="text-[12.5px] font-extrabold text-[#0f172a] inline-flex items-center gap-1.5">
                <FiStar className="text-[#f59e0b]" size={14} />
                Add Category to Showcase (Shop by Category)
              </span>
            </label>
            {addToShowcase && (
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#ddf7e4] text-[#15803d] border border-[#86efac]">
                Active on Home
              </span>
            )}
          </div>

          <div className="text-[11px] text-[#64748b]">
            Upload or link a cover image to showcase this category across the storefront and home &quot;Shop by Category&quot; carousel.
          </div>

          {/* Image Upload & Preview Block */}
          <div className="flex flex-col gap-2">
            <label className="text-[11.5px] font-bold text-[#191b23] flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5">
                <FiImage size={13} className="text-[#0056c3]" />
                Showcase Cover Image (Upload or URL)
              </span>
              {imageUrl && (
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="text-[11px] font-bold text-[#b91c1c] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <FiTrash2 size={11} /> Remove Image
                </button>
              )}
            </label>

            {/* Live Image Preview Banner */}
            {imageUrl ? (
              <div className="relative w-full h-[140px] rounded-lg border border-[#cbd5e1] overflow-hidden bg-[#0f172a] group shadow-inner">
                <img
                  src={imageUrl}
                  alt={categoryName || "Category cover"}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30 flex flex-col justify-between p-2.5">
                  <div className="flex justify-between items-start">
                    <span className="px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-bold backdrop-blur-xs">
                      Cover Preview
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="p-1 rounded bg-black/60 text-white hover:bg-[#b91c1c] transition-colors cursor-pointer"
                      title="Delete Image"
                    >
                      <FiTrash2 size={13} />
                    </button>
                  </div>
                  <div>
                    <h4 className="text-white text-xs font-bold m-0 drop-shadow-sm">
                      {categoryName || "Category Title"}
                    </h4>
                    <p className="text-white/80 text-[10.5px] m-0 truncate">
                      {showcaseDescription || description || "Storefront showcase banner"}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <label className="relative flex flex-col items-center justify-center p-4 border-2 border-dashed border-[#cbd5e1] hover:border-[#0056c3] rounded-lg bg-white hover:bg-[#f8faff] cursor-pointer transition-colors text-center group">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileUpload}
                  disabled={isUploadingImage}
                />
                {isUploadingImage ? (
                  <div className="flex flex-col items-center gap-1 text-[#0056c3]">
                    <FiLoader className="animate-spin" size={24} />
                    <span className="text-xs font-bold">Uploading to Cloudinary...</span>
                  </div>
                ) : (
                  <>
                    <FiUploadCloud
                      size={26}
                      className="text-[#64748b] group-hover:text-[#0056c3] transition-colors mb-1"
                    />
                    <span className="text-xs font-bold text-[#1e293b]">
                      Click or drag to upload cover image
                    </span>
                    <span className="text-[10px] text-[#64748b] mt-0.5">
                      Supports JPG, PNG, WebP (Max 10 MB)
                    </span>
                  </>
                )}
              </label>
            )}

            {uploadError && (
              <div className="text-[11px] font-bold text-[#b91c1c] bg-[#fef2f2] border border-[#fecaca] p-2 rounded-lg">
                {uploadError}
              </div>
            )}

            {/* Direct Image URL input */}
            <div className="flex flex-col gap-1 mt-1">
              <span className="text-[10.5px] font-semibold text-[#64748b]">
                Or paste image URL directly:
              </span>
              <input
                className="w-full h-[34px] border border-[#cbd5e1] rounded-lg bg-white px-2.5 text-[11.5px] text-[#191b23] outline-none font-mono focus:border-[#0056c3]"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://res.cloudinary.com/... or https://..."
              />
            </div>
          </div>

          {/* Extra Showcase Options when toggle is ON */}
          {addToShowcase && (
            <div className="grid grid-cols-2 gap-3 mt-1 pt-2 border-t border-[#e2e8f0] max-[640px]:grid-cols-1">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-[#191b23]">
                  Showcase Publication Status
                </label>
                <MasterDropdown
                  className="w-full relative"
                  options={["Published", "Archived"]}
                  value={showcaseStatus}
                  onChange={setShowcaseStatus}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-[#191b23]">
                  Showcase Display Order
                </label>
                <input
                  type="number"
                  min="1"
                  className="w-full h-[38px] border border-[#cbd5e1] rounded-lg bg-white px-2.5 text-xs font-bold text-[#191b23] outline-none focus:border-[#0056c3]"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                />
              </div>

              <div className="col-span-2 max-[640px]:col-span-1 flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-[#191b23]">
                  Showcase Tagline / Subtitle (Shown on Homepage Card)
                </label>
                <input
                  className="w-full h-[36px] border border-[#cbd5e1] rounded-lg bg-white px-2.5 text-xs text-[#191b23] outline-none focus:border-[#0056c3]"
                  value={showcaseDescription}
                  onChange={(e) => setShowcaseDescription(e.target.value)}
                  placeholder={description || "e.g. Master-crafted chronographs, automatic calibres..."}
                  maxLength={120}
                />
              </div>
            </div>
          )}
        </div>

        {/* Live Storefront URLs Preview */}
        <div className="flex flex-col gap-1.5 mt-0.5">
          <label className="flex items-center gap-1.5 text-[11px] font-bold text-[#191b23]">
            <FiLink size={11} className="text-[#0056c3]" /> Storefront Category & Showcase Route
          </label>
          <div className="bg-[#f8faff] border border-[#dbeafe] p-2.5 rounded-lg text-[11.5px] text-[#1e3a8a] flex flex-col gap-1">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-[#64748b]">Catalog Route:</span>
              <span className="font-bold text-[#0056c3]">{previewSlug || "/..."}</span>
            </div>
            {addToShowcase && (
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-[#64748b]">Showcase Target:</span>
                <span className="font-bold text-[#0056c3] truncate">{previewShowcaseLink}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2.5 mt-4 pt-3 border-t border-[#ededf8] max-[768px]:flex-col-reverse max-[768px]:[&>button]:w-full">
        <button
          type="button"
          className="h-[38px] rounded-[9px] px-4 inline-flex items-center justify-center text-xs font-extrabold cursor-pointer whitespace-nowrap select-none shrink-0 border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
          onClick={onClose}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="h-[38px] rounded-[9px] px-5 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap select-none shrink-0 border-0 bg-[#fd661d] text-white shadow-[0_4px_12px_rgba(253,102,29,0.2)] hover:bg-[#e25510] disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!categoryName.trim() || isUploadingImage}
        >
          {isUploadingImage ? (
            <>
              <FiLoader className="animate-spin" /> Uploading image...
            </>
          ) : (
            <>
              <FiPlus /> {addToShowcase ? "Create Category & Showcase" : "Create Category"}
            </>
          )}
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
      className="fixed inset-0 bg-[#11131b]/[0.48] backdrop-blur-[2px] flex items-center justify-center z-[999999] p-4 max-[768px]:p-[8px_6px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        className="bg-white rounded-[16px] border border-[#c2c6d5] shadow-[0_20px_50px_rgba(17,19,27,0.25)] w-[min(620px,100%)] p-6 max-[768px]:p-[18px_14px] overflow-visible max-[768px]:w-[calc(100vw-16px)]"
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
