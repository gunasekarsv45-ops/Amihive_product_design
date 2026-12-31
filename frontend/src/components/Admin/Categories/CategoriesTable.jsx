import React, { useState, useEffect, useMemo } from "react";
import {
  FiLayers,
  FiFolder,
  FiPlus,
  FiTrash2,
  FiChevronDown,
  FiChevronRight,
  FiSearch,
  FiTag,
  FiExternalLink,
  FiPackage,
  FiFilter,
  FiEye,
  FiRefreshCw,
  FiDownload,
  FiUpload,
} from "react-icons/fi";
import AnimatedCheckbox from "../Universal/AnimatedCheckbox";
import MasterDropdown from "../Universal/MasterDropdown";
import MobileTableCards, { MobileTableCard } from "../Universal/MobileTableCards";
import AdminPagination from "../Universal/AdminPagination";
import CategoriesBulkActions from "./CategoriesBulkActions";
import ShopByCategoryManager from "./ShopByCategoryManager";

export default function CategoriesTable({
  categories = [],
  subcategories = [],
  categoryTaxonomy = {},
  catalogPathTaxonomy = {},
  productCounts = {},
  loading = false,
  drawer = null,
  onViewCategory,
  onAddCategory,
  onDeleteCategory,
  onDeleteSubCategory,
  onBulkDelete,
  onUpdateCategory,
  onRefresh,
  onNotify,
}) {
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [sectionFilter, setSectionFilter] = useState("All Sections");
  const [selected, setSelected] = useState([]);
  const [expandedRows, setExpandedRows] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  // Showcase state for "Shop by Category"
  const [showcaseCount, setShowcaseCount] = useState(() => {
    try {
      const stored = localStorage.getItem("amihive_shop_by_category_options");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed.length;
      }
    } catch {}
    return 0;
  });

  const [showcaseNames, setShowcaseNames] = useState(() => {
    try {
      const stored = localStorage.getItem("amihive_shop_by_category_options");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return new Set(parsed.map((p) => (p.name || "").toLowerCase().trim()));
        }
      }
    } catch {}
    return new Set();
  });

  useEffect(() => {
    const handleUpdate = () => {
      try {
        const stored = localStorage.getItem("amihive_shop_by_category_options");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setShowcaseCount(parsed.length);
            setShowcaseNames(
              new Set(parsed.map((p) => (p.name || "").toLowerCase().trim()))
            );
          }
        }
      } catch {}
    };
    window.addEventListener("amihive_shop_by_category_updated", handleUpdate);
    return () =>
      window.removeEventListener("amihive_shop_by_category_updated", handleUpdate);
  }, []);

  // Build unified categories list with subcategories and product counts
  const categoryRows = useMemo(() => {
    const parentMap = new Map();
    let meta = {};
    try {
      meta = JSON.parse(
        localStorage.getItem("amihive_categories_status_meta") || "{}"
      );
    } catch {}

    // 1. Seed from categories prop
    categories.forEach((c) => {
      const name = c.name;
      if (!name) return;
      const m = meta[c.id] || meta[name] || {};
      parentMap.set(name, {
        id: c.id || name,
        name,
        catalogSection: c.catalogSection || c.description || "General",
        description: c.description || "",
        imageUrl: c.imageUrl || "",
        status: m.status || c.status || "Active",
        subcategories: [],
        productCount: productCounts[name] || 0,
        isLevel1: true,
      });
    });

    // 2. Supplement from categoryTaxonomy
    Object.entries(categoryTaxonomy || {}).forEach(([parent, subs]) => {
      if (!parentMap.has(parent)) {
        const m = meta[parent] || {};
        parentMap.set(parent, {
          id: parent,
          name: parent,
          catalogSection: "General",
          description: `Catalog group for ${parent}`,
          status: m.status || "Active",
          subcategories: [],
          productCount: productCounts[parent] || 0,
          isLevel1: true,
        });
      }
      const existing = parentMap.get(parent);
      const subList = Array.isArray(subs) ? subs : [];
      subList.forEach((sub) => {
        if (!existing.subcategories.includes(sub)) {
          existing.subcategories.push(sub);
        }
      });
    });

    // 3. Supplement from subcategories prop
    subcategories.forEach((s) => {
      const pName = s.category?.name || s.parentCat;
      if (pName && parentMap.has(pName)) {
        const p = parentMap.get(pName);
        if (!p.subcategories.includes(s.name)) {
          p.subcategories.push(s.name);
        }
      }
    });

    return Array.from(parentMap.values());
  }, [categories, subcategories, categoryTaxonomy, productCounts]);

  // Build flat subcategories list
  const subcategoryRows = useMemo(() => {
    const subs = [];
    categoryRows.forEach((parent) => {
      parent.subcategories.forEach((subName) => {
        const fullKey = `${parent.name} > ${subName}`;
        subs.push({
          id: `${parent.name}-${subName}`,
          name: subName,
          parentCat: parent.name,
          catalogSection: parent.catalogSection,
          productCount: productCounts[fullKey] || productCounts[subName] || 0,
          isLevel2: true,
        });
      });
    });
    return subs;
  }, [categoryRows, productCounts]);

  const tabsList = useMemo(() => {
    let publishedCount = 0;
    let archivedCount = 0;
    categoryRows.forEach((c) => {
      const s = (c.status || "Active").toLowerCase();
      if (s === "archived") archivedCount++;
      else publishedCount++;
    });

    return [
      { id: "All", label: "All Categories", count: categoryRows.length },
      { id: "Published", label: "Published", count: publishedCount },
      { id: "Archived", label: "Archived", count: archivedCount },
      { id: "Showcase", label: "Shop by Category", count: showcaseCount },
      { id: "Subcategories", label: "Subcategories", count: subcategoryRows.length },
    ];
  }, [categoryRows, showcaseCount, subcategoryRows]);

  const sectionOptions = useMemo(() => {
    const set = new Set();
    categoryRows.forEach((c) => {
      if (c.catalogSection) set.add(c.catalogSection);
    });
    return Array.from(set).sort();
  }, [categoryRows]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("All Status");
    setSectionFilter("All Sections");
  };

  // Filter based on active tab and search
  const filteredData = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    if (activeTab === "Subcategories") {
      return subcategoryRows.filter((sub) => {
        if (sectionFilter !== "All Sections" && sub.catalogSection !== sectionFilter) {
          return false;
        }
        return (
          !q ||
          sub.name.toLowerCase().includes(q) ||
          sub.parentCat.toLowerCase().includes(q)
        );
      });
    }

    let list = categoryRows;
    if (activeTab === "Published") {
      list = list.filter((c) => {
        const s = (c.status || "Active").toLowerCase();
        return s === "active" || s === "published";
      });
    } else if (activeTab === "Archived") {
      list = list.filter((c) => (c.status || "").toLowerCase() === "archived");
    }

    if (statusFilter !== "All Status") {
      list = list.filter((c) => {
        const s = (c.status || "Active").toLowerCase();
        return s === statusFilter.toLowerCase();
      });
    }

    if (sectionFilter !== "All Sections") {
      list = list.filter((c) => c.catalogSection === sectionFilter);
    }

    return list.filter((cat) => {
      return (
        !q ||
        cat.name.toLowerCase().includes(q) ||
        (cat.catalogSection && cat.catalogSection.toLowerCase().includes(q)) ||
        cat.subcategories.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [categoryRows, subcategoryRows, activeTab, searchQuery, statusFilter, sectionFilter]);

  useEffect(() => {
    setSelected([]);
    setCurrentPage(1);
  }, [activeTab, searchQuery, statusFilter, sectionFilter]);

  const totalItems = filteredData.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const activePage = Math.min(currentPage, totalPages);
  const startIndex = (activePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const displayedItems = filteredData.slice(startIndex, endIndex);

  const toggleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = (checked) => {
    setSelected(checked ? displayedItems.map((x) => x.id) : []);
  };

  const toggleRowExpand = (id) => {
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleBulkExportCsv = () => {
    const isSubcategory = activeTab === "Subcategories";
    const targetItems =
      selected.length > 0
        ? filteredData.filter((x) => selected.includes(x.id))
        : displayedItems;

    if (targetItems.length === 0) {
      if (onNotify) {
        onNotify("No items to export", "No matching categories or subcategories found.");
      }
      return;
    }

    if (isSubcategory) {
      const headers = [
        "Subcategory Name",
        "Level",
        "Parent Category",
        "Catalog Section",
        "Product Count",
        "Status",
      ];
      const rows = targetItems.map((sub) => [
        sub.name,
        "Level 2 (Subcategory)",
        sub.parentCat || "",
        sub.catalogSection || "General",
        sub.productCount || 0,
        "Active",
      ]);
      const csvContent = [headers, ...rows]
        .map((row) =>
          row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(",")
        )
        .join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `subcategories-${selected.length > 0 ? "selected" : "all"}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      const headers = [
        "Category Name",
        "Level",
        "Catalog Section",
        "Description",
        "Subcategories Count",
        "Subcategories",
        "Product Count",
        "Status",
      ];
      const rows = targetItems.map((cat) => [
        cat.name,
        "Level 1 (Parent)",
        cat.catalogSection || "General",
        cat.description || "",
        Array.isArray(cat.subcategories) ? cat.subcategories.length : 0,
        Array.isArray(cat.subcategories) ? cat.subcategories.join("; ") : "",
        cat.productCount || 0,
        "Active",
      ]);
      const csvContent = [headers, ...rows]
        .map((row) =>
          row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(",")
        )
        .join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `categories-${selected.length > 0 ? "selected" : "all"}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }

    if (onNotify) {
      onNotify(
        "Export Complete",
        `${targetItems.length} ${isSubcategory ? "subcategories" : "categories"} exported to CSV.`
      );
    }
  };

  const handleBulkExportJson = () => {
    const isSubcategory = activeTab === "Subcategories";
    const targetItems =
      selected.length > 0
        ? filteredData.filter((x) => selected.includes(x.id))
        : displayedItems;

    if (targetItems.length === 0) {
      if (onNotify) {
        onNotify("No items to export", "No matching categories or subcategories found.");
      }
      return;
    }

    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(targetItems, null, 2));
    const a = document.createElement("a");
    a.href = dataStr;
    a.download = `${isSubcategory ? "subcategories" : "categories"}-${selected.length > 0 ? "selected" : "all"}.json`;
    a.click();

    if (onNotify) {
      onNotify(
        "Export Complete",
        `${targetItems.length} ${isSubcategory ? "subcategories" : "categories"} exported to JSON.`
      );
    }
  };

  const handleTriggerBulkDelete = () => {
    const isSubcategory = activeTab === "Subcategories";
    const targetItems = filteredData.filter((x) => selected.includes(x.id));
    if (targetItems.length === 0) {
      if (onNotify) {
        onNotify(
          "No selection",
          `Please select one or more ${isSubcategory ? "subcategories" : "categories"} to delete.`
        );
      }
      return;
    }

    if (onBulkDelete) {
      onBulkDelete(targetItems, isSubcategory, () => {
        setSelected([]);
      });
    }
  };

  const handlePublishCategory = (item) => {
    if (onUpdateCategory) {
      onUpdateCategory(item.id || item.name, { status: "Active" });
    }
    try {
      const meta = JSON.parse(
        localStorage.getItem("amihive_categories_status_meta") || "{}"
      );
      meta[item.name] = { status: "Active" };
      localStorage.setItem(
        "amihive_categories_status_meta",
        JSON.stringify(meta)
      );
    } catch {}
    if (onNotify) onNotify("Category Published", `"${item.name}" is now Active.`);
  };

  const handleQuickAddToShowcase = (item) => {
    try {
      const stored = localStorage.getItem("amihive_shop_by_category_options");
      let current = [];
      if (stored) current = JSON.parse(stored);
      if (!Array.isArray(current)) {
        current = [];
      }
      if (
        current.some(
          (c) => (c.name || "").toLowerCase() === item.name.toLowerCase()
        )
      ) {
        if (onNotify)
          onNotify(
            "Already in Showcase",
            `"${item.name}" is already in Shop by Category.`
          );
        return;
      }
      const newItem = {
        id: item.id || `cat-${Date.now()}`,
        name: item.name,
        description: item.description || `Artisanal ${item.name} collection`,
        count: `${item.productCount || 0} Pieces`,
        imageUrl: item.imageUrl || "",
        linkUrl: `/products?category=${encodeURIComponent(item.name)}`,
        active: true,
        status: "Published",
      };
      const updated = [...current, newItem];
      localStorage.setItem(
        "amihive_shop_by_category_options",
        JSON.stringify(updated)
      );
      window.dispatchEvent(new Event("amihive_shop_by_category_updated"));
      if (onNotify)
        onNotify(
          "Added to Showcase",
          `"${item.name}" added to Shop by Category.`
        );
    } catch (e) {
      console.error(e);
    }
  };

  const handleBulkPublish = () => {
    if (selected.length === 0) return;
    const targetItems = filteredData.filter((x) => selected.includes(x.id));
    targetItems.forEach((item) => handlePublishCategory(item));
    setSelected([]);
    if (onNotify) {
      onNotify("Categories Published", `${targetItems.length} categories published.`);
    }
  };

  const handleBulkArchive = () => {
    if (selected.length === 0) return;
    const targetItems = filteredData.filter((x) => selected.includes(x.id));
    targetItems.forEach((item) => {
      if (onUpdateCategory) {
        onUpdateCategory(item.id || item.name, { status: "Archived" });
      }
      try {
        const meta = JSON.parse(
          localStorage.getItem("amihive_categories_status_meta") || "{}"
        );
        meta[item.name] = { status: "Archived" };
        localStorage.setItem(
          "amihive_categories_status_meta",
          JSON.stringify(meta)
        );
      } catch {}
    });
    setSelected([]);
    if (onNotify) {
      onNotify("Categories Archived", `${targetItems.length} categories archived.`);
    }
  };

  return (
    <div className="bg-white border border-[#c2c6d5]/70 rounded-xl shadow-[0_4px_16px_rgba(25,27,35,0.06)] overflow-visible relative">
      {/* Top Status Tabs */}
      <div className="flex gap-0.5 px-3.5 border-b border-[#ededf8] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-md:px-1.5 bg-white">
        {tabsList.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              type="button"
              key={tab.id}
              className={`h-[46px] border-0 bg-transparent px-3.5 text-xs font-extrabold whitespace-nowrap relative cursor-pointer transition-colors duration-150 max-md:px-2.5 max-md:text-[11.5px] ${
                isActive
                  ? "text-[#0056c3] after:content-[''] after:absolute after:left-2 after:right-2 after:bottom-0 after:h-[2px] after:bg-[#0056c3]"
                  : "text-[#424753] hover:text-[#0056c3]"
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              <b
                className={`ml-1.5 rounded-full py-0.5 px-2 text-[10px] font-extrabold ${
                  isActive
                    ? "bg-[#e7efff] text-[#0056c3]"
                    : "bg-[#ededf8] text-[#424753]"
                }`}
              >
                {tab.count ?? 0}
              </b>
            </button>
          );
        })}
      </div>

      {/* Filter / Search Bar (Only shown when not in Showcase tab) */}
      {activeTab !== "Showcase" && (
        <div className="p-3.5 flex items-center gap-2 flex-wrap border-b border-[#ededf8] relative z-30 [&:has([data-dropdown-open='true'])]:!z-[999999] max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:p-2.5 max-md:w-full bg-white">
          <label className="flex-1 min-w-[240px] h-[38px] border border-[#c2c6d5] rounded-lg flex items-center gap-2 px-3 bg-white text-[#424753] max-md:col-span-2 max-md:w-full max-md:min-w-0">
            <FiSearch className="text-[#64748b] shrink-0" size={14} />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by category name, slug..."
              className="flex-1 min-w-0 border-0 outline-none bg-transparent text-xs font-semibold text-[#191b23] placeholder:text-[#64748b]"
            />
          </label>

          {/* Section / Category Dropdown */}
          <div className="max-md:w-full max-md:min-w-0 min-w-[150px]">
            <MasterDropdown
              options={["All Sections", ...sectionOptions]}
              value={sectionFilter}
              onChange={setSectionFilter}
            />
          </div>

          {/* Status Dropdown */}
          <div className="max-md:w-full max-md:min-w-0 min-w-[140px]">
            <MasterDropdown
              options={["All Status", "Active", "Archived"]}
              value={statusFilter}
              onChange={setStatusFilter}
            />
          </div>

          <div className="ml-auto max-md:hidden" />

          {/* Filters Reset */}
          <button
            type="button"
            className="h-[34px] border border-[#c2c6d5] rounded-lg bg-white px-3 flex items-center gap-1.5 text-xs font-extrabold text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors cursor-pointer max-md:w-full max-md:h-[38px] max-md:justify-center max-md:text-[11.5px]"
            onClick={handleResetFilters}
          >
            <FiFilter /> Filters
          </button>

          {/* Refresh */}
          {onRefresh && (
            <button
              type="button"
              className="h-[34px] border border-[#c2c6d5] bg-white rounded-lg px-3 flex items-center justify-center gap-1.5 text-xs font-bold text-[#191b23] cursor-pointer hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors max-md:hidden"
              onClick={onRefresh}
              title="Refresh Categories"
            >
              <FiRefreshCw
                className={loading ? "animate-spin text-[#0056c3]" : ""}
              />{" "}
              Refresh
            </button>
          )}

          {/* Bulk Import */}
          {onAddCategory && (
            <button
              type="button"
              className="h-[34px] border border-[#c2c6d5] bg-white rounded-lg px-3 flex items-center justify-center gap-1.5 text-xs font-bold text-[#191b23] cursor-pointer hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors max-md:hidden"
              onClick={onAddCategory}
              title="Bulk Import / Add Category"
            >
              <FiUpload /> Bulk Import
            </button>
          )}

          {/* Export */}
          <button
            type="button"
            className="h-[34px] border border-[#c2c6d5] bg-white rounded-lg px-3 flex items-center justify-center gap-1.5 text-xs font-bold text-[#191b23] cursor-pointer hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors max-md:hidden"
            onClick={handleBulkExportCsv}
            title="Export categories"
          >
            <FiDownload /> Export
          </button>
        </div>
      )}

      {activeTab === "Showcase" ? (
        <ShopByCategoryManager
          availableCategories={categoryRows}
          productCounts={productCounts}
          onNotify={onNotify}
        />
      ) : (
        <>

      {/* Bulk Actions Bar */}
      <CategoriesBulkActions
        filteredCount={displayedItems.length}
        selectedCount={selected.length}
        allSelected={
          displayedItems.length > 0 &&
          displayedItems.every((x) => selected.includes(x.id))
        }
        onToggleSelectAll={toggleSelectAll}
        onClearSelection={() => {
          if (selected.length > 0) {
            setSelected([]);
          } else if (onNotify) {
            onNotify("No selection", "No categories are currently selected.");
          }
        }}
        onBulkPublish={handleBulkPublish}
        onBulkArchive={handleBulkArchive}
        onBulkDelete={handleTriggerBulkDelete}
        onBulkExportCsv={handleBulkExportCsv}
        onBulkExportJson={handleBulkExportJson}
      />

      {/* Desktop Table View */}
      <div className="w-full overflow-x-auto relative z-1 max-md:hidden">
        <table className="w-full border-collapse min-w-[1040px]">
          <thead>
            <tr>
              <th className="w-10 h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[12.5px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                <AnimatedCheckbox
                  checked={
                    displayedItems.length > 0 &&
                    displayedItems.every((x) => selected.includes(x.id))
                  }
                  onChange={(e) => toggleSelectAll(e.target.checked)}
                />
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[12.5px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                {activeTab === "Subcategories" ? "Subcategory Name" : "Category Name"}
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[12.5px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Level
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[12.5px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Catalog Section
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[12.5px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                {activeTab === "Subcategories" ? "Parent Category" : "Subcategories"}
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[12.5px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Products
              </th>
              <th className="h-11 bg-[#f3f3fe] text-[#191b23] text-left text-[12.5px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Status
              </th>
              <th className="w-[170px] h-11 bg-[#f3f3fe] text-[#191b23] text-center text-[12.5px] font-extrabold border-b border-[#ededf8] uppercase tracking-[0.04em] px-3.5 whitespace-nowrap">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="h-[58px] border-b border-[#ededf8]">
                  <td className="px-3.5"><div className="w-4 h-4 skeleton-shimmer rounded" /></td>
                  <td className="px-3.5"><div className="h-4 skeleton-shimmer rounded w-36" /></td>
                  <td className="px-3.5"><div className="h-4 skeleton-shimmer rounded w-16" /></td>
                  <td className="px-3.5"><div className="h-4 skeleton-shimmer rounded w-24" /></td>
                  <td className="px-3.5"><div className="h-4 skeleton-shimmer rounded w-48" /></td>
                  <td className="px-3.5"><div className="h-4 skeleton-shimmer rounded w-16" /></td>
                  <td className="px-3.5"><div className="h-5 skeleton-shimmer rounded-full w-18" /></td>
                  <td className="px-3.5 text-center"><div className="h-7 w-24 skeleton-shimmer rounded mx-auto" /></td>
                </tr>
              ))
            ) : displayedItems.length === 0 ? (
              <tr>
                <td colSpan={8} className="h-44 text-center text-sm font-semibold text-[#667085] bg-white">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <FiPackage className="text-4xl text-[#94a3b8]" strokeWidth={1.5} />
                    <span>No {activeTab === "Subcategories" ? "subcategories" : "categories"} found matching the filter criteria.</span>
                  </div>
                </td>
              </tr>
            ) : (
              displayedItems.map((item) => {
                const isSelected = selected.includes(item.id);
                const isDrawerActive = drawer?.id === item.id;
                const isExpanded = Boolean(expandedRows[item.id]);

                if (activeTab === "Subcategories") {
                  return (
                    <tr
                      key={item.id}
                      className={`h-[58px] border-b border-[#ededf8] transition-colors duration-180 hover:bg-[#fafbfe] ${
                        isSelected ? "!bg-[#f0f5ff]" : ""
                      } ${isDrawerActive ? "!bg-[#f0f6ff]/80 ring-1 ring-[#0056c3]/20" : ""}`}
                    >
                      <td className="px-3.5 text-xs text-[#191b23]">
                        <AnimatedCheckbox
                          checked={isSelected}
                          onChange={() => toggleSelect(item.id)}
                        />
                      </td>
                      <td className="px-3.5 text-xs text-[#191b23]">
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => onViewCategory && onViewCategory(item)}
                            className="w-8 h-8 rounded-lg bg-[#fef3c7] text-[#92400e] border border-[#fde68a] grid place-items-center shrink-0 cursor-pointer hover:scale-105 transition-transform"
                            title="View subcategory details"
                          >
                            <FiFolder size={15} />
                          </button>
                          <div>
                            <button
                              type="button"
                              onClick={() => onViewCategory && onViewCategory(item)}
                              className="text-left font-semibold text-[13px] text-[#191b23] hover:text-[#0056c3] cursor-pointer transition-colors block border-0 bg-transparent p-0"
                            >
                              {item.name}
                            </button>
                            <span className="text-[11px] text-[#667085]">
                              /{item.parentCat.toLowerCase()}/{item.name.toLowerCase()}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-3.5 text-xs text-[#191b23]">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-extrabold bg-[#fef3c7] text-[#92400e] border border-[#fde68a]">
                          Level 2
                        </span>
                      </td>
                      <td className="px-3.5 text-xs font-semibold text-[#424753]">
                        {item.catalogSection || "General"}
                      </td>
                      <td className="px-3.5 text-xs text-[#191b23]">
                        <span className="inline-flex items-center gap-1 font-bold text-[#0056c3] bg-[#f0f6ff] border border-[#bae6fd] px-2 py-0.5 rounded-md text-[11px]">
                          <FiLayers size={11} /> {item.parentCat}
                        </span>
                      </td>
                      <td className="px-3.5 text-xs text-[#191b23]">
                        <span className="font-extrabold text-[#191b23]">
                          {item.productCount}
                        </span>{" "}
                        <span className="text-[#667085] text-[11px]">products</span>
                      </td>
                      <td className="px-3.5 text-xs text-[#191b23]">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-extrabold bg-[#ddf7e4] text-[#159a43]">
                          <i className="w-1.5 h-1.5 rounded-full bg-current" /> Active
                        </span>
                      </td>
                      <td className="px-3.5 text-center text-xs text-[#191b23]">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#424753] hover:text-[#0056c3] hover:bg-[#f0f6ff] hover:border-[#bfdbfe] grid place-items-center text-sm cursor-pointer transition-colors"
                            title="View Subcategory Details"
                            onClick={() => onViewCategory && onViewCategory(item)}
                          >
                            <FiEye size={15} />
                          </button>
                          <button
                            type="button"
                            className="w-[34px] h-[34px] rounded-lg border border-[#c2c6d5] bg-white text-[#dc2626] grid place-items-center text-base cursor-pointer transition-all duration-180 hover:bg-[#ffe8e9] hover:border-[#e5484d] hover:text-[#b91c1c]"
                            title="Delete Subcategory"
                            onClick={() => onDeleteSubCategory && onDeleteSubCategory(item)}
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }

                // Parent Categories view
                return (
                  <React.Fragment key={item.id}>
                    <tr
                      className={`h-[62px] border-b border-[#ededf8] transition-colors duration-180 hover:bg-[#fafbfe] ${
                        isSelected ? "!bg-[#f0f5ff]" : ""
                      } ${isDrawerActive ? "!bg-[#f0f6ff]/80 ring-1 ring-[#0056c3]/20" : ""}`}
                    >
                      <td className="px-3.5 text-xs text-[#191b23]">
                        <AnimatedCheckbox
                          checked={isSelected}
                          onChange={() => toggleSelect(item.id)}
                        />
                      </td>
                      <td className="px-3.5 text-xs text-[#191b23]">
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => onViewCategory && onViewCategory(item)}
                            className="w-[38px] h-[38px] rounded-lg bg-[#eff6ff] text-[#1e40af] border border-[#bfdbfe] grid place-items-center shrink-0 cursor-pointer hover:scale-105 transition-transform overflow-hidden relative"
                            title="View category details"
                          >
                            {item.imageUrl ? (
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                            ) : (
                              <FiLayers size={18} />
                            )}
                          </button>
                          <div>
                            <button
                              type="button"
                              onClick={() => onViewCategory && onViewCategory(item)}
                              className="text-left font-bold text-[13.5px] text-[#191b23] hover:text-[#0056c3] cursor-pointer transition-colors block border-0 bg-transparent p-0"
                            >
                              {item.name}
                            </button>
                            <span className="text-[11px] text-[#667085] truncate max-w-[200px] block">
                              {item.description || `Storefront group for ${item.name}`}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-3.5 text-xs text-[#191b23]">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-extrabold bg-[#eff6ff] text-[#1e40af] border border-[#bfdbfe]">
                          Level 1
                        </span>
                      </td>
                      <td className="px-3.5 text-xs font-semibold text-[#191b23]">
                        <span className="px-2 py-0.5 rounded bg-[#f1f5f9] text-[#334155] border border-[#e2e8f0] font-mono text-[11px]">
                          /{item.catalogSection.toLowerCase().replace(/\s+/g, "-")}
                        </span>
                      </td>
                      <td className="px-3.5 text-xs text-[#191b23]">
                        <div className="flex items-center gap-1.5 flex-wrap max-w-[340px]">
                          {item.subcategories.slice(0, 3).map((sub, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center px-1.75 py-0.5 rounded-[5px] bg-[#f8fafc] border border-[#e2e8f0] text-[10.5px] font-bold text-[#475569]"
                            >
                              {sub}
                            </span>
                          ))}
                          {item.subcategories.length > 3 && (
                            <button
                              type="button"
                              className="text-[10.5px] text-[#0056c3] font-bold cursor-pointer hover:underline"
                              onClick={() => toggleRowExpand(item.id)}
                            >
                              +{item.subcategories.length - 3} more
                            </button>
                          )}
                          {item.subcategories.length === 0 && (
                            <span className="text-[11px] text-[#94a3b8] italic">No subcategories</span>
                          )}
                        </div>
                      </td>
                      <td className="px-3.5 text-xs text-[#191b23]">
                        <strong className="font-extrabold text-[#191b23] text-sm">
                          {item.productCount}
                        </strong>{" "}
                        <span className="text-[#667085] text-[11px]">items</span>
                      </td>
                      <td className="px-3.5 text-xs text-[#191b23]">
                        {item.status === "Archived" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-extrabold bg-[#edf0f5] text-[#667085]">
                            <i className="w-1.5 h-1.5 rounded-full bg-current" /> Archived
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-extrabold bg-[#ddf7e4] text-[#159a43]">
                            <i className="w-1.5 h-1.5 rounded-full bg-current" /> Active
                          </span>
                        )}
                      </td>
                      <td className="px-3.5 text-center text-xs text-[#191b23]">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Publish Action if Archived */}
                          {item.status === "Archived" && (
                            <button
                              type="button"
                              className="h-[32px] px-2 rounded-lg bg-[#ddf7e4] text-[#15803d] hover:bg-[#bbf7d0] border border-[#86efac] text-[10.5px] font-extrabold cursor-pointer transition-colors"
                              title="Publish this category"
                              onClick={() => handlePublishCategory(item)}
                            >
                              Publish
                            </button>
                          )}

                          {/* Quick Showcase Status / Action */}
                          {showcaseNames.has((item.name || "").toLowerCase().trim()) ? (
                            <span className="h-[32px] px-2 rounded-lg bg-[#eff6ff] text-[#0056c3] border border-[#bfdbfe] text-[10px] font-extrabold inline-flex items-center whitespace-nowrap">
                              In Showcase
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="h-[32px] px-2 rounded-lg border border-dashed border-[#cbd5e1] hover:border-[#0056c3] bg-white text-[#475569] hover:text-[#0056c3] text-[10.5px] font-bold cursor-pointer transition-colors whitespace-nowrap"
                              title="Add to storefront Shop by Category showcase"
                              onClick={() => handleQuickAddToShowcase(item)}
                            >
                              + Showcase
                            </button>
                          )}

                          <button
                            type="button"
                            className="w-[32px] h-[32px] rounded-lg border border-[#c2c6d5] bg-white text-[#475569] hover:text-[#0056c3] hover:bg-[#f0f6ff] hover:border-[#bfdbfe] grid place-items-center text-sm cursor-pointer transition-colors"
                            title="View Category Details"
                            onClick={() => onViewCategory && onViewCategory(item)}
                          >
                            <FiEye size={14} />
                          </button>
                          <button
                            type="button"
                            className="w-[32px] h-[32px] rounded-lg border border-[#c2c6d5] bg-white text-[#dc2626] grid place-items-center text-sm cursor-pointer transition-all duration-180 hover:bg-[#ffe8e9] hover:border-[#e5484d] hover:text-[#b91c1c]"
                            title="Delete Category"
                            onClick={() => onDeleteCategory && onDeleteCategory(item)}
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Expandable row showing all child subcategories */}
                    {isExpanded && item.subcategories.length > 0 && (
                      <tr className="bg-[#f8faff] border-b border-[#ededf8]">
                        <td colSpan={8} className="p-3 pl-12">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-[#667085] mr-2">
                              All {item.subcategories.length} Subcategories under "{item.name}":
                            </span>
                            {item.subcategories.map((sub, sIdx) => (
                              <div
                                key={sIdx}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#bfdbfe] text-xs font-bold text-[#1e40af] shadow-xs"
                              >
                                <FiFolder size={11} className="text-[#0284c7]" />
                                <span>{sub}</span>
                                <button
                                  type="button"
                                  className="text-[#94a3b8] hover:text-[#dc2626] cursor-pointer ml-1"
                                  title={`Delete ${sub}`}
                                  onClick={() =>
                                    onDeleteSubCategory &&
                                    onDeleteSubCategory({ name: sub, parentCat: item.name })
                                  }
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Table Cards View */}
      <div className="md:hidden">
        {loading ? (
          <div className="p-3 flex flex-col gap-2.5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="p-4 bg-white rounded-xl border border-[#ededf8] flex flex-col gap-2">
                <div className="h-4 skeleton-shimmer rounded w-1/2" />
                <div className="h-3 skeleton-shimmer rounded w-3/4" />
              </div>
            ))}
          </div>
        ) : (
          <MobileTableCards
            items={displayedItems}
            renderItem={(item) => {
              const isSelected = selected.includes(item.id);
              return (
                <MobileTableCard
                  key={item.id}
                  title={item.name}
                  className={isSelected ? "!border-[#0056c3] !bg-[#f0f5ff]/60" : ""}
                  avatar={
                    <div className="flex items-center gap-2">
                      <AnimatedCheckbox
                        checked={isSelected}
                        onChange={() => toggleSelect(item.id)}
                      />
                      <div
                        className={`w-7 h-7 rounded-lg grid place-items-center shrink-0 ${
                          item.isLevel2
                            ? "bg-[#fef3c7] text-[#92400e] border border-[#fde68a]"
                            : "bg-[#eff6ff] text-[#1e40af] border border-[#bfdbfe]"
                        }`}
                      >
                        {item.isLevel2 ? <FiFolder size={14} /> : <FiLayers size={14} />}
                      </div>
                    </div>
                  }
                  badge={item.isLevel2 ? "Level 2 (Sub)" : "Level 1 (Parent)"}
                  badgeStatus="Active"
                  meta={[
                    { label: "Section", value: item.catalogSection || "General" },
                    ...(item.parentCat ? [{ label: "Parent", value: item.parentCat }] : []),
                    ...(!item.isLevel2 && item.subcategories?.length > 0
                      ? [{ label: "Subcategories", value: `${item.subcategories.length} items (${item.subcategories.slice(0, 3).join(", ")})` }]
                      : []),
                    { label: "Products", value: `${item.productCount || 0} items` },
                  ]}
                  actions={
                    <div className="flex items-center gap-2 w-full mt-2.5 flex-wrap">
                      <button
                        type="button"
                        className="mobile-table-card-action-btn flex-1 !border-[#c2c6d5] !text-[#0056c3] hover:!bg-[#f0f6ff]"
                        onClick={() => onViewCategory && onViewCategory(item)}
                      >
                        <FiEye size={13} /> View Details
                      </button>
                      <button
                        type="button"
                        className="h-[34px] px-3 rounded-lg border border-[#c2c6d5] bg-white text-[#dc2626] hover:bg-[#ffe8e9] hover:border-[#e5484d] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                        onClick={() =>
                          item.isLevel2
                            ? onDeleteSubCategory && onDeleteSubCategory(item)
                            : onDeleteCategory && onDeleteCategory(item)
                        }
                        title="Delete"
                      >
                        <FiTrash2 />
                        <span>Delete</span>
                      </button>
                    </div>
                  }
                />
              );
            }}
          />
        )}
      </div>

      {/* Pagination Footer */}
      <div className="h-12 px-4 flex items-center justify-between border-t border-[#ededf8] text-xs font-semibold text-[#191b23] max-md:flex-col max-md:gap-2.5 max-md:h-auto max-md:py-3.5 max-md:text-center">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[#667085]">
            Showing {totalItems === 0 ? "0-0" : `${startIndex + 1}–${endIndex}`} of {totalItems} {activeTab === "Subcategories" ? "subcategories" : "categories"}
          </span>
          <div className="flex items-center gap-2 text-xs text-[#737785]">
            <span>Per page:</span>
            <MasterDropdown
              options={[6, 8, 12, 20]}
              value={pageSize}
              onChange={(val) => {
                setPageSize(Number(val));
                setCurrentPage(1);
              }}
              dropUp
              compact
            />
          </div>
        </div>

        {totalItems > 0 && (
          <AdminPagination
            currentPage={activePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}
      </div>
        </>
      )}
    </div>
  );
}
