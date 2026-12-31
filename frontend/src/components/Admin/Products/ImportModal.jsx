import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiX,
  FiUpload,
  FiDownload,
  FiCheckCircle,
  FiAlertTriangle,
  FiFileText,
  FiRefreshCw,
  FiCheck,
  FiAlertCircle,
  FiLayers,
} from "react-icons/fi";

export const PRODUCT_CSV_TEMPLATE_HEADERS = [
  "Product Name",
  "SKU",
  "Category",
  "Price",
  "MRP",
  "Available Stock",
  "Status",
  "Brand",
  "Description",
  "Image URL",
];

export const PRODUCT_CSV_SAMPLE_ROWS = [
  [
    "Amihive Chrono Royal Watch",
    "AMH-WTCH-001",
    "Watches",
    "4999",
    "7999",
    "45",
    "Published",
    "Amihive",
    "Precision luxury chronograph watch with sapphire glass.",
    "/store-logo.svg",
  ],
  [
    "Amihive Classic Leather Strap",
    "AMH-ACC-002",
    "Accessories",
    "1299",
    "1999",
    "100",
    "Published",
    "Amihive",
    "Handcrafted genuine Italian leather strap.",
    "/store-logo.svg",
  ],
  [
    "Amihive Heritage Automatic",
    "AMH-WTCH-003",
    "Watches",
    "8499",
    "12499",
    "15",
    "Published",
    "Amihive",
    "Self-winding automatic movement with exhibition case back.",
    "",
  ],
];

/**
 * Robust CSV parser that correctly handles escaped quotes, multiline values, and BOM headers.
 */
function parseCsvText(text) {
  const lines = [];
  let currentField = "";
  let currentLine = [];
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentField += '"';
        i++; // skip escaped quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      currentLine.push(currentField.trim());
      currentField = "";
    } else if ((char === "\r" || char === "\n") && !inQuotes) {
      if (char === "\r" && nextChar === "\n") {
        i++;
      }
      currentLine.push(currentField.trim());
      currentField = "";
      if (currentLine.some((f) => f.length > 0)) {
        lines.push(currentLine);
      }
      currentLine = [];
    } else {
      currentField += char;
    }
  }

  if (currentField || currentLine.length > 0) {
    currentLine.push(currentField.trim());
    if (currentLine.some((f) => f.length > 0)) {
      lines.push(currentLine);
    }
  }

  if (lines.length === 0) return { headers: [], rows: [] };

  const rawHeaders = lines[0].map((h) => h.replace(/^\uFEFF/, "").trim());
  const rows = lines.slice(1).map((row) => {
    const obj = {};
    rawHeaders.forEach((rawH, idx) => {
      obj[rawH] = row[idx] ?? "";
    });
    return obj;
  });

  return { headers: rawHeaders, rows };
}

/**
 * Normalizes CSV row object into standard Product object
 */
function normalizeCsvRowToProduct(row, index, defaultPublished = true) {
  const findValue = (keys) => {
    for (const key of Object.keys(row)) {
      const cleanKey = key.trim().toLowerCase();
      if (keys.some((k) => cleanKey === k.toLowerCase())) {
        return row[key]?.trim() || "";
      }
    }
    return "";
  };

  const name = findValue(["product name", "name", "title", "product"]) || `Imported Product #${index + 1}`;
  const sku = findValue(["sku", "product code", "item code", "code"]) || `SKU-IMP-${Date.now().toString().slice(-4)}-${index + 1}`;
  const category = findValue(["category", "collection", "category name"]) || "General";
  const brand = findValue(["brand", "manufacturer"]) || "Amihive";
  const rawPrice = findValue(["price", "unit price", "selling price", "sale price", "offer price"]);
  const rawMrp = findValue(["mrp", "original price", "regular price", "list price"]);
  const rawStock = findValue(["available stock", "stock", "quantity", "available", "qty"]);
  const rawStatus = findValue(["status", "product status", "publish status"]);
  const description = findValue(["description", "details", "summary"]) || "";
  const imageUrl = findValue(["image url", "image", "imageurl", "images", "photo"]) || "";

  // Parse numbers
  const price = Number(String(rawPrice).replace(/[^0-9.]/g, "")) || 0;
  const mrp = Number(String(rawMrp).replace(/[^0-9.]/g, "")) || price;
  const stock = Number(String(rawStock).replace(/[^0-9]/g, "")) || 0;

  // Status mapping
  let status = "Published";
  if (rawStatus) {
    const s = rawStatus.toLowerCase();
    if (s.includes("pub") || s.includes("act") || s === "live") status = "Published";
    else if (s.includes("arch")) status = "Archived";
    else if (s.includes("draft")) status = "Published";
  }

  const errors = [];
  if (!findValue(["product name", "name", "title", "product"])) {
    errors.push("Missing product name");
  }
  if (price <= 0) {
    errors.push("Price must be greater than 0");
  }

  return {
    name,
    sku,
    category,
    brand,
    price,
    mrp,
    available: stock,
    stock,
    status,
    description,
    imageUrl,
    images: imageUrl ? [imageUrl] : [],
    isValid: errors.length === 0,
    errors,
  };
}

export default function ImportModal({
  onClose,
  onImport,
  notify = () => {},
  categoryOptions = [],
}) {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parsedProducts, setParsedProducts] = useState([]);
  const [rawHeaders, setRawHeaders] = useState([]);
  const [updateExisting, setUpdateExisting] = useState(true);
  const [publishImmediately, setPublishImmediately] = useState(true);

  // Import Execution State
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [importResult, setImportResult] = useState(null);
  const fileInputRef = useRef(null);

  const downloadSampleTemplate = () => {
    const csvContent = [
      PRODUCT_CSV_TEMPLATE_HEADERS.map((h) => `"${h}"`).join(","),
      ...PRODUCT_CSV_SAMPLE_ROWS.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "amihive_products_bulk_import_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify("Template Downloaded", "Sample CSV product import template saved.");
  };

  const handleFileSelect = (selectedFile) => {
    if (!selectedFile) return;
    if (!selectedFile.name.endsWith(".csv") && selectedFile.type !== "text/csv") {
      notify("Invalid File", "Please select a standard .csv file format.", "error");
      return;
    }

    setFile(selectedFile);
    setParsing(true);
    setImportResult(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const { headers, rows } = parseCsvText(text);

        if (rows.length === 0) {
          notify("Empty File", "No product data rows found in this CSV.", "error");
          setParsedProducts([]);
          setParsing(false);
          return;
        }

        const normalized = rows.map((r, idx) =>
          normalizeCsvRowToProduct(r, idx, publishImmediately)
        );

        setRawHeaders(headers);
        setParsedProducts(normalized);
      } catch (err) {
        console.error("CSV parse error:", err);
        notify("Parse Failed", "Could not parse CSV file. Please check syntax.", "error");
      } finally {
        setParsing(false);
      }
    };
    reader.readAsText(selectedFile);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleExecuteImport = async () => {
    if (!parsedProducts || parsedProducts.length === 0) return;
    setImporting(true);
    setProgress({ current: 0, total: parsedProducts.length });

    // Prepare products with chosen publish status
    const items = parsedProducts.map((p) => ({
      ...p,
      status: publishImmediately ? "Published" : p.status === "Draft" ? "Published" : p.status || "Published",
    }));

    try {
      if (typeof onImport === "function") {
        const result = await onImport(items, {
          updateExisting,
          onProgress: ({ current, total }) => {
            setProgress({ current, total });
          },
        });
        setImportResult(result);
      } else {
        // Fallback simulation
        for (let i = 0; i <= items.length; i++) {
          setProgress({ current: i, total: items.length });
          await new Promise((r) => setTimeout(r, 60));
        }
        setImportResult({
          total: items.length,
          created: items.length,
          updated: 0,
          failed: 0,
          errors: [],
        });
      }
    } catch (err) {
      console.error("Bulk import error:", err);
      notify("Import Error", err?.message || "Failed to complete bulk import.", "error");
    } finally {
      setImporting(false);
    }
  };

  const validCount = parsedProducts.filter((p) => p.isValid).length;
  const warningCount = parsedProducts.length - validCount;

  return (
    <motion.div
      className="fixed inset-0 bg-[#11131b]/[0.45] backdrop-blur-[2px] flex items-center justify-center z-[999999] p-4 max-[768px]:p-2"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => !importing && onClose()}
    >
      <motion.div
        className="bg-white rounded-[16px] border border-[#c2c6d5] shadow-[0_20px_50px_rgba(17,19,27,0.28)] w-[min(720px,100%)] max-h-[92vh] flex flex-col p-6 max-[768px]:p-4 max-[768px]:w-full overflow-hidden"
        initial={{ y: 24, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 24, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-[#ededf8] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#e7efff] text-[#0056c3] flex items-center justify-center shrink-0">
              <FiUpload size={20} />
            </div>
            <div>
              <h2 className="m-0 text-[19px] max-[768px]:text-[17px] font-extrabold text-[#191b23] tracking-tight">
                Bulk Import Products
              </h2>
              <p className="m-0 text-xs text-[#424753] font-medium mt-0.5">
                Upload a CSV file to add or update multiple products in your catalog at once.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={importing}
            className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] grid place-items-center cursor-pointer shrink-0 transition-colors disabled:opacity-40"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 [scrollbar-width:thin]">
          {/* Template Banner */}
          <div className="bg-[#f8faff] border border-[#d2e3fc] rounded-xl p-3.5 flex items-center justify-between gap-3 max-[600px]:flex-col max-[600px]:items-start">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#e7efff] text-[#0056c3] grid place-items-center shrink-0">
                <FiFileText size={16} />
              </div>
              <div>
                <div className="text-xs font-bold text-[#191b23]">Need the CSV format?</div>
                <div className="text-[11px] text-[#424753] font-medium">
                  Download our ready-to-use template with sample products & valid headers.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={downloadSampleTemplate}
              className="h-8 px-3 rounded-lg border border-[#0056c3] text-[#0056c3] bg-white hover:bg-[#0056c3] hover:text-white transition-colors text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs whitespace-nowrap"
            >
              <FiDownload size={13} /> Download Template
            </button>
          </div>

          {/* Results View (When Complete) */}
          {importResult && (
            <div className="p-4 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] text-[#166534] space-y-3">
              <div className="flex items-center gap-2">
                <FiCheckCircle className="text-emerald-600 text-lg shrink-0" />
                <span className="font-extrabold text-sm">Bulk Import Successful!</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-white/80 p-2 rounded-lg border border-emerald-200">
                  <div className="text-[10px] uppercase font-bold text-slate-500">Total Rows</div>
                  <div className="text-base font-extrabold text-slate-900">{importResult.total}</div>
                </div>
                <div className="bg-white/80 p-2 rounded-lg border border-emerald-200">
                  <div className="text-[10px] uppercase font-bold text-slate-500">Created</div>
                  <div className="text-base font-extrabold text-emerald-600">+{importResult.created}</div>
                </div>
                <div className="bg-white/80 p-2 rounded-lg border border-emerald-200">
                  <div className="text-[10px] uppercase font-bold text-slate-500">Updated</div>
                  <div className="text-base font-extrabold text-[#0056c3]">{importResult.updated}</div>
                </div>
              </div>
              {importResult.errors && importResult.errors.length > 0 && (
                <div className="mt-2 text-xs text-rose-700 bg-rose-50 p-2.5 rounded-lg border border-rose-200 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <FiAlertCircle /> Skipped with errors ({importResult.errors.length}):
                  </div>
                  <ul className="list-disc pl-4 space-y-0.5 text-[11px] max-h-24 overflow-y-auto">
                    {importResult.errors.map((e, idx) => (
                      <li key={idx}>
                        Row {e.row}: {e.name} — {e.message}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Import Progress Bar */}
          {importing && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span className="flex items-center gap-2">
                  <FiRefreshCw className="animate-spin text-[#0056c3]" />
                  Importing products into database...
                </span>
                <span>
                  {progress.current} / {progress.total} (
                  {progress.total > 0
                    ? Math.round((progress.current / progress.total) * 100)
                    : 0}
                  %)
                </span>
              </div>
              <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-[#0056c3] h-full transition-all duration-200 rounded-full"
                  style={{
                    width: `${
                      progress.total > 0
                        ? (progress.current / progress.total) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
              <p className="text-[11px] text-slate-500 m-0">
                Please keep this window open while products are being synchronized with the server.
              </p>
            </div>
          )}

          {/* Upload Drop Zone (Hidden while importing/completed) */}
          {!importing && !importResult && (
            <>
              <div
                className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center ${
                  dragActive
                    ? "border-[#0056c3] bg-[#f0f6ff] scale-[0.99]"
                    : file
                    ? "border-emerald-500 bg-emerald-50/40"
                    : "border-[#c2c6d5] hover:border-[#0056c3] bg-[#faf8ff] hover:bg-[#f4f7ff]"
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                />

                <div
                  className={`w-12 h-12 rounded-full grid place-items-center mb-2.5 ${
                    file
                      ? "bg-emerald-100 text-emerald-600"
                      : "bg-[#e7efff] text-[#0056c3]"
                  }`}
                >
                  {file ? <FiCheck size={22} /> : <FiUpload size={22} />}
                </div>

                {file ? (
                  <div>
                    <div className="font-extrabold text-sm text-[#191b23] flex items-center justify-center gap-1.5">
                      <span>{file.name}</span>
                      <span className="text-[11px] font-normal text-[#64748b]">
                        ({(file.size / 1024).toFixed(1)} KB)
                      </span>
                    </div>
                    <div className="text-xs text-emerald-700 font-semibold mt-1">
                      Ready to import • Click or drag another file to replace
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="font-extrabold text-sm text-[#191b23]">
                      Click to upload or drag & drop CSV file
                    </div>
                    <div className="text-xs text-[#64748b] mt-1">
                      Supports comma-separated (.csv) files up to 10 MB
                    </div>
                  </div>
                )}
              </div>

              {/* Options Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <label className="flex items-center gap-2.5 p-3 rounded-lg border border-[#e2e8f0] bg-[#faf8ff] text-xs font-semibold text-[#191b23] cursor-pointer hover:bg-white select-none">
                  <input
                    type="checkbox"
                    checked={updateExisting}
                    onChange={(e) => setUpdateExisting(e.target.checked)}
                    className="w-4 h-4 rounded text-[#0056c3] border-[#cbd5e1] focus:ring-0 cursor-pointer"
                  />
                  <div>
                    <div>Update existing products</div>
                    <div className="text-[10.5px] text-[#64748b] font-normal">
                      Matches by SKU or Name to update details
                    </div>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 p-3 rounded-lg border border-[#e2e8f0] bg-[#faf8ff] text-xs font-semibold text-[#191b23] cursor-pointer hover:bg-white select-none">
                  <input
                    type="checkbox"
                    checked={publishImmediately}
                    onChange={(e) => setPublishImmediately(e.target.checked)}
                    className="w-4 h-4 rounded text-[#0056c3] border-[#cbd5e1] focus:ring-0 cursor-pointer"
                  />
                  <div>
                    <div>Publish immediately</div>
                    <div className="text-[10.5px] text-[#64748b] font-normal">
                      Sets status to &apos;Published&apos; for new items
                    </div>
                  </div>
                </label>
              </div>

              {/* Parsed Preview Table */}
              {parsedProducts.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#191b23] flex items-center gap-1.5">
                      <FiLayers className="text-[#0056c3]" /> Preview Parsed Data ({parsedProducts.length} items)
                    </span>
                    <div className="flex items-center gap-2 text-[11px] font-semibold">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        {validCount} Ready
                      </span>
                      {warningCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          {warningCount} Warnings
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="border border-[#e2e8f0] rounded-xl overflow-hidden shadow-xs">
                    <div className="max-h-[190px] overflow-x-auto overflow-y-auto text-xs [scrollbar-width:thin]">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-[#f8faff] text-[#64748b] font-bold text-[11px] sticky top-0 border-b border-[#e2e8f0]">
                          <tr>
                            <th className="py-2 px-3">#</th>
                            <th className="py-2 px-3">Product Name</th>
                            <th className="py-2 px-3">SKU</th>
                            <th className="py-2 px-3">Category</th>
                            <th className="py-2 px-3">Price</th>
                            <th className="py-2 px-3">Stock</th>
                            <th className="py-2 px-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#f1f5f9]">
                          {parsedProducts.slice(0, 5).map((p, idx) => (
                            <tr
                              key={idx}
                              className={`hover:bg-[#f8faff] ${
                                !p.isValid ? "bg-amber-50/50" : ""
                              }`}
                            >
                              <td className="py-2 px-3 text-[#64748b] font-medium">
                                {idx + 1}
                              </td>
                              <td className="py-2 px-3 font-bold text-[#191b23] max-w-[170px] truncate" title={p.name}>
                                {p.name}
                              </td>
                              <td className="py-2 px-3 text-[#64748b] font-mono text-[11px]">
                                {p.sku}
                              </td>
                              <td className="py-2 px-3 text-[#191b23]">
                                <span className="inline-block px-2 py-0.5 bg-[#f1f5f9] rounded text-[11px]">
                                  {p.category}
                                </span>
                              </td>
                              <td className="py-2 px-3 font-bold text-[#191b23]">
                                ₹{p.price.toLocaleString("en-IN")}
                              </td>
                              <td className="py-2 px-3 text-[#191b23] font-semibold">
                                {p.available}
                              </td>
                              <td className="py-2 px-3">
                                <span
                                  className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    p.status === "Published"
                                      ? "bg-emerald-100 text-emerald-800"
                                      : "bg-slate-200 text-slate-700"
                                  }`}
                                >
                                  {p.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  {parsedProducts.length > 5 && (
                    <div className="text-right text-[11px] text-[#64748b] italic">
                      + and {parsedProducts.length - 5} more products in this file
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between gap-3 pt-3.5 border-t border-[#ededf8] shrink-0 max-[600px]:flex-col-reverse max-[600px]:gap-2">
          {importResult ? (
            <div className="w-full flex justify-end">
              <button
                type="button"
                className="h-[38px] rounded-[10px] px-5 text-xs font-extrabold cursor-pointer border-0 bg-[#0056c3] text-white hover:bg-[#00449b] transition-colors"
                onClick={onClose}
              >
                Done
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                disabled={importing}
                className="h-[38px] rounded-[10px] px-4 text-xs font-extrabold cursor-pointer border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors disabled:opacity-40 max-[600px]:w-full"
                onClick={onClose}
              >
                Cancel
              </button>

              <div className="flex items-center gap-2 max-[600px]:w-full">
                <button
                  type="button"
                  disabled={importing || parsedProducts.length === 0}
                  className="h-[38px] rounded-[10px] px-5 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer border-0 bg-[#fd661d] text-white shadow-[0_4px_12px_rgba(253,102,29,0.25)] hover:bg-[#e25510] disabled:opacity-40 disabled:cursor-not-allowed transition-all max-[600px]:w-full whitespace-nowrap"
                  onClick={handleExecuteImport}
                >
                  {importing ? (
                    <>
                      <FiRefreshCw className="animate-spin text-sm" /> Importing...
                    </>
                  ) : (
                    <>
                      <FiUpload /> Import {parsedProducts.length > 0 ? `(${parsedProducts.length})` : ""}
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
