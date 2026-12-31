import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FiX,
  FiCheck,
  FiPlus,
  FiTrash2,
  FiUpload,
  FiImage,
  FiExternalLink,
  FiHelpCircle,
  FiChevronDown,
  FiLink,
  FiRefreshCw,
  FiLoader,
} from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";
import ProductBundleEditor from "./ProductBundleEditor";
import { useAdminProducts } from "../../../context/AdminProductContext";
import { uploadImage } from "../../../services/Admin/adminUploadService";
import {
  slugify,
  categoryTaxonomy as defaultCategoryTaxonomy,
  catalogPathTaxonomy as defaultCatalogPathTaxonomy,
} from "./ProductsShared";

// selling price = MRP - MRP * discount% / 100 (same formula as the backend)
const calcSellingPrice = (mrp, discountPercent) => {
  const m = Number(mrp);
  const d = Number(discountPercent) || 0;
  if (mrp === "" || mrp == null || isNaN(m)) return 0;
  return Math.round((m - (m * d) / 100) * 100) / 100;
};

export default function ProductModal({
  product,
  onClose,
  onSave,
  categoryTaxonomy,
  catalogPathTaxonomy,
  onOpenAddCategory,
  onOpenAddSubCategory,
  isPage = false,
}) {
  // Parse initial Category levels (supports hierarchical "Parent > Child", leaf "Monitors", or legacy "Monitors >")
  const initialCategoryParts = (product?.category || "")
    .split(">")
    .map((s) => s.trim())
    .filter(Boolean);

  let detectedCatL1 = "";
  let detectedCatL2 = "";

  if (initialCategoryParts.length >= 2 && categoryTaxonomy[initialCategoryParts[0]]) {
    detectedCatL1 = initialCategoryParts[0];
    detectedCatL2 = initialCategoryParts[1];
  } else if (initialCategoryParts.length === 1) {
    if (categoryTaxonomy[initialCategoryParts[0]]) {
      detectedCatL1 = initialCategoryParts[0];
      detectedCatL2 = (categoryTaxonomy[initialCategoryParts[0]] || [])[0] || "";
    } else {
      for (const [parent, subs] of Object.entries(categoryTaxonomy || {})) {
        if (subs.includes(initialCategoryParts[0])) {
          detectedCatL1 = parent;
          detectedCatL2 = initialCategoryParts[0];
          break;
        }
      }
    }
  }

  const initialCatL1 = detectedCatL1 || (Object.keys(categoryTaxonomy)[0] || "");
  const initialCatL2 = (categoryTaxonomy[initialCatL1] || []).includes(detectedCatL2)
    ? detectedCatL2
    : (categoryTaxonomy[initialCatL1] || [])[0] || "";

  // Parse initial Catalog Path levels
  const initialVariantParts = (product?.catalogPath || product?.variant || "")
    .split(">")
    .map((s) => s.trim())
    .filter(Boolean);
  let initialCatalogL1 = catalogPathTaxonomy[initialVariantParts[0]] ? initialVariantParts[0] : (Object.keys(catalogPathTaxonomy)[0] || "");
  let initialCatalogL2 = (catalogPathTaxonomy[initialCatalogL1] || []).includes(initialVariantParts[1])
    ? initialVariantParts[1]
    : (catalogPathTaxonomy[initialCatalogL1] || [])[0] || "";

  if ((catalogPathTaxonomy[initialCatalogL1] || []).includes(initialCatL2)) {
    initialCatalogL2 = initialCatL2;
  }

  const [catL1, setCatL1] = useState(initialCatL1);
  const [catL2, setCatL2] = useState(initialCatL2);
  const [catalogL1, setCatalogL1] = useState(initialCatalogL1);
  const [catalogL2, setCatalogL2] = useState(initialCatalogL2);

  const [uploadingCount, setUploadingCount] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const [priceError, setPriceError] = useState("");

  // Edit mode: MRP is the stored MRP (falls back to the selling price when none is stored).
  // Discount % comes from the backend if present, otherwise it is derived from MRP and price.
  const initialMrp =
    product && (product.mrp != null || product.price != null)
      ? product.mrp != null && Number(product.mrp) > 0
        ? product.mrp
        : product.price
      : "";

  const initialDiscount = (() => {
    if (!product) return "";
    if (product.discountPercent != null) return product.discountPercent;
    const m = Number(initialMrp);
    const p = Number(product.price);
    if (m > 0 && p >= 0 && m > p) {
      return Math.round(((m - p) / m) * 10000) / 100;
    }
    return 0;
  })();

  const [form, setForm] = useState(
    product
      ? {
          name: product.name || "",
          sku: product.sku || "",
          mrp: initialMrp,
          discountPercent: initialDiscount,
          available: product.available ?? "",
          brand: product.brand || "",
          brandVariant: product.brandVariant || "",
          colors: product.colors || [],
          sizes: product.sizes || [],
          variants: product.variants || [],
          description: product.description || "",
          status: product.status === "Draft" ? "Published" : (product.status || "Published"),
          images: product.images || [],
        }
      : {
          name: "",
          sku: "",
          mrp: "",
          discountPercent: "",
          available: "",
          brand: "",
          brandVariant: "",
          colors: [],
          sizes: [],
          variants: [],
          description: "",
          status: "Published",
          images: [],
        }
  );

  // Auto-calculated selling price (MRP - discount %)
  const mrpNum = Number(form.mrp);
  const discountNum = Number(form.discountPercent) || 0;
  const autoSellingPrice = calcSellingPrice(form.mrp, form.discountPercent);
  const autoSaveAmount =
    form.mrp !== "" && discountNum > 0
      ? Math.round((mrpNum - autoSellingPrice) * 100) / 100
      : 0;

  React.useEffect(() => {
    const keys = Object.keys(categoryTaxonomy || {});
    if (keys.length > 0 && (!catL1 || !keys.includes(catL1))) {
      const firstL1 = keys[0];
      setCatL1(firstL1);
      const subs = categoryTaxonomy[firstL1] || [];
      setCatL2(subs[0] || "");
    }
  }, [categoryTaxonomy, catL1]);

  React.useEffect(() => {
    const keys = Object.keys(catalogPathTaxonomy || {});
    if (keys.length > 0 && (!catalogL1 || !keys.includes(catalogL1))) {
      const firstL1 = keys[0];
      setCatalogL1(firstL1);
      const subs = catalogPathTaxonomy[firstL1] || [];
      setCatalogL2(subs[0] || "");
    }
  }, [catalogPathTaxonomy, catalogL1]);

  // Helper to detect preset mode based on category name
  const getCategoryPresetMode = (c1, c2) => {
    const combined = `${c1} ${c2}`.toLowerCase();
    if (combined.includes("watch") || combined.includes("jewelry") || combined.includes("chrono")) return "watches";
    if (combined.includes("footwear") || combined.includes("shoe") || combined.includes("sneaker") || combined.includes("boot")) return "footwear";
    return "clothes";
  };

  const [presetMode, setPresetMode] = useState(() => getCategoryPresetMode(initialCatL1, initialCatL2));
  const [customSizeInput, setCustomSizeInput] = useState("");
  const [customColorName, setCustomColorName] = useState("");
  const [customColorHex, setCustomColorHex] = useState("#2563eb");
  const [showCustomColorPicker, setShowCustomColorPicker] = useState(false);
  const [showVariantMatrix, setShowVariantMatrix] = useState(true);

  let adminCtx = null;
  try {
    adminCtx = useAdminProducts();
  } catch (e) {
    adminCtx = null;
  }

  // Live Sizes grouped by category discipline from live backend API
  const liveSizes = Array.isArray(adminCtx?.sizeVariants) ? adminCtx.sizeVariants : [];
  const apparelSizes = liveSizes.filter((s) => s.group === "Clothes & Apparel").map((s) => s.name);
  const watchDialSizes = liveSizes.filter((s) => s.group === "Watches (Dials)").map((s) => s.name);
  const watchStrapTypes = liveSizes.filter((s) => s.group === "Watches (Straps)").map((s) => s.name);
  const footwearSizes = liveSizes.filter((s) => s.group === "Footwear (UK)").map((s) => s.name);
  const customSizes = liveSizes.filter((s) => s.group === "Custom Specs" || !["Clothes & Apparel", "Watches (Dials)", "Watches (Straps)", "Footwear (UK)"].includes(s.group)).map((s) => s.name);

  const brandsList = Array.isArray(adminCtx?.brands) ? adminCtx.brands : [];

  const brandOptions = brandsList.map((b) => b.name);
  const activeBrandObj = brandsList.find(
    (b) => b.name?.toLowerCase() === (form.brand || "").toLowerCase()
  );
  const activeBrandEditions = Array.isArray(activeBrandObj?.editions)
    ? activeBrandObj.editions
    : [];

  // Popular Brand suggestions
  const brandSuggestions = brandOptions;

  // When Category Level 1 changes:
  const handleCatL1Change = (newL1) => {
    setCatL1(newL1);
    const subOptions = categoryTaxonomy[newL1] || [];
    const newL2 = subOptions[0] || "";
    setCatL2(newL2);
    setPresetMode(getCategoryPresetMode(newL1, newL2));
    syncCatalogPathWithCategoryL2(newL2, catalogL1);
  };

  // When Category Level 2 changes:
  const handleCatL2Change = (newL2) => {
    setCatL2(newL2);
    setPresetMode(getCategoryPresetMode(catL1, newL2));
    syncCatalogPathWithCategoryL2(newL2, catalogL1);
  };

  // Sync helper: When Category L2 changes, auto-update Catalog Path L2
  const syncCatalogPathWithCategoryL2 = (targetL2, currentCatPathL1) => {
    if (!targetL2) return;
    const currentSubOptions = catalogPathTaxonomy[currentCatPathL1] || [];
    if (currentSubOptions.includes(targetL2)) {
      setCatalogL2(targetL2);
      return;
    }
    for (const [section, subList] of Object.entries(catalogPathTaxonomy)) {
      if (subList.includes(targetL2)) {
        setCatalogL1(section);
        setCatalogL2(targetL2);
        return;
      }
    }
  };

  const handleCatalogL1Change = (newL1) => {
    setCatalogL1(newL1);
    const subOptions = catalogPathTaxonomy[newL1] || [];
    if (subOptions.includes(catL2)) {
      setCatalogL2(catL2);
    } else {
      setCatalogL2(subOptions[0] || "");
    }
  };

  const handleCatalogL2Change = (newL2) => {
    setCatalogL2(newL2);
  };

  // Default brand when options become available for new products
  useEffect(() => {
    if (!product && !form.brand && brandOptions.length > 0) {
      setForm((prev) => ({
        ...prev,
        brand: prev.brand || brandOptions[0],
      }));
    }
  }, [brandOptions, product, form.brand]);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadError("");

    // Validate size (10 MB limit as per API guide)
    for (const f of files) {
      if (f.size > 10 * 1024 * 1024) {
        setUploadError(`"${f.name}" exceeds the 10 MB limit.`);
        return;
      }
    }

    setUploadingCount((c) => c + files.length);

    for (const file of files) {
      // Local preview object for immediate visual feedback
      const tempPreview = URL.createObjectURL(file);
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, tempPreview],
      }));

      try {
        // Upload to Cloudinary via POST /api/admin/uploads/image
        const permanentCloudinaryUrl = await uploadImage(file, "products");
        setForm((prev) => ({
          ...prev,
          images: prev.images.map((img) =>
            img === tempPreview ? permanentCloudinaryUrl : img
          ),
        }));
      } catch (err) {
        console.error("Product image upload failed:", err);
        setUploadError(err.message || "Product image upload failed. Please try again.");
        // Remove the failed local preview
        setForm((prev) => ({
          ...prev,
          images: prev.images.filter((img) => img !== tempPreview),
        }));
      } finally {
        try {
          URL.revokeObjectURL(tempPreview);
        } catch {
          // ignore
        }
        setUploadingCount((c) => Math.max(0, c - 1));
      }
    }

    if (e.target) {
      e.target.value = "";
    }
  };

  const removeImage = (idx) => {
    setForm((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== idx) }));
  };

  // Variant generator function
  const autoGenerateVariants = (colorsList, sizesList, basePrice, baseSku, baseStock) => {
    if ((!colorsList || colorsList.length === 0) && (!sizesList || sizesList.length === 0)) {
      return [];
    }
    const cleanSku = baseSku ? baseSku.trim() : "SKU";
    const numPrice = Number(basePrice) || 0;
    const numStock = Number(baseStock) || 0;

    const list = [];
    if (colorsList.length > 0 && sizesList.length > 0) {
      const perStock = Math.max(1, Math.floor(numStock / (colorsList.length * sizesList.length)) || 5);
      colorsList.forEach((c) => {
        const cName = typeof c === "string" ? c : c.name;
        sizesList.forEach((s) => {
          const varName = `${cName} / ${s}`;
          const cCode = cName.substring(0, 3).toUpperCase();
          const sCode = s.replace(/[^a-zA-Z0-9]/g, "").substring(0, 4).toUpperCase();
          list.push({
            name: varName,
            sku: `${cleanSku}-${cCode}-${sCode}`,
            stock: perStock,
            price: numPrice
          });
        });
      });
    } else if (colorsList.length > 0) {
      const perStock = Math.max(1, Math.floor(numStock / colorsList.length) || 10);
      colorsList.forEach((c) => {
        const cName = typeof c === "string" ? c : c.name;
        const cCode = cName.substring(0, 3).toUpperCase();
        list.push({
          name: cName,
          sku: `${cleanSku}-${cCode}`,
          stock: perStock,
          price: numPrice
        });
      });
    } else if (sizesList.length > 0) {
      const perStock = Math.max(1, Math.floor(numStock / sizesList.length) || 10);
      sizesList.forEach((s) => {
        const sCode = s.replace(/[^a-zA-Z0-9]/g, "").substring(0, 4).toUpperCase();
        list.push({
          name: s,
          sku: `${cleanSku}-${sCode}`,
          stock: perStock,
          price: numPrice
        });
      });
    }
    return list;
  };

  // Toggle Color
  const toggleColor = (colorObj) => {
    setForm((prev) => {
      const exists = prev.colors.some((c) => (typeof c === "string" ? c === colorObj.name : c.name === colorObj.name));
      const newColors = exists
        ? prev.colors.filter((c) => (typeof c === "string" ? c !== colorObj.name : c.name !== colorObj.name))
        : [...prev.colors, colorObj];
      const newVariants = autoGenerateVariants(newColors, prev.sizes, calcSellingPrice(prev.mrp, prev.discountPercent), prev.sku, prev.available);
      return { ...prev, colors: newColors, variants: newVariants };
    });
  };

  // Add Custom Color
  const handleAddCustomColor = () => {
    if (!customColorName.trim()) return;
    const newColor = { name: customColorName.trim(), hex: customColorHex };
    setForm((prev) => {
      const exists = prev.colors.some((c) => c.name.toLowerCase() === newColor.name.toLowerCase());
      const newColors = exists ? prev.colors : [...prev.colors, newColor];
      const newVariants = autoGenerateVariants(newColors, prev.sizes, calcSellingPrice(prev.mrp, prev.discountPercent), prev.sku, prev.available);
      return { ...prev, colors: newColors, variants: newVariants };
    });
    if (adminCtx?.createColorVariant) {
      adminCtx.createColorVariant(newColor).catch(() => {});
    }
    setCustomColorName("");
    setShowCustomColorPicker(false);
  };

  // Remove Color
  const removeColor = (colorName) => {
    setForm((prev) => {
      const newColors = prev.colors.filter((c) => (typeof c === "string" ? c !== colorName : c.name !== colorName));
      const newVariants = autoGenerateVariants(newColors, prev.sizes, calcSellingPrice(prev.mrp, prev.discountPercent), prev.sku, prev.available);
      return { ...prev, colors: newColors, variants: newVariants };
    });
  };

  // Toggle Size
  const toggleSize = (sizeVal) => {
    setForm((prev) => {
      const exists = prev.sizes.includes(sizeVal);
      const newSizes = exists ? prev.sizes.filter((s) => s !== sizeVal) : [...prev.sizes, sizeVal];
      const newVariants = autoGenerateVariants(prev.colors, newSizes, calcSellingPrice(prev.mrp, prev.discountPercent), prev.sku, prev.available);
      return { ...prev, sizes: newSizes, variants: newVariants };
    });
  };

  // Add Custom Size
  const handleAddCustomSize = (e) => {
    if (e) e.preventDefault();
    if (!customSizeInput.trim()) return;
    const val = customSizeInput.trim();
    if (!form.sizes.includes(val)) {
      toggleSize(val);
    }
    if (adminCtx?.createSizeVariant) {
      const targetGroup =
        presetMode === "watches"
          ? "Watches (Dials)"
          : presetMode === "footwear"
          ? "Footwear (UK)"
          : presetMode === "clothes"
          ? "Clothes & Apparel"
          : "Custom Specs";
      adminCtx.createSizeVariant({ name: val, group: targetGroup }).catch(() => {});
    }
    setCustomSizeInput("");
  };

  const updateVariantRow = (index, field, value) => {
    setForm((prev) => {
      const next = [...prev.variants];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, variants: next };
    });
  };

  const removeVariantRow = (index) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index)
    }));
  };

  const submit = (e) => {
    e.preventDefault();
    if (uploadingCount > 0) {
      setUploadError("Please wait for images to finish uploading to Cloudinary before saving.");
      return;
    }
    if (!form.name.trim() || !form.sku.trim() || form.mrp === "") return;

    // Discount must be between 0 and 100
    const discount = form.discountPercent === "" ? 0 : Number(form.discountPercent);
    if (isNaN(discount) || discount < 0 || discount > 100) {
      setPriceError("Discount must be between 0 and 100.");
      return;
    }
    if (Number(form.mrp) < 0) {
      setPriceError("MRP cannot be negative.");
      return;
    }
    setPriceError("");

    // Filter out temporary blob: or data: URLs to ensure only permanent public URLs are saved
    const cleanImages = (form.images || []).filter(
      (img) =>
        typeof img === "string" &&
        !img.startsWith("blob:") &&
        !img.startsWith("data:")
    );

    // Clean leaf category name (e.g., 'Monitors', never 'monitors >')
    const leafCategory = (catL2 || catL1 || "General").trim();
    // Full hierarchical catalogPath (e.g., 'Electronics > Monitors')
    const computedCatalogPath = catL1 ? (catL2 ? `${catL1} > ${catL2}` : catL1) : leafCategory;
    const computedVariant = catalogL1 ? (catalogL2 ? `${catalogL1} > ${catalogL2}` : catalogL1) : "";
    const finalBrand = form.brand?.trim() || (brandOptions.length > 0 ? brandOptions[0] : "General");

    const totalStock = form.variants.length > 0
      ? form.variants.reduce((acc, curr) => acc + (Number(curr.stock) || 0), 0)
      : Number(form.available || 0);

    const base = {
      ...product,
      id: product?.id || `PRD-${Math.floor(100 + Math.random() * 800)}`,
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: leafCategory,
      catalogPath: computedCatalogPath,
      variant: computedVariant,
      brand: finalBrand,
      brandVariant: form.brandVariant.trim(),
      colors: form.colors,
      sizes: form.sizes,
      variants: form.variants,
      // Admin enters MRP + discount %. The backend recalculates the selling price.
      mrp: Number(form.mrp),
      discountPercent: discount,
      price: calcSellingPrice(form.mrp, discount), // for local display only
      available: totalStock,
      reserved: product?.reserved || 0,
      sales: product?.sales || 0,
      revenue: product?.revenue || 0,
      status: form.status,
      updated:
        new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) +
        " " +
        new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      description: form.description.trim() || "Product description.",
      images: cleanImages,
    };
    onSave(base);
  };

  const storefrontSlug = `/${slugify(catalogL1)}/${slugify(catalogL2)}`;

  const formContent = (
    <>
      <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-[#ededf8] max-[768px]:pb-3">
          <div className="flex-1 min-w-0">
            <h2 className="m-0 text-[19px] font-extrabold text-[#191b23] leading-[1.25] max-[768px]:text-[18px]">
              {product ? "Edit Product" : "Add Product"}
            </h2>
            <div className="text-[11.5px] text-[#667085] mt-1 leading-[1.35] max-[768px]:text-[11px]">
              Configure product details, category taxonomy, colors, size variants, and inventory.
            </div>
          </div>
          <button
            type="button"
            className="p-0 w-8 h-8 min-w-[32px] min-h-[32px] shrink-0 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] grid place-items-center mt-px ml-auto cursor-pointer transition-colors"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            <FiX size={16} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-3.5 max-[768px]:grid-cols-1 max-[768px]:gap-[11px] max-[768px]:mt-[11px]">
          {/* Product Name */}
          <div className="col-span-2 max-[768px]:col-span-1 flex flex-col gap-1.5">
            <label className="text-[11.5px] font-bold text-[#191b23] max-[768px]:text-[11px]">Product Name *</label>
            <input
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 max-[768px]:text-[13px] box-border"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Linen Blend Shirt or Octane Chronograph Watch"
              required
            />
          </div>

          {/* Product Images */}
          <div className="col-span-2 max-[768px]:col-span-1 flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <label className="text-[11.5px] font-bold text-[#191b23] max-[768px]:text-[11px]">
                Product Images
              </label>
              {uploadingCount > 0 && (
                <span className="text-[11px] font-semibold text-[#0056c3] flex items-center gap-1">
                  <FiLoader className="animate-spin" size={12} />
                  Uploading {uploadingCount} image{uploadingCount > 1 ? "s" : ""} to Cloudinary...
                </span>
              )}
            </div>
            <label
              className={`border-2 border-dashed border-[#0056c3] rounded-[10px] bg-[#f8faff] p-[18px] text-center text-[#0056c3] cursor-pointer flex flex-col items-center justify-center transition-all duration-180 hover:bg-[#edf3ff] hover:border-[#004094] ${
                uploadingCount > 0 ? "opacity-75 pointer-events-none" : ""
              }`}
            >
              {uploadingCount > 0 ? (
                <FiLoader size={24} className="mb-1 animate-spin text-[#0056c3]" />
              ) : (
                <FiImage size={24} className="mb-1" />
              )}
              <div className="font-extrabold text-xs">
                {uploadingCount > 0 ? "Uploading to Cloudinary..." : "Click or Drag images to upload"}
              </div>
              <div className="text-[11px] text-[#424753] mt-0.5">
                Supports JPG, PNG, WEBP, GIF, SVG, AVIF, BMP, HEIC (up to 10MB)
              </div>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploadingCount > 0}
                className="hidden"
                onChange={handleImageUpload}
              />
            </label>
            {uploadError && (
              <div className="text-[11.5px] text-[#b12626] font-medium bg-[#fef2f2] border border-[#fecaca] rounded-md px-2.5 py-1.5 mt-1">
                {uploadError}
              </div>
            )}
            {form.images.length > 0 && (
              <div className="flex gap-2.5 flex-wrap mt-2.5">
                {form.images.map((img, i) => {
                  const isBlob = typeof img === "string" && img.startsWith("blob:");
                  return (
                    <div
                      key={i}
                      className="w-16 h-16 rounded-lg border border-[#c2c6d5] relative bg-[#f3f3fe] shrink-0 overflow-hidden"
                    >
                      <img
                        src={img}
                        alt={`Preview ${i + 1}`}
                        className={`w-full h-full rounded-[7px] object-cover ${
                          isBlob ? "opacity-50 blur-[0.5px]" : ""
                        }`}
                      />
                      {isBlob && (
                        <div className="absolute inset-0 grid place-items-center bg-black/20">
                          <FiLoader className="animate-spin text-white" size={16} />
                        </div>
                      )}
                      <button
                        type="button"
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#b12626] text-white border-0 grid place-items-center text-[11px] cursor-pointer shadow-[0_2px_6px_rgba(0,0,0,0.18)] hover:bg-[#8f1e1e]"
                        onClick={() => removeImage(i)}
                        title="Remove image"
                      >
                        <FiX />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Row: SKU & Brand */}
          <div className="col-span-1 flex flex-col gap-1.5">
            <label className="text-[11.5px] font-bold text-[#191b23] max-[768px]:text-[11px]">Product SKU *</label>
            <input
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 max-[768px]:text-[13px] box-border"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              placeholder="e.g. AMH-SHR-117"
              required
            />
          </div>

          <div className="col-span-1 flex flex-col gap-1.5 relative z-50">
            <label className="text-[11.5px] font-bold text-[#191b23] max-[768px]:text-[11px]">Brand *</label>
            <MasterDropdown
              className="w-full"
              fullWidth
              options={brandOptions}
              value={form.brand}
              onChange={(val) => {
                const chosenBrand = brandsList.find((b) => b.name === val);
                const defaultEdition = chosenBrand?.editions?.[0] || "";
                setForm((prev) => ({
                  ...prev,
                  brand: val,
                  brandVariant: defaultEdition || prev.brandVariant,
                }));
              }}
            />
          </div>

          {/* Brand Variant / Edition */}
          <div className="col-span-2 max-[768px]:col-span-1 flex flex-col gap-1.5 relative z-40">
            <label className="text-[11.5px] font-bold text-[#191b23] flex items-center gap-1.5 max-[768px]:text-[11px]">
              <span>Brand Variant / Edition / Series</span>
              <span className="text-[10px] bg-[#eff6ff] text-[#0056c3] font-bold px-1.5 py-0.2 rounded border border-[#bfdbfe]">
                {form.brand}
              </span>
            </label>
            <div className="flex gap-2">
              <input
                className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 max-[768px]:text-[13px] box-border flex-1"
                value={form.brandVariant}
                onChange={(e) => setForm({ ...form, brandVariant: e.target.value })}
                placeholder="e.g. Octane Chrono Pro, Heritage Edition, Relaxed Fit"
              />
            </div>
            {/* Quick Suggestions */}
            <div className="flex gap-1.5 flex-wrap mt-1">
              {activeBrandEditions.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setForm({ ...form, brandVariant: tag })}
                  className={`border rounded px-2 py-0.5 text-[10.5px] font-semibold cursor-pointer transition-colors ${
                    form.brandVariant === tag ? "border-[#fde68a] bg-[#fef3c7] text-[#92400e]" : "border-[#e2e8f0] bg-[#f8fafc] text-[#475569] hover:bg-[#f1f5f9]"
                  }`}
                >
                  + {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Category Level 1 Field */}
          <div className="col-span-1 flex flex-col gap-1.5 relative z-30">
            <label className="text-[11.5px] font-bold text-[#191b23] max-[768px]:text-[11px]">
              Parent Category (Level 1) *
            </label>
            <MasterDropdown
              className="w-full"
              fullWidth
              options={Object.keys(categoryTaxonomy)}
              value={catL1}
              onChange={handleCatL1Change}
            />
          </div>

          {/* Subcategory Level 2 Field */}
          <div className="col-span-1 flex flex-col gap-1.5 relative z-30">
            <label className="text-[11.5px] font-bold text-[#191b23] max-[768px]:text-[11px]">
              Subcategory (Level 2) *
            </label>
            <MasterDropdown
              className="w-full"
              fullWidth
              options={categoryTaxonomy[catL1] || []}
              value={catL2}
              onChange={handleCatL2Change}
            />
          </div>

          {/* Catalog Path & Storefront Route */}
          <div className="col-span-2 max-[768px]:col-span-1 flex flex-col gap-1.5 relative z-20">
            <label className="text-[11.5px] font-bold text-[#191b23] flex justify-between items-center max-[768px]:text-[11px]">
              <span className="flex items-center gap-1.5">
                Catalog Breadcrumb Path
                <span className="inline-flex items-center gap-1 bg-[#eef3ff] text-[#0056c3] text-[10.5px] font-bold py-0.5 px-2 rounded-full border border-[#d0e0fc]">
                  <FiLink size={10} /> Auto-Synced
                </span>
              </span>
            </label>
            <div className="flex items-center gap-1.5 relative max-[768px]:flex-col max-[768px]:items-stretch max-[768px]:gap-1.5">
              <MasterDropdown
                className="flex-1 min-w-0"
                fullWidth
                options={Object.keys(catalogPathTaxonomy)}
                value={catalogL1}
                onChange={handleCatalogL1Change}
              />
              <span className="text-[#8c95a6] text-base font-bold select-none shrink-0 max-[768px]:hidden">›</span>
              <MasterDropdown
                className="flex-1 min-w-0"
                fullWidth
                options={catalogPathTaxonomy[catalogL1] || []}
                value={catalogL2}
                onChange={handleCatalogL2Change}
              />
            </div>
            <div className="mt-1.5 text-[11px] font-medium text-[#667085] flex items-center gap-1 bg-[#f3f3fe] p-2 rounded-[7px] border border-[#ededf8] max-[768px]:flex-wrap max-[768px]:break-all">
              <span className="text-[#667085]">Storefront:</span>
              <span className="font-extrabold text-[#191b23]">{storefrontSlug}</span>
            </div>
          </div>

          {/* MRP & Available Stock */}
          <div className="col-span-2 max-[768px]:col-span-1 grid grid-cols-2 gap-3 max-[768px]:grid-cols-2 max-[768px]:gap-2.5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-bold text-[#191b23] max-[768px]:text-[11px]">MRP / Original Price (₹) *</label>
              <input
                type="number"
                className={`w-full h-[38px] border rounded-lg bg-white px-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 max-[768px]:text-[13px] box-border ${
                  priceError ? "border-[#b12626]" : "border-[#c2c6d5]"
                }`}
                value={form.mrp}
                onChange={(e) => {
                  const newMrp = e.target.value;
                  setPriceError("");
                  setForm((prev) => ({
                    ...prev,
                    mrp: newMrp,
                    variants: autoGenerateVariants(prev.colors, prev.sizes, calcSellingPrice(newMrp, prev.discountPercent), prev.sku, prev.available)
                  }));
                }}
                placeholder="e.g. 2499"
                min="0"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-bold text-[#191b23] max-[768px]:text-[11px]">Total Available Stock</label>
              <input
                type="number"
                className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 max-[768px]:text-[13px] box-border"
                value={form.available}
                onChange={(e) => {
                  const newStock = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    available: newStock,
                    variants: autoGenerateVariants(prev.colors, prev.sizes, calcSellingPrice(prev.mrp, prev.discountPercent), prev.sku, newStock)
                  }));
                }}
                placeholder="0"
                min="0"
              />
            </div>
          </div>

          {/* Discount % & Auto Selling Price */}
          <div className="col-span-2 max-[768px]:col-span-1 grid grid-cols-2 gap-3 max-[768px]:grid-cols-2 max-[768px]:gap-2.5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-bold text-[#191b23] max-[768px]:text-[11px]">Discount (%)</label>
              <input
                type="number"
                className={`w-full h-[38px] border rounded-lg bg-white px-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 max-[768px]:text-[13px] box-border ${
                  priceError ? "border-[#b12626]" : "border-[#c2c6d5]"
                }`}
                value={form.discountPercent}
                onChange={(e) => {
                  const newDiscount = e.target.value;
                  setPriceError("");
                  setForm((prev) => ({
                    ...prev,
                    discountPercent: newDiscount,
                    variants: autoGenerateVariants(prev.colors, prev.sizes, calcSellingPrice(prev.mrp, newDiscount), prev.sku, prev.available)
                  }));
                }}
                placeholder="e.g. 10 (leave blank for no discount)"
                min="0"
                max="100"
                step="0.01"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11.5px] font-bold text-[#191b23] max-[768px]:text-[11px]">Selling Price (Auto)</label>
              <div className="w-full h-[38px] border border-[#ededf8] rounded-lg bg-[#f3f3fe] px-2.5 text-[12.5px] font-bold text-[#191b23] flex items-center box-border max-[768px]:text-[13px]">
                {form.mrp !== "" ? (
                  <span className="text-[#15803d]">
                    ₹{autoSellingPrice.toLocaleString("en-IN")}
                    {autoSaveAmount > 0 && (
                      <span className="font-medium text-[#667085]">
                        {" "}· Save ₹{autoSaveAmount.toLocaleString("en-IN")}
                      </span>
                    )}
                  </span>
                ) : (
                  <span className="font-medium text-[#8c95a6]">Enter MRP</span>
                )}
              </div>
            </div>

            {priceError && (
              <div className="col-span-2 text-[11.5px] text-[#b12626] font-medium bg-[#fef2f2] border border-[#fecaca] rounded-md px-2.5 py-1.5">
                {priceError}
              </div>
            )}
          </div>

          <div className="col-span-1 flex flex-col gap-1.5 relative z-10">
            <label className="text-[11.5px] font-bold text-[#191b23] max-[768px]:text-[11px]">Catalog Status</label>
            <MasterDropdown
              className="w-full"
              fullWidth
              options={["Published", "Archived"]}
              value={form.status === "Draft" ? "Published" : form.status}
              onChange={(val) => setForm({ ...form, status: val })}
            />
          </div>

          {/* ================= VARIANT SECTION: COLORS ================= */}
          <div className="col-span-2 max-[768px]:col-span-1 flex flex-col gap-1.5 border-t border-[#ededf8] pt-3.5 mt-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-extrabold text-[#111827] m-0">
                Product Colors ({form.colors.length} selected)
              </label>
              <button
                type="button"
                className="border-0 bg-transparent text-[#0056c3] text-[11.5px] font-bold cursor-pointer hover:underline"
                onClick={() => setShowCustomColorPicker((v) => !v)}
              >
                {showCustomColorPicker ? "Close Custom Color" : "+ Custom Color"}
              </button>
            </div>

            {/* Custom Color Input Box */}
            {showCustomColorPicker && (
              <div className="flex items-center gap-2 mt-2 p-2.5 bg-[#f8faff] rounded-lg border border-[#bfdbfe] max-[768px]:flex-wrap max-[768px]:gap-1.5">
                <input
                  type="color"
                  value={customColorHex}
                  onChange={(e) => setCustomColorHex(e.target.value)}
                  className="w-[34px] h-[34px] p-0 border-0 rounded-md cursor-pointer bg-transparent shrink-0"
                />
                <input
                  className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] flex-1 min-w-[120px] max-[768px]:flex-[1_1_calc(100%-50px)]"
                  value={customColorName}
                  onChange={(e) => setCustomColorName(e.target.value)}
                  placeholder="e.g. Space Grey, Champagne, Coral"
                />
                <button
                  type="button"
                  className="h-[34px] px-3.5 inline-flex items-center justify-center gap-1.5 text-[11.5px] font-extrabold cursor-pointer whitespace-nowrap select-none shrink-0 border-0 bg-[#fd661d] text-white rounded-lg shadow-[0_4px_12px_rgba(253,102,29,0.2)] hover:bg-[#e25510] disabled:opacity-50 disabled:cursor-not-allowed max-[768px]:w-full max-[768px]:mt-0.5"
                  onClick={handleAddCustomColor}
                  disabled={!customColorName.trim()}
                >
                  Add Color
                </button>
              </div>
            )}

            {/* Swatches list */}
            <div className="flex gap-2 flex-wrap items-center mt-1.5 max-[768px]:gap-1.5 max-[768px]:max-h-[140px] max-[768px]:overflow-y-auto">
              {(Array.isArray(adminCtx?.colorVariants) ? adminCtx.colorVariants : []).map((cp) => {
                const isSelected = form.colors.some((c) => (typeof c === "string" ? c === cp.name : c.name === cp.name));
                return (
                  <button
                    key={cp.id || cp.name}
                    type="button"
                    className={`inline-flex items-center gap-1.5 py-[5px] px-[11px] rounded-full border-[1.5px] border-[#d1d5db] bg-white text-[11.5px] font-bold text-[#1e293b] cursor-pointer transition-all duration-150 hover:border-[#0056c3] hover:bg-[#f0f6ff] max-[768px]:py-1 max-[768px]:px-2 max-[768px]:text-[11px] ${
                      isSelected ? "border-[#0056c3] bg-[#eff6ff] text-[#004094] shadow-[0_0_0_2px_rgba(0,86,195,0.18)]" : ""
                    }`}
                    onClick={() => toggleColor(cp)}
                  >
                    <span className="w-3.5 h-3.5 rounded-full border border-black/20 inline-block shrink-0 align-middle" style={{ backgroundColor: cp.hex }} />
                    <span>{cp.name}</span>
                    {isSelected && <FiCheck size={12} color="#0056c3" />}
                  </button>
                );
              })}
              {(!adminCtx?.colorVariants || adminCtx.colorVariants.length === 0) && (
                <span className="text-[11.5px] text-[#64748b] italic">
                  No color swatches in catalog yet. Click "+ Custom Color" above to add swatches live.
                </span>
              )}
            </div>

            {/* Selected Color Chips */}
            {form.colors.length > 0 && (
              <div className="flex gap-1.5 flex-wrap mt-2">
                {form.colors.map((c, i) => {
                  const cName = typeof c === "string" ? c : c.name;
                  const cHex = typeof c === "string" ? "#191b23" : c.hex;
                  return (
                    <span key={i} className="inline-flex items-center gap-1 py-0.5 px-[7px] rounded-[5px] bg-[#eff6ff] border border-[#bfdbfe] text-[11px] font-bold text-[#334155]">
                      <span className="w-2.5 h-2.5 rounded-full border border-black/20 inline-block shrink-0" style={{ backgroundColor: cHex }} />
                      <strong className="text-[#1e40af]">{cName}</strong>
                      <button type="button" className="border-0 bg-transparent text-[#94a3b8] cursor-pointer p-0 grid place-items-center text-[11px] ml-0.5 hover:text-[#b12626]" onClick={() => removeColor(cName)}>
                        <FiX />
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* ================= VARIANT SECTION: SIZES & SPECS ================= */}
          <div className="col-span-2 max-[768px]:col-span-1 flex flex-col gap-1.5 border-t border-[#ededf8] pt-3.5 mt-1">
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-extrabold text-[#111827] m-0">
                Size & Specification Variants ({form.sizes.length} selected)
              </label>
              <span className="text-[11px] text-[#64748b]">
                Active: <b>{catL1} &gt; {catL2}</b>
              </span>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="flex gap-1 bg-[#f1f5f9] p-[3px] rounded-lg mb-2.5 max-[768px]:overflow-x-auto max-[768px]:whitespace-nowrap max-[768px]:flex-nowrap max-[768px]:p-[3px] max-[768px]:gap-1 max-[768px]:mb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <button
                type="button"
                className={`flex-1 py-1.5 px-2.5 rounded-md border-0 bg-transparent text-[11.5px] font-bold text-[#64748b] cursor-pointer text-center transition-all duration-150 hover:text-[#004094] max-[768px]:flex-none max-[768px]:text-[11px] max-[768px]:py-1.5 max-[768px]:px-[11px] ${
                  presetMode === "clothes" ? "bg-white text-[#004094] shadow-[0_1px_3px_rgba(0,0,0,0.08)]" : ""
                }`}
                onClick={() => setPresetMode("clothes")}
              >
                Clothes & Apparel (S, M, L...)
              </button>
              <button
                type="button"
                className={`flex-1 py-1.5 px-2.5 rounded-md border-0 bg-transparent text-[11.5px] font-bold text-[#64748b] cursor-pointer text-center transition-all duration-150 hover:text-[#004094] max-[768px]:flex-none max-[768px]:text-[11px] max-[768px]:py-1.5 max-[768px]:px-[11px] ${
                  presetMode === "watches" ? "bg-white text-[#004094] shadow-[0_1px_3px_rgba(0,0,0,0.08)]" : ""
                }`}
                onClick={() => setPresetMode("watches")}
              >
                Watches (Dial & Straps)
              </button>
              <button
                type="button"
                className={`flex-1 py-1.5 px-2.5 rounded-md border-0 bg-transparent text-[11.5px] font-bold text-[#64748b] cursor-pointer text-center transition-all duration-150 hover:text-[#004094] max-[768px]:flex-none max-[768px]:text-[11px] max-[768px]:py-1.5 max-[768px]:px-[11px] ${
                  presetMode === "footwear" ? "bg-white text-[#004094] shadow-[0_1px_3px_rgba(0,0,0,0.08)]" : ""
                }`}
                onClick={() => setPresetMode("footwear")}
              >
                Footwear (UK Sizes)
              </button>
              <button
                type="button"
                className={`flex-1 py-1.5 px-2.5 rounded-md border-0 bg-transparent text-[11.5px] font-bold text-[#64748b] cursor-pointer text-center transition-all duration-150 hover:text-[#004094] max-[768px]:flex-none max-[768px]:text-[11px] max-[768px]:py-1.5 max-[768px]:px-[11px] ${
                  presetMode === "custom" ? "bg-white text-[#004094] shadow-[0_1px_3px_rgba(0,0,0,0.08)]" : ""
                }`}
                onClick={() => setPresetMode("custom")}
              >
                Custom Specs
              </button>
            </div>

            {/* Presets by Mode */}
            {presetMode === "clothes" && (
              <div>
                <div className="text-[11px] text-[#64748b] mb-1.5 font-semibold">Standard Apparel Sizes:</div>
                <div className="flex gap-1.5 flex-wrap max-[768px]:gap-1.5">
                  {apparelSizes.map((sz) => {
                    const active = form.sizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        className={`py-[5px] px-3 rounded-md border border-[#cbd5e1] bg-white text-[11.5px] font-bold text-[#334155] cursor-pointer transition-all duration-150 hover:border-[#0056c3] hover:text-[#0056c3] hover:bg-[#f8faff] max-[768px]:py-[5px] max-[768px]:px-[9px] max-[768px]:text-[11px] ${
                          active ? "border-[#0056c3] bg-[#0056c3] text-white shadow-[0_2px_6px_rgba(0,86,195,0.25)] hover:bg-[#004094]" : ""
                        }`}
                        onClick={() => toggleSize(sz)}
                      >
                        {sz}
                      </button>
                    );
                  })}
                  {apparelSizes.length === 0 && (
                    <span className="text-[11px] text-[#64748b] italic">
                      No apparel sizes registered yet. Use the field below to add specs.
                    </span>
                  )}
                </div>
              </div>
            )}

            {presetMode === "watches" && (
              <div>
                <div className="text-[11px] text-[#64748b] mb-1 font-semibold">Watch Case / Dial Sizes:</div>
                <div className="flex gap-1.5 flex-wrap mb-2 max-[768px]:gap-1.5">
                  {watchDialSizes.map((sz) => {
                    const active = form.sizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        className={`py-[5px] px-3 rounded-md border border-[#cbd5e1] bg-white text-[11.5px] font-bold text-[#334155] cursor-pointer transition-all duration-150 hover:border-[#0056c3] hover:text-[#0056c3] hover:bg-[#f8faff] max-[768px]:py-[5px] max-[768px]:px-[9px] max-[768px]:text-[11px] ${
                          active ? "border-[#0056c3] bg-[#0056c3] text-white shadow-[0_2px_6px_rgba(0,86,195,0.25)] hover:bg-[#004094]" : ""
                        }`}
                        onClick={() => toggleSize(sz)}
                      >
                        {sz}
                      </button>
                    );
                  })}
                  {watchDialSizes.length === 0 && (
                    <span className="text-[11px] text-[#64748b] italic">
                      No dial sizes registered yet.
                    </span>
                  )}
                </div>

                <div className="text-[11px] text-[#64748b] mb-1 font-semibold">Watch Strap Options:</div>
                <div className="flex gap-1.5 flex-wrap max-[768px]:gap-1.5">
                  {watchStrapTypes.map((st) => {
                    const active = form.sizes.includes(st);
                    return (
                      <button
                        key={st}
                        type="button"
                        className={`py-[5px] px-3 rounded-md border border-[#cbd5e1] bg-white text-[11.5px] font-bold text-[#334155] cursor-pointer transition-all duration-150 hover:border-[#0056c3] hover:text-[#0056c3] hover:bg-[#f8faff] max-[768px]:py-[5px] max-[768px]:px-[9px] max-[768px]:text-[11px] ${
                          active ? "border-[#0056c3] bg-[#0056c3] text-white shadow-[0_2px_6px_rgba(0,86,195,0.25)] hover:bg-[#004094]" : ""
                        }`}
                        onClick={() => toggleSize(st)}
                      >
                        {st}
                      </button>
                    );
                  })}
                  {watchStrapTypes.length === 0 && (
                    <span className="text-[11px] text-[#64748b] italic">
                      No strap presets registered yet.
                    </span>
                  )}
                </div>
              </div>
            )}

            {presetMode === "footwear" && (
              <div>
                <div className="text-[11px] text-[#64748b] mb-1.5 font-semibold">Shoe Sizes (UK Standard):</div>
                <div className="flex gap-1.5 flex-wrap max-[768px]:gap-1.5">
                  {footwearSizes.map((sz) => {
                    const active = form.sizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        className={`py-[5px] px-3 rounded-md border border-[#cbd5e1] bg-white text-[11.5px] font-bold text-[#334155] cursor-pointer transition-all duration-150 hover:border-[#0056c3] hover:text-[#0056c3] hover:bg-[#f8faff] max-[768px]:py-[5px] max-[768px]:px-[9px] max-[768px]:text-[11px] ${
                          active ? "border-[#0056c3] bg-[#0056c3] text-white shadow-[0_2px_6px_rgba(0,86,195,0.25)] hover:bg-[#004094]" : ""
                        }`}
                        onClick={() => toggleSize(sz)}
                      >
                        {sz}
                      </button>
                    );
                  })}
                  {footwearSizes.length === 0 && (
                    <span className="text-[11px] text-[#64748b] italic">
                      No footwear sizes registered yet. Use the field below to add specs.
                    </span>
                  )}
                </div>
              </div>
            )}

            {presetMode === "custom" && (
              <div>
                <div className="text-[11px] text-[#64748b] mb-1.5 font-semibold">Custom Specifications:</div>
                <div className="flex gap-1.5 flex-wrap max-[768px]:gap-1.5">
                  {customSizes.map((sz) => {
                    const active = form.sizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        className={`py-[5px] px-3 rounded-md border border-[#cbd5e1] bg-white text-[11.5px] font-bold text-[#334155] cursor-pointer transition-all duration-150 hover:border-[#0056c3] hover:text-[#0056c3] hover:bg-[#f8faff] max-[768px]:py-[5px] max-[768px]:px-[9px] max-[768px]:text-[11px] ${
                          active ? "border-[#0056c3] bg-[#0056c3] text-white shadow-[0_2px_6px_rgba(0,86,195,0.25)] hover:bg-[#004094]" : ""
                        }`}
                        onClick={() => toggleSize(sz)}
                      >
                        {sz}
                      </button>
                    );
                  })}
                  {customSizes.length === 0 && (
                    <span className="text-[11px] text-[#64748b] italic">
                      No custom specifications registered yet. Use the field below to add specs.
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Custom tag adder */}
            <div className="flex gap-2 mt-2.5 max-[768px]:flex-wrap max-[768px]:gap-1.5">
              <input
                className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-[12.5px] text-[#191b23] outline-none transition-[border-color,box-shadow] focus:border-[#0056c3] flex-1 min-w-[120px]"
                value={customSizeInput}
                onChange={(e) => setCustomSizeInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleAddCustomSize(e); }}
                placeholder="Add custom size or spec (e.g. 32, 50ml, 256GB, Nylon Strap)..."
              />
              <button
                type="button"
                className="h-[38px] px-3.5 inline-flex items-center justify-center gap-1.5 text-[11.5px] font-extrabold cursor-pointer whitespace-nowrap select-none shrink-0 border border-[#c2c6d5] bg-white text-[#191b23] rounded-lg hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] max-[768px]:w-full"
                onClick={handleAddCustomSize}
              >
                + Add Spec
              </button>
            </div>

            {/* Selected Sizes Chips */}
            {form.sizes.length > 0 && (
              <div className="flex gap-1.5 flex-wrap mt-2">
                {form.sizes.map((sz, i) => (
                  <span key={i} className="inline-flex items-center gap-1 py-0.5 px-[7px] rounded-[5px] bg-[#f8fafc] border border-[#cbd5e1] text-[11px] font-bold text-[#334155]">
                    <strong className="text-[#0f172a]">{sz}</strong>
                    <button type="button" className="border-0 bg-transparent text-[#94a3b8] cursor-pointer p-0 grid place-items-center text-[11px] ml-0.5 hover:text-[#b12626]" onClick={() => toggleSize(sz)}>
                      <FiX />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* ================= VARIANT MATRIX & COMBINATIONS ================= */}
          {form.variants.length > 0 && (
            <div className="col-span-2 max-[768px]:col-span-1 mt-1.5">
              <div className="border border-[#e2e8f0] rounded-[9px] bg-[#fafbfe] p-3 max-[768px]:p-[10px_8px]">
                <div className="flex items-center justify-between mb-2 max-[768px]:flex-col max-[768px]:items-start max-[768px]:gap-2">
                  <div>
                    <strong className="text-[12.5px] text-[#0f172a] block">
                      Generated Variant Combinations ({form.variants.length})
                    </strong>
                    <div className="text-[11px] text-[#64748b] mt-0.5">
                      Per-variant SKU, inventory allocation, and price override
                    </div>
                  </div>
                  <div className="flex gap-1.5 max-[768px]:w-full max-[768px]:justify-between">
                    <button
                      type="button"
                      className="border border-[#cbd5e1] bg-white py-1 px-2 rounded-md text-[11px] cursor-pointer font-semibold hover:border-[#0056c3] hover:text-[#0056c3] inline-flex items-center gap-1"
                      onClick={() => setForm((prev) => ({
                        ...prev,
                        variants: autoGenerateVariants(prev.colors, prev.sizes, calcSellingPrice(prev.mrp, prev.discountPercent), prev.sku, prev.available)
                      }))}
                    >
                      <FiRefreshCw size={10} /> Reset Matrix
                    </button>
                    <button
                      type="button"
                      className="border border-[#cbd5e1] bg-white py-1 px-2 rounded-md text-[11px] cursor-pointer font-semibold hover:border-[#0056c3] hover:text-[#0056c3]"
                      onClick={() => setShowVariantMatrix((v) => !v)}
                    >
                      {showVariantMatrix ? "Collapse" : "Expand"}
                    </button>
                  </div>
                </div>

                {showVariantMatrix && (
                  <div className="max-h-[240px] overflow-y-auto overflow-x-auto mt-2 border border-[#e2e8f0] rounded-[7px] bg-white">
                    <table className="w-full min-w-[480px] border-collapse text-[11.5px] bg-white max-[768px]:min-w-[460px]">
                      <thead>
                        <tr>
                          <th className="bg-[#f1f5f9] py-[7px] px-2.5 text-[10.5px] font-extrabold text-[#475569] border-b border-[#e2e8f0] text-left uppercase">Combination</th>
                          <th className="bg-[#f1f5f9] py-[7px] px-2.5 text-[10.5px] font-extrabold text-[#475569] border-b border-[#e2e8f0] text-left uppercase">SKU Suffix</th>
                          <th className="bg-[#f1f5f9] py-[7px] px-2.5 text-[10.5px] font-extrabold text-[#475569] border-b border-[#e2e8f0] text-left uppercase w-[90px]">Stock</th>
                          <th className="bg-[#f1f5f9] py-[7px] px-2.5 text-[10.5px] font-extrabold text-[#475569] border-b border-[#e2e8f0] text-left uppercase w-[100px]">Price (₹)</th>
                          <th className="bg-[#f1f5f9] py-[7px] px-2.5 text-[10.5px] font-extrabold text-[#475569] border-b border-[#e2e8f0] text-left uppercase w-[36px]"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {form.variants.map((vr, idx) => (
                          <tr key={idx} className="border-b border-[#f1f5f9] hover:bg-[#f8faff]">
                            <td className="py-[7px] px-2.5 font-bold text-[#1e293b] align-middle">{vr.name}</td>
                            <td className="py-[7px] px-2.5 align-middle">
                              <input
                                className="w-full h-7 border border-[#cbd5e1] rounded-md px-2 text-[11px] outline-none focus:border-[#0056c3]"
                                value={vr.sku}
                                onChange={(e) => updateVariantRow(idx, "sku", e.target.value)}
                                placeholder="Variant SKU"
                              />
                            </td>
                            <td className="py-[7px] px-2.5 align-middle">
                              <input
                                type="number"
                                className="w-full h-7 border border-[#cbd5e1] rounded-md px-2 text-[11px] outline-none focus:border-[#0056c3]"
                                value={vr.stock}
                                onChange={(e) => updateVariantRow(idx, "stock", Number(e.target.value))}
                                placeholder="0"
                                min="0"
                              />
                            </td>
                            <td className="py-[7px] px-2.5 align-middle">
                              <input
                                type="number"
                                className="w-full h-7 border border-[#cbd5e1] rounded-md px-2 text-[11px] outline-none focus:border-[#0056c3]"
                                value={vr.price}
                                onChange={(e) => updateVariantRow(idx, "price", Number(e.target.value))}
                                placeholder="₹"
                              />
                            </td>
                            <td className="py-[7px] px-2.5 text-center align-middle">
                              <button
                                type="button"
                                className="border-0 bg-transparent text-[#94a3b8] cursor-pointer hover:text-[#b12626] p-1"
                                onClick={() => removeVariantRow(idx)}
                                title="Remove combination"
                              >
                                <FiX size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Description */}
          <div className="col-span-2 max-[768px]:col-span-1 flex flex-col gap-1.5">
            <label className="text-[11.5px] font-bold text-[#191b23] max-[768px]:text-[11px]">Product Description</label>
            <div className="border border-[#c2c6d5] rounded-lg bg-white overflow-hidden transition-colors focus-within:border-[#0056c3] focus-within:ring-2 focus-within:ring-[#0056c3]/15">
              <div className="flex items-center gap-1 p-[6px_10px] bg-[#fafbfe] border-b border-[#ededf8] max-[768px]:flex-wrap max-[768px]:gap-1 max-[768px]:p-[6px_8px]">
                <button type="button" className="w-[26px] h-[26px] rounded border-0 bg-transparent text-[#424753] cursor-pointer grid place-items-center text-xs font-bold hover:bg-[#ededf8] hover:text-[#004094] max-[768px]:w-7 max-[768px]:h-7" title="Bold"><b>B</b></button>
                <button type="button" className="w-[26px] h-[26px] rounded border-0 bg-transparent text-[#424753] cursor-pointer grid place-items-center text-xs font-bold hover:bg-[#ededf8] hover:text-[#004094] max-[768px]:w-7 max-[768px]:h-7" title="Italic"><i>I</i></button>
                <button type="button" className="w-[26px] h-[26px] rounded border-0 bg-transparent text-[#424753] cursor-pointer grid place-items-center text-xs font-bold hover:bg-[#ededf8] hover:text-[#004094] max-[768px]:w-7 max-[768px]:h-7" title="Underline"><u>U</u></button>
                <button type="button" className="w-[26px] h-[26px] rounded border-0 bg-transparent text-[#424753] cursor-pointer grid place-items-center text-xs font-bold hover:bg-[#ededf8] hover:text-[#004094] max-[768px]:w-7 max-[768px]:h-7" title="Strikethrough"><s>S</s></button>
                <span className="w-px h-3.5 bg-[#cbd5e1] mx-0.5" />
                <button type="button" className="w-[26px] h-[26px] rounded border-0 bg-transparent text-[#424753] cursor-pointer grid place-items-center text-xs font-bold hover:bg-[#ededf8] hover:text-[#004094] max-[768px]:w-7 max-[768px]:h-7" title="Bullet list">≡</button>
                <button type="button" className="w-[26px] h-[26px] rounded border-0 bg-transparent text-[#424753] cursor-pointer grid place-items-center text-xs font-bold hover:bg-[#ededf8] hover:text-[#004094] max-[768px]:w-7 max-[768px]:h-7" title="Numbered list">1.</button>
                <span className="w-px h-3.5 bg-[#cbd5e1] mx-0.5" />
                <button type="button" className="w-[26px] h-[26px] rounded border-0 bg-transparent text-[#424753] cursor-pointer grid place-items-center text-xs font-bold hover:bg-[#ededf8] hover:text-[#004094] max-[768px]:w-7 max-[768px]:h-7" title="Insert Link"><FiLink size={12} /></button>
                <button type="button" className="w-[26px] h-[26px] rounded border-0 bg-transparent text-[#424753] cursor-pointer grid place-items-center text-xs font-bold hover:bg-[#ededf8] hover:text-[#004094] max-[768px]:w-7 max-[768px]:h-7" title="Clear formatting" style={{ fontSize: 11 }}>Tx</button>
              </div>
              <textarea
                className="w-full border-0 outline-none p-[10px_12px] text-[12.5px] font-[inherit] text-[#191b23] min-h-[80px] resize-y bg-transparent"
                value={form.description}
                maxLength={1000}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Add any instruction or note for the order team..."
              />
              <div className="flex justify-end p-[4px_10px_8px] text-[11px] text-[#8c95a6] font-semibold">
                <span>{form.description.length} / 1000</span>
              </div>
            </div>
          </div>

          {product?.id && <ProductBundleEditor productId={product.id} />}
        </div>

        <div className="flex items-center justify-end gap-3 mt-5 pt-3.5 border-t border-[#ededf8] max-[768px]:flex-col-reverse max-[768px]:gap-2 max-[768px]:mt-3.5 max-[768px]:pt-3 max-[768px]:[&>button]:w-full max-[768px]:[&>button]:h-10 max-[768px]:[&>button]:text-[13px] max-[768px]:[&>button]:justify-center">
          <button
            type="button"
            className="h-[38px] rounded-[9px] px-3 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap select-none shrink-0 border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3]"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={uploadingCount > 0}
            className="h-[38px] rounded-[9px] px-3 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap select-none shrink-0 border-0 bg-[#fd661d] text-white shadow-[0_4px_12px_rgba(253,102,29,0.2)] hover:bg-[#e25510] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploadingCount > 0 ? (
              <>
                <FiLoader className="animate-spin" size={14} /> Uploading Images...
              </>
            ) : (
              <>
                <FiCheck /> {product ? "Save Changes" : "Add Product"}
              </>
            )}
          </button>
        </div>
    </>
  );

  if (isPage) {
    return (
      <div className="w-full min-h-[calc(100vh-80px)] bg-[#faf8ff] p-4 sm:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          <form
            className="bg-white rounded-[16px] border border-[#c2c6d5] shadow-[0_4px_24px_rgba(17,19,27,0.06)] p-6 sm:p-8 max-[768px]:p-4"
            onSubmit={submit}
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
        className="bg-white rounded-[14px] border border-[#c2c6d5] shadow-[0_18px_48px_rgba(17,19,27,0.24)] w-[min(780px,100%)] max-h-[92vh] overflow-y-auto p-6 max-[768px]:w-[calc(100vw-16px)] max-[768px]:max-w-full max-[768px]:p-[16px_12px] max-[768px]:max-h-[92vh] max-[768px]:max-h-[calc(100dvh-16px)] max-[768px]:rounded-xl max-[768px]:overflow-y-auto max-[768px]:overflow-x-hidden [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        initial={{ y: 20, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 20, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        {formContent}
      </motion.form>
    </motion.div>
  );
}