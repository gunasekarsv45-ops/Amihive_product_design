import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiImage,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiArrowUp,
  FiArrowDown,
  FiExternalLink,
  FiCheckCircle,
  FiClock,
  FiArchive,
  FiEye,
  FiEyeOff,
  FiRefreshCw,
  FiUploadCloud,
  FiX,
  FiCheck,
  FiAlertTriangle,
  FiRotateCcw,
} from "react-icons/fi";
import { uploadImage } from "../../../services/Admin/adminUploadService";
import { adminProductService } from "../../../services/Admin/adminProductService";
import MasterDropdown from "../Universal/MasterDropdown";

export const INITIAL_CATEGORY_OPTIONS = [];

export default function ShopByCategoryManager({
  availableCategories = [],
  productCounts = {},
  onNotify,
}) {
  const [items, setItems] = useState(() => {
    try {
      const stored = localStorage.getItem("amihive_shop_by_category_options");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed.map((i, idx) => ({
            ...i,
            sortOrder: i.sortOrder !== undefined ? i.sortOrder : idx + 1,
            countBadge: i.countBadge || (i.count !== undefined ? i.count : "0 Pieces"),
            status: i.status === "Draft" ? "Published" : (i.status || "Published"),
            active: i.status ? (i.status === "Published" || i.status === "Draft") : i.active !== false,
          }));
        }
      }
    } catch {}
    return [];
  });

  const [filterTab, setFilterTab] = useState("All"); // "All" | "Published" | "Archived"
  const [loadingBackend, setLoadingBackend] = useState(false);
  const [headerConfig, setHeaderConfig] = useState(() => {
    try {
      const stored = localStorage.getItem("amihive_shop_by_category_header");
      if (stored) return JSON.parse(stored);
    } catch {}
    return {
      campaign: "Curated Horological Disciplines",
      title: "Shop by Category",
      subtitle:
        "Explore artisanal luxury timepieces categorized by horological discipline, movement caliber, and master craft.",
    };
  });

  const [isEditingHeader, setIsEditingHeader] = useState(false);
  const [headerForm, setHeaderForm] = useState(headerConfig);
  const [editModalItem, setEditModalItem] = useState(null);
  const [uploadingId, setUploadingId] = useState(null);
  const [deleteCautionItem, setDeleteCautionItem] = useState(null);
  const [isResetCautionOpen, setIsResetCautionOpen] = useState(false);
  const [isDeletingShowcase, setIsDeletingShowcase] = useState(false);

  // Sync to localStorage and dispatch event for storefront
  const syncStorage = (newItems) => {
    setItems(newItems);
    try {
      localStorage.setItem(
        "amihive_shop_by_category_options",
        JSON.stringify(newItems)
      );
      window.dispatchEvent(new Event("amihive_shop_by_category_updated"));
    } catch (e) {
      console.error("Failed to sync shop by category:", e);
    }
  };

  const syncHeader = (newHeader) => {
    setHeaderConfig(newHeader);
    try {
      localStorage.setItem(
        "amihive_shop_by_category_header",
        JSON.stringify(newHeader)
      );
      window.dispatchEvent(new Event("amihive_shop_by_category_updated"));
    } catch (e) {}
  };

  // 1. Fetch categories from backend GET /admin/categories
  const fetchBackendCategories = () => {
    setLoadingBackend(true);
    adminProductService
      .getCategories()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped = data.map((cat, idx) => {
            const isActive = cat.active !== false && cat.status !== "INACTIVE";
            return {
              id: cat.id,
              name: cat.name,
              description: cat.description || "",
              imageUrl: cat.imageUrl || "",
              linkUrl:
                cat.linkUrl || `/products?category=${encodeURIComponent(cat.name)}`,
              active: isActive,
              status:
                cat.status === "INACTIVE" || cat.active === false
                  ? "Archived"
                  : "Published",
              sortOrder: cat.sortOrder !== undefined ? cat.sortOrder : idx + 1,
              productCount: cat.productCount ?? 0,
              countBadge: cat.countBadge || `${cat.productCount ?? 0} Pieces`,
            };
          });
          mapped.sort(
            (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.id - b.id
          );
          syncStorage(mapped);
        }
      })
      .catch((err) => {
        console.warn("[ShopByCategoryManager] Using cached categories:", err);
      })
      .finally(() => {
        setLoadingBackend(false);
      });
  };

  useEffect(() => {
    fetchBackendCategories();
  }, []);

  // 2. Status handler using PUT /admin/categories/{id}/status
  const handleSetStatus = (id, newStatus) => {
    const isActive = newStatus === "Published";
    const statusStr = isActive ? "ACTIVE" : "INACTIVE";

    // Optimistic local update
    const next = items.map((item) => {
      if (item.id === id) {
        return {
          ...item,
          status: newStatus,
          active: isActive,
        };
      }
      return item;
    });
    syncStorage(next);

    // Backend PUT /admin/categories/{id}/status
    adminProductService
      .updateCategoryStatus(id, { active: isActive, status: statusStr })
      .then((updated) => {
        if (updated && updated.id) {
          setItems((prev) =>
            prev.map((c) =>
              c.id === id
                ? {
                    ...c,
                    ...updated,
                    status: newStatus,
                    active: isActive,
                    countBadge: updated.countBadge || c.countBadge,
                  }
                : c
            )
          );
        }
      })
      .catch((err) => {
        console.warn("Backend status update error:", err);
      });

    const targetItem = items.find((i) => i.id === id);
    const name = targetItem?.name || "Category";
    if (onNotify) {
      if (newStatus === "Published") {
        onNotify("Showcase Published", `"${name}" is now live on customer homepage.`);
      } else if (newStatus === "Archived") {
        onNotify("Showcase Archived", `"${name}" moved to Archived showcase.`);
      }
    }
  };

  // 3. Move Reordering: swaps and updates sortOrder
  const handleMove = (id, direction) => {
    const index = items.findIndex((i) => i.id === id);
    if (index === -1) return;
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= items.length) return;

    const next = [...items];
    const temp = next[index];
    next[index] = next[targetIdx];
    next[targetIdx] = temp;

    const updatedWithOrder = next.map((item, idx) => ({
      ...item,
      sortOrder: idx + 1,
    }));
    syncStorage(updatedWithOrder);

    // Call backend PUT /admin/categories/{id} for both swapped items
    const itemA = updatedWithOrder[index];
    const itemB = updatedWithOrder[targetIdx];
    if (itemA?.id) {
      adminProductService
        .updateCategory(itemA.id, {
          name: itemA.name,
          sortOrder: itemA.sortOrder,
        })
        .catch(() => {});
    }
    if (itemB?.id) {
      adminProductService
        .updateCategory(itemB.id, {
          name: itemB.name,
          sortOrder: itemB.sortOrder,
        })
        .catch(() => {});
    }
  };

  // 4. Delete category using DELETE /admin/categories/{id}
  const handleDelete = (id) => {
    const targetItem = items.find((i) => i.id === id);
    if (!targetItem) return;
    setDeleteCautionItem(targetItem);
  };

  const handleConfirmDeleteShowcase = () => {
    if (!deleteCautionItem) return;
    setIsDeletingShowcase(true);
    const catName = deleteCautionItem.name || "Category";
    const next = items.filter((i) => i.id !== deleteCautionItem.id);
    syncStorage(next);

    adminProductService
      .deleteCategory(deleteCautionItem.id)
      .then(() => {
        if (onNotify) onNotify("Removed", `"${catName}" removed from showcase.`);
      })
      .catch((err) => {
        if (onNotify) onNotify("Removed", err?.message || `"${catName}" removed.`);
      })
      .finally(() => {
        setIsDeletingShowcase(false);
        setDeleteCautionItem(null);
      });
  };

  const handleResetDefaults = () => {
    setIsResetCautionOpen(true);
  };

  const handleConfirmResetDefaults = () => {
    fetchBackendCategories();
    setIsResetCautionOpen(false);
    if (onNotify) {
      onNotify("Reset Complete", "Showcase re-synchronized with live server catalog.");
    }
  };

  const handleOpenAdd = () => {
    const defaultName = availableCategories[0]?.name || "";
    setEditModalItem({
      name: defaultName,
      description: "",
      countBadge: `${productCounts[defaultName] || 0} Pieces`,
      imageUrl: "",
      linkUrl: defaultName ? `/products?category=${encodeURIComponent(defaultName)}` : "/products",
      status: "Published",
      active: true,
      sortOrder: items.length + 1,
      isNew: true,
    });
  };

  // 5. Save Category: POST /admin/categories (Add) or PUT /admin/categories/{id} (Edit)
  const handleSaveModalItem = (item) => {
    const isActive = item.status === "Published";
    const payload = {
      name: item.name.trim(),
      description: item.description?.trim() || "",
      imageUrl: item.imageUrl?.trim() || "",
      linkUrl: item.linkUrl?.trim() || "",
      active: isActive,
      sortOrder: item.sortOrder || items.length + 1,
    };

    if (item.isNew) {
      adminProductService
        .createCategory(payload)
        .then((created) => {
          const newItem = {
            ...item,
            ...created,
            id: created.id || Date.now(),
            active: isActive,
            status: item.status || "Published",
            countBadge: created.countBadge || item.countBadge || "0 Pieces",
          };
          const next = [...items, newItem];
          syncStorage(next);
          if (onNotify)
            onNotify(
              "Showcase Added",
              `"${item.name}" added to showcase as ${item.status || "Published"}.`
            );
        })
        .catch((err) => {
          const newItem = {
            ...item,
            ...payload,
            id: Date.now(),
            countBadge: item.countBadge || "0 Pieces",
          };
          const next = [...items, newItem];
          syncStorage(next);
          if (onNotify)
            onNotify("Showcase Added", err?.message || `"${item.name}" added.`);
        });
    } else {
      adminProductService
        .updateCategory(item.id, payload)
        .then((updated) => {
          const updatedItem = {
            ...item,
            ...updated,
            active: isActive,
            countBadge: updated.countBadge || item.countBadge,
          };
          const next = items.map((i) => (i.id === item.id ? updatedItem : i));
          syncStorage(next);
          if (onNotify)
            onNotify("Showcase Updated", `"${item.name}" details updated.`);
        })
        .catch((err) => {
          const next = items.map((i) =>
            i.id === item.id ? { ...i, ...payload } : i
          );
          syncStorage(next);
          if (onNotify)
            onNotify("Showcase Updated", err?.message || `"${item.name}" updated.`);
        });
    }
    setEditModalItem(null);
  };

  // 6. Upload Image via POST /admin/uploads/image
  const handleUploadImage = async (id, file) => {
    if (!file) return;
    setUploadingId(id);
    try {
      const url = await uploadImage(file, "categories");
      if (url) {
        const next = items.map((i) => (i.id === id ? { ...i, imageUrl: url } : i));
        syncStorage(next);

        // Update image on backend
        const target = next.find((i) => i.id === id);
        if (target) {
          adminProductService
            .updateCategory(id, { name: target.name, imageUrl: url })
            .catch(() => {});
        }
        if (onNotify) onNotify("Image Uploaded", "Showcase card image updated.");
      }
    } catch {
      if (onNotify) onNotify("Upload Failed", "Could not upload image.", "error");
    } finally {
      setUploadingId(null);
    }
  };

  // Counts by status
  const counts = useMemo(() => {
    let published = 0;
    let archived = 0;
    items.forEach((i) => {
      const s = i.status || (i.active === false ? "Archived" : "Published");
      if (s === "Archived") archived++;
      else published++;
    });
    return {
      All: items.length,
      Published: published,
      Archived: archived,
    };
  }, [items]);

  // Filtered items by tab
  const displayedItems = useMemo(() => {
    if (filterTab === "Published") {
      return items.filter(
        (i) => (i.status || "Published") === "Published" && i.active !== false
      );
    }
    if (filterTab === "Archived") {
      return items.filter((i) => i.status === "Archived");
    }
    return items;
  }, [items, filterTab]);

  return (
    <div className="p-4 sm:p-5">
      {/* Top Showcase Banner Info & Controls */}
      <div className="bg-[#f8fafc] border border-[#e2e8f0] rounded-xl p-4 mb-4 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0056c3] bg-[#eff6ff] px-2 py-0.5 rounded border border-[#bfdbfe]">
              {headerConfig.campaign}
            </span>
            <span className="text-xs font-bold text-[#15803d] bg-[#f0fdf4] px-2 py-0.5 rounded border border-[#bbf7d0]">
              {counts.Published} Live on Storefront
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-black text-[#191b23] mt-1.5 mb-0.5">
            {headerConfig.title}
          </h2>
          <p className="text-xs text-[#64748b] max-w-2xl m-0">
            {headerConfig.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            className="h-[34px] px-3 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] text-xs font-bold hover:bg-[#f1f5f9] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
            onClick={fetchBackendCategories}
            title="Reload from backend /admin/categories"
          >
            <FiRefreshCw
              size={13}
              className={loadingBackend ? "animate-spin" : ""}
            />{" "}
            Refresh
          </button>
          <button
            type="button"
            className="h-[34px] px-3 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] text-xs font-bold hover:bg-[#f1f5f9] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
            onClick={() => {
              setHeaderForm(headerConfig);
              setIsEditingHeader(true);
            }}
          >
            <FiEdit2 size={13} /> Edit Header
          </button>
          <button
            type="button"
            className="h-[34px] px-3 rounded-lg border border-[#c2c6d5] bg-white text-[#475569] text-xs font-bold hover:bg-[#fee2e2] hover:text-[#b91c1c] hover:border-[#fca5a5] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
            onClick={handleResetDefaults}
            title="Reset to default categories"
          >
            Reset
          </button>
          <button
            type="button"
            className="h-[34px] px-4 rounded-lg border-0 bg-[#fd661d] text-white text-xs font-extrabold shadow-[0_4px_12px_rgba(253,102,29,0.25)] hover:bg-[#e25510] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
            onClick={handleOpenAdd}
          >
            <FiPlus size={15} /> Add to Showcase
          </button>
        </div>
      </div>

      {/* Status Filter Tabs (All, Published, Archived) */}
      <div className="flex items-center gap-1.5 mb-4 p-1 bg-[#f1f3f9] rounded-lg w-fit flex-wrap">
        {["All", "Published", "Archived"].map((tab) => {
          const isActive = filterTab === tab;
          const count = counts[tab] || 0;
          return (
            <button
              key={tab}
              type="button"
              className={`px-3 py-1.5 rounded-md text-xs font-extrabold cursor-pointer transition-all inline-flex items-center gap-1.5 ${
                isActive
                  ? tab === "Archived"
                    ? "bg-white text-[#475569] shadow-sm"
                    : "bg-white text-[#0056c3] shadow-sm"
                  : "text-[#667085] hover:text-[#191b23]"
              }`}
              onClick={() => setFilterTab(tab)}
            >
              <span>{tab}</span>
              <span
                className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
                  isActive
                    ? tab === "Published"
                      ? "bg-[#ddf7e4] text-[#15803d]"
                      : "bg-[#e2e8f0] text-[#334155]"
                    : "bg-[#e2e8f0] text-[#64748b]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid of Showcase Cards */}
      {displayedItems.length === 0 ? (
        <div className="p-12 text-center bg-white border border-[#ededf8] rounded-xl text-xs text-[#64748b]">
          No {filterTab !== "All" ? filterTab.toLowerCase() : ""} categories in
          the showcase.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedItems.map((cat, idx) => {
            const currentStatus =
              cat.status === "Archived" ? "Archived" : "Published";
            const isPublished = currentStatus === "Published";
            const isArchived = currentStatus === "Archived";
            const badgeText =
              cat.countBadge ||
              `${productCounts[cat.name] ?? cat.productCount ?? 0} Pieces`;

            return (
              <div
                key={cat.id || idx}
                className={`bg-white border rounded-xl overflow-hidden transition-all duration-200 flex flex-col ${
                  isPublished
                    ? "border-[#cbd5e1] shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
                    : "border-[#e2e8f0] opacity-75 bg-[#f8fafc]"
                }`}
              >
                {/* Image Header with Badge and Order controls (NO HOVER ZOOM) */}
                <div className="relative h-40 bg-[#0f172a] overflow-hidden flex items-center justify-center">
                  {cat.imageUrl ? (
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1e293b] to-[#0f172a] text-white p-3 text-center">
                      <FiImage size={24} className="text-[#94a3b8] mb-1" />
                      <span className="text-[11.5px] font-bold text-[#e2e8f0]">No Cover Image</span>
                      <span className="text-[10px] text-[#94a3b8]">Click "Upload" or "Edit" below</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                  {/* Top Status & Sequence Pill */}
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    <span className="text-[10px] font-extrabold bg-black/60 backdrop-blur-md text-white px-2 py-0.5 rounded-full border border-white/20">
                      Option #{cat.sortOrder || idx + 1}
                    </span>
                    {isPublished ? (
                      <span className="text-[10px] font-extrabold bg-[#15803d] text-white px-2 py-0.5 rounded-full inline-flex items-center gap-1 shadow-sm">
                        <FiCheckCircle size={10} /> Published
                      </span>
                    ) : (
                      <span className="text-[10px] font-extrabold bg-[#475569] text-white px-2 py-0.5 rounded-full inline-flex items-center gap-1 shadow-sm">
                        <FiArchive size={10} /> Archived
                      </span>
                    )}
                  </div>

                  {/* Order Arrows */}
                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-black/60 backdrop-blur-md p-1 rounded-lg border border-white/20">
                    <button
                      type="button"
                      disabled={idx === 0}
                      className="w-6 h-6 rounded flex items-center justify-center text-white hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      onClick={() => handleMove(cat.id, -1)}
                      title="Move Left / Up"
                    >
                      <FiArrowUp size={12} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === displayedItems.length - 1}
                      className="w-6 h-6 rounded flex items-center justify-center text-white hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      onClick={() => handleMove(cat.id, 1)}
                      title="Move Right / Down"
                    >
                      <FiArrowDown size={12} />
                    </button>
                  </div>

                  {/* Bottom title & read-only countBadge on image */}
                  <div className="absolute bottom-2.5 left-3 right-3 text-white">
                    <h3 className="text-sm font-extrabold m-0 leading-tight drop-shadow-sm">
                      {cat.name}
                    </h3>
                    <span className="text-[10.5px] text-white/90 font-bold block mt-0.5">
                      {badgeText}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-[#475569] line-clamp-2 m-0 mb-2 leading-relaxed">
                      {cat.description || "Artisanal horological category."}
                    </p>
                    <div className="text-[11px] font-mono text-[#0056c3] bg-[#eff6ff] px-2 py-1 rounded truncate border border-[#bfdbfe]">
                      {cat.linkUrl ||
                        `/products?category=${encodeURIComponent(cat.name)}`}
                    </div>
                  </div>

                  {/* Card Actions Footer: Publish, Archive, Edit, Upload, Delete */}
                  <div className="mt-3.5 pt-3 border-t border-[#f1f5f9] flex items-center justify-between gap-2 flex-wrap">
                    {/* Status Toggle Actions */}
                    <div className="flex items-center gap-1.5">
                      {!isPublished && (
                        <button
                          type="button"
                          className="h-[28px] px-2.5 rounded-lg bg-[#ddf7e4] text-[#15803d] hover:bg-[#bbf7d0] border border-[#86efac] text-[11px] font-extrabold cursor-pointer inline-flex items-center gap-1 transition-colors"
                          onClick={() => handleSetStatus(cat.id, "Published")}
                          title="Publish this category to storefront homepage"
                        >
                          <FiCheck size={11} /> Publish
                        </button>
                      )}

                      {!isArchived ? (
                        <button
                          type="button"
                          className="h-[28px] px-2 rounded-lg bg-[#f1f5f9] text-[#64748b] hover:bg-[#e2e8f0] border border-[#cbd5e1] text-[10.5px] font-bold cursor-pointer inline-flex items-center gap-1 transition-colors"
                          onClick={() => handleSetStatus(cat.id, "Archived")}
                          title="Archive this showcase category"
                        >
                          <FiArchive size={11} /> Archive
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="h-[28px] px-2.5 rounded-lg bg-[#eff6ff] text-[#0056c3] hover:bg-[#dbeafe] border border-[#bfdbfe] text-[11px] font-extrabold cursor-pointer inline-flex items-center gap-1 transition-colors"
                          onClick={() => handleSetStatus(cat.id, "Published")}
                          title="Restore and publish to homepage"
                        >
                          <FiCheck size={11} /> Restore
                        </button>
                      )}
                    </div>

                    {/* Secondary Actions: Upload, Edit, Delete */}
                    <div className="flex items-center gap-1 ml-auto">
                      <label
                        className="p-1.5 rounded-lg border border-[#cbd5e1] hover:bg-[#f1f5f9] text-[#475569] hover:text-[#0056c3] cursor-pointer inline-flex items-center"
                        title="Upload cover image"
                      >
                        <FiUploadCloud
                          size={13}
                          className={uploadingId === cat.id ? "animate-pulse" : ""}
                        />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleUploadImage(cat.id, file);
                          }}
                        />
                      </label>

                      <button
                        type="button"
                        className="p-1.5 rounded-lg border border-[#cbd5e1] hover:bg-[#f1f5f9] text-[#475569] hover:text-[#0056c3] cursor-pointer transition-colors"
                        onClick={() => setEditModalItem(cat)}
                        title="Edit Showcase Category"
                      >
                        <FiEdit2 size={13} />
                      </button>

                      <button
                        type="button"
                        className="p-1.5 rounded-lg border border-[#cbd5e1] hover:bg-[#fef2f2] text-[#475569] hover:text-[#b91c1c] cursor-pointer transition-colors"
                        onClick={() => handleDelete(cat.id)}
                        title="Delete Permanently"
                      >
                        <FiTrash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Header Edit Modal */}
      {isEditingHeader && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-5 border border-[#c2c6d5] shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#ededf8]">
              <h3 className="text-base font-extrabold text-[#191b23] m-0">
                Edit "Shop by Category" Storefront Header
              </h3>
              <button
                type="button"
                className="p-1 rounded-lg hover:bg-[#f1f5f9] text-[#64748b]"
                onClick={() => setIsEditingHeader(false)}
              >
                <FiX size={18} />
              </button>
            </div>
            <div className="space-y-3 mt-4">
              <div>
                <label className="text-xs font-bold text-[#191b23] block mb-1">
                  Campaign Tagline (Uppercase)
                </label>
                <input
                  className="w-full h-9 px-3 border border-[#c2c6d5] rounded-lg text-xs"
                  value={headerForm.campaign}
                  onChange={(e) =>
                    setHeaderForm({ ...headerForm, campaign: e.target.value })
                  }
                  placeholder="e.g. CURATED HOROLOGICAL DISCIPLINES"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#191b23] block mb-1">
                  Main Section Title
                </label>
                <input
                  className="w-full h-9 px-3 border border-[#c2c6d5] rounded-lg text-xs"
                  value={headerForm.title}
                  onChange={(e) =>
                    setHeaderForm({ ...headerForm, title: e.target.value })
                  }
                  placeholder="e.g. Shop by Category"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#191b23] block mb-1">
                  Subtitle Description
                </label>
                <textarea
                  rows={3}
                  className="w-full p-2.5 border border-[#c2c6d5] rounded-lg text-xs"
                  value={headerForm.subtitle}
                  onChange={(e) =>
                    setHeaderForm({ ...headerForm, subtitle: e.target.value })
                  }
                  placeholder="e.g. Explore artisanal luxury timepieces..."
                />
              </div>
            </div>
            <div className="mt-5 pt-3 border-t border-[#ededf8] flex justify-end gap-2">
              <button
                type="button"
                className="px-4 h-9 rounded-lg border border-[#c2c6d5] text-xs font-bold text-[#475569] hover:bg-[#f1f5f9]"
                onClick={() => setIsEditingHeader(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="px-4 h-9 rounded-lg border-0 bg-[#0056c3] text-white text-xs font-bold hover:bg-[#004094]"
                onClick={() => {
                  syncHeader(headerForm);
                  setIsEditingHeader(false);
                  if (onNotify)
                    onNotify("Header Updated", "Homepage category header updated.");
                }}
              >
                Save Header
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Item Add / Edit Modal */}
      {editModalItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-5 border border-[#c2c6d5] shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#ededf8]">
              <h3 className="text-base font-extrabold text-[#191b23] m-0">
                {editModalItem.isNew
                  ? "Add Category to Showcase"
                  : "Edit Showcase Category"}
              </h3>
              <button
                type="button"
                className="p-1 rounded-lg hover:bg-[#f1f5f9] text-[#64748b]"
                onClick={() => setEditModalItem(null)}
              >
                <FiX size={18} />
              </button>
            </div>
            <div className="space-y-3 mt-4">
              <div>
                <label className="text-xs font-bold text-[#191b23] block mb-1">
                  Category Name *
                </label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <input
                      className="w-full h-9 px-3 border border-[#c2c6d5] rounded-lg text-xs"
                      value={editModalItem.name}
                      onChange={(e) => {
                        const name = e.target.value;
                        setEditModalItem({
                          ...editModalItem,
                          name,
                          linkUrl: `/products?category=${encodeURIComponent(name)}`,
                        });
                      }}
                      placeholder="e.g. Chronographs, Luxury Watches"
                      required
                    />
                  </div>
                  {availableCategories.length > 0 && (
                    <div className="w-40">
                      <MasterDropdown
                        options={availableCategories.map((c) => c.name)}
                        value={editModalItem.name}
                        onChange={(val) => {
                          setEditModalItem({
                            ...editModalItem,
                            name: val,
                            countBadge: `${productCounts[val] || 0} Pieces`,
                            linkUrl: `/products?category=${encodeURIComponent(val)}`,
                          });
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#191b23] block mb-1">
                  Showcase Cover Image URL (or upload below)
                </label>
                <input
                  className="w-full h-9 px-3 border border-[#c2c6d5] rounded-lg text-xs font-mono"
                  value={editModalItem.imageUrl}
                  onChange={(e) =>
                    setEditModalItem({
                      ...editModalItem,
                      imageUrl: e.target.value,
                    })
                  }
                  placeholder="https://res.cloudinary.com/..."
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#191b23] block mb-1">
                  Tagline / Description (Max 255 chars)
                </label>
                <textarea
                  rows={2}
                  maxLength={255}
                  className="w-full p-2.5 border border-[#c2c6d5] rounded-lg text-xs"
                  value={editModalItem.description}
                  onChange={(e) =>
                    setEditModalItem({
                      ...editModalItem,
                      description: e.target.value,
                    })
                  }
                  placeholder="e.g. High-grade chronographs, diver calibres..."
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-[#191b23] block mb-1">
                    Storefront Target Link
                  </label>
                  <input
                    className="w-full h-9 px-3 border border-[#c2c6d5] rounded-lg text-xs font-mono"
                    value={editModalItem.linkUrl}
                    onChange={(e) =>
                      setEditModalItem({
                        ...editModalItem,
                        linkUrl: e.target.value,
                      })
                    }
                    placeholder="/products?category=..."
                  />
                  <span className="text-[10px] text-[#64748b]">
                    Leave blank for automatic link
                  </span>
                </div>
                <div>
                  <label className="text-xs font-bold text-[#191b23] block mb-1">
                    Count Badge (Read-Only)
                  </label>
                  <div className="w-full h-9 px-3 bg-[#f1f5f9] border border-[#cbd5e1] rounded-lg text-xs font-bold text-[#334155] flex items-center">
                    {editModalItem.countBadge ||
                      `${productCounts[editModalItem.name] ?? editModalItem.productCount ?? 0} Pieces`}
                  </div>
                  <span className="text-[10px] text-[#64748b]">
                    Auto-counted from catalog
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-[#191b23] block mb-1">
                    Showcase Publication Status
                  </label>
                  <MasterDropdown
                    options={["Published", "Archived"]}
                    value={editModalItem.status === "Draft" ? "Published" : (editModalItem.status || "Published")}
                    onChange={(val) =>
                      setEditModalItem({
                        ...editModalItem,
                        status: val,
                        active: val === "Published",
                      })
                    }
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#191b23] block mb-1">
                    Option / Display Order (sortOrder)
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="w-full h-9 px-3 border border-[#c2c6d5] rounded-lg text-xs font-bold"
                    value={editModalItem.sortOrder || 1}
                    onChange={(e) =>
                      setEditModalItem({
                        ...editModalItem,
                        sortOrder: Number(e.target.value) || 1,
                      })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-[#ededf8] flex justify-end gap-2">
              <button
                type="button"
                className="px-4 h-9 rounded-lg border border-[#c2c6d5] text-xs font-bold text-[#475569] hover:bg-[#f1f5f9]"
                onClick={() => setEditModalItem(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="px-5 h-9 rounded-lg border-0 bg-[#fd661d] text-white text-xs font-bold hover:bg-[#e25510]"
                onClick={() => handleSaveModalItem(editModalItem)}
              >
                {editModalItem.isNew ? "Add to Showcase" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Caution Modal */}
      <AnimatePresence>
        {deleteCautionItem && (
          <motion.div
            className="fixed inset-0 bg-[#11131b]/[0.48] backdrop-blur-[3px] flex items-center justify-center z-[999999] p-4 max-[640px]:p-3 font-['Manrope',system-ui,sans-serif]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !isDeletingShowcase && setDeleteCautionItem(null)}
          >
            <motion.div
              className="bg-white rounded-xl border border-[#fee2e2] shadow-[0_20px_50px_rgba(185,28,28,0.18)] w-[min(480px,100%)] p-6 max-[640px]:p-4"
              initial={{ y: 20, scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 20, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3 mb-3 text-[#b91c1c]">
                <div className="w-10 h-10 rounded-full bg-[#fef2f2] border border-[#fecaca] grid place-items-center shrink-0">
                  <FiAlertTriangle size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#b91c1c] bg-[#fee2e2] px-2 py-0.5 rounded border border-[#fca5a5]">
                      Showcase Caution Notice
                    </span>
                  </div>
                  <h3 className="m-0 text-base font-extrabold text-[#191b23]">
                    Remove &quot;{deleteCautionItem.name}&quot; from Showcase?
                  </h3>
                </div>
                <button
                  type="button"
                  className="w-8 h-8 rounded-lg border border-[#e2e8f0] bg-white text-[#64748b] hover:text-[#191b23] grid place-items-center cursor-pointer transition-colors"
                  onClick={() => setDeleteCautionItem(null)}
                  disabled={isDeletingShowcase}
                >
                  <FiX size={16} />
                </button>
              </div>

              <p className="text-xs text-[#475569] leading-relaxed mb-3">
                Permanently removing this category will unpublish it from the storefront &quot;Shop by Category&quot; carousel. This also removes child subcategories.
              </p>

              <div className="p-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-lg mb-3 flex items-center justify-between text-xs">
                <span className="text-[#64748b] font-medium">Status in Showcase:</span>
                <span className="font-bold text-[#191b23]">
                  {deleteCautionItem.status || (deleteCautionItem.active ? "Published" : "Archived")}
                </span>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#f1f5f9]">
                <button
                  type="button"
                  className="h-[36px] px-4 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#424753] hover:bg-[#f3f3fe] cursor-pointer transition-colors"
                  onClick={() => setDeleteCautionItem(null)}
                  disabled={isDeletingShowcase}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="h-[36px] px-4 rounded-lg border-0 bg-[#b91c1c] text-white text-xs font-bold hover:bg-[#991b1b] cursor-pointer inline-flex items-center gap-1.5 shadow-[0_2px_8px_rgba(185,28,28,0.25)] transition-colors disabled:opacity-50"
                  onClick={handleConfirmDeleteShowcase}
                  disabled={isDeletingShowcase}
                >
                  <FiTrash2 size={14} />
                  {isDeletingShowcase ? "Removing..." : "Remove Category"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reset Defaults Caution Modal */}
      <AnimatePresence>
        {isResetCautionOpen && (
          <motion.div
            className="fixed inset-0 bg-[#11131b]/[0.48] backdrop-blur-[3px] flex items-center justify-center z-[999999] p-4 max-[640px]:p-3 font-['Manrope',system-ui,sans-serif]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsResetCautionOpen(false)}
          >
            <motion.div
              className="bg-white rounded-xl border border-[#fed7aa] shadow-[0_20px_50px_rgba(194,65,12,0.18)] w-[min(480px,100%)] p-6 max-[640px]:p-4"
              initial={{ y: 20, scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 20, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3 mb-3 text-[#c2410c]">
                <div className="w-10 h-10 rounded-full bg-[#fff7ed] border border-[#ffedd5] grid place-items-center shrink-0">
                  <FiRotateCcw size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#c2410c] bg-[#ffedd5] px-2 py-0.5 rounded border border-[#fed7aa]">
                      Reset Warning
                    </span>
                  </div>
                  <h3 className="m-0 text-base font-extrabold text-[#191b23]">
                    Reset Showcase to Defaults?
                  </h3>
                </div>
                <button
                  type="button"
                  className="w-8 h-8 rounded-lg border border-[#e2e8f0] bg-white text-[#64748b] hover:text-[#191b23] grid place-items-center cursor-pointer transition-colors"
                  onClick={() => setIsResetCautionOpen(false)}
                >
                  <FiX size={16} />
                </button>
              </div>

              <p className="text-xs text-[#475569] leading-relaxed mb-4">
                This will restore the 6 original horological categories (Sports Watches, Womens Watches, Smart Watches, Mens Watches, Watch Straps, Accessories) and clear any custom sequencing.
              </p>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#f1f5f9]">
                <button
                  type="button"
                  className="h-[36px] px-4 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#424753] hover:bg-[#f3f3fe] cursor-pointer transition-colors"
                  onClick={() => setIsResetCautionOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="h-[36px] px-4 rounded-lg border-0 bg-[#c2410c] text-white text-xs font-bold hover:bg-[#9a3412] cursor-pointer inline-flex items-center gap-1.5 shadow-[0_2px_8px_rgba(194,65,12,0.25)] transition-colors"
                  onClick={handleConfirmResetDefaults}
                >
                  <FiRotateCcw size={14} />
                  Reset Showcase
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
