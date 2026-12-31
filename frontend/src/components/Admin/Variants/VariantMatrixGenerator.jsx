import React, { useState, useMemo } from "react";
import { FiSliders, FiBox, FiCheck } from "react-icons/fi";

export default function VariantMatrixGenerator({
  colors = [],
  sizes = [],
}) {
  const [selectedColors, setSelectedColors] = useState(() =>
    colors.slice(0, 3).map((c) => c.name)
  );
  const [selectedSizes, setSelectedSizes] = useState(() =>
    sizes.slice(0, 4).map((s) => s.name)
  );
  const [baseSku, setBaseSku] = useState("AMH-MOD");
  const [basePrice, setBasePrice] = useState(1499);
  const [baseStock, setBaseStock] = useState(25);

  React.useEffect(() => {
    if (colors.length > 0 && selectedColors.length === 0) {
      setSelectedColors(colors.slice(0, 3).map((c) => c.name));
    }
  }, [colors]);

  React.useEffect(() => {
    if (sizes.length > 0 && selectedSizes.length === 0) {
      setSelectedSizes(sizes.slice(0, 4).map((s) => s.name));
    }
  }, [sizes]);

  const toggleColor = (name) => {
    setSelectedColors((prev) =>
      prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]
    );
  };

  const toggleSize = (name) => {
    setSelectedSizes((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]
    );
  };

  // Generate combinations
  const matrixCombinations = useMemo(() => {
    const list = [];
    const activeC = selectedColors.length > 0 ? selectedColors : ["Default Color"];
    const activeS = selectedSizes.length > 0 ? selectedSizes : ["One Size"];

    activeC.forEach((c) => {
      activeS.forEach((s) => {
        const cCode = c.slice(0, 3).toUpperCase();
        const sCode = s.replace(/\s+/g, "").toUpperCase();
        list.push({
          id: `${c}-${s}`,
          color: c,
          size: s,
          sku: `${baseSku || "SKU"}-${cCode}-${sCode}`,
          price: basePrice,
          stock: baseStock,
          status: "In Stock",
        });
      });
    });

    return list;
  }, [selectedColors, selectedSizes, baseSku, basePrice, baseStock]);

  return (
    <div className="bg-white rounded-xl border border-[#ededf8] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#ededf8] max-[640px]:flex-col max-[640px]:items-start max-[640px]:gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#191b23] m-0 flex items-center gap-2">
            <FiSliders className="text-[#0056c3]" />
            Interactive Variant Matrix Simulator
          </h3>
          <p className="text-xs text-[#64748b] m-0 mt-0.5">
            Select color swatches and size presets below to inspect auto-generated SKU combinations, pricing, and inventory matrices.
          </p>
        </div>
        <div className="text-xs font-bold bg-[#eff6ff] text-[#0056c3] border border-[#bfdbfe] px-3 py-1 rounded-full">
          {matrixCombinations.length} Combinations Generated
        </div>
      </div>

      {/* Selectors */}
      <div className="grid grid-cols-2 gap-4 mb-5 max-[768px]:grid-cols-1">
        {/* Color picker */}
        <div className="p-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0]">
          <div className="text-xs font-bold text-[#191b23] mb-2">
            Pick Active Colors ({selectedColors.length} selected):
          </div>
          <div className="flex gap-1.5 flex-wrap max-h-36 overflow-y-auto">
            {colors.map((c) => {
              const isSelected = selectedColors.includes(c.name);
              return (
                <button
                  key={c.id || c.name}
                  type="button"
                  className={`inline-flex items-center gap-1.5 py-1 px-2.5 rounded-full border text-xs font-bold cursor-pointer transition-all ${
                    isSelected
                      ? "border-[#0056c3] bg-[#eff6ff] text-[#004094] shadow-sm"
                      : "border-[#cbd5e1] bg-white text-[#475569] hover:border-[#94a3b8]"
                  }`}
                  onClick={() => toggleColor(c.name)}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-black/15 inline-block shrink-0"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                  {isSelected && <FiCheck size={11} className="text-[#0056c3]" />}
                </button>
              );
            })}
            {colors.length === 0 && (
              <span className="text-xs text-[#64748b] italic">
                No colors in catalog yet.
              </span>
            )}
          </div>
        </div>

        {/* Size picker */}
        <div className="p-3 bg-[#f8fafc] rounded-lg border border-[#e2e8f0]">
          <div className="text-xs font-bold text-[#191b23] mb-2">
            Pick Active Sizes ({selectedSizes.length} selected):
          </div>
          <div className="flex gap-1.5 flex-wrap max-h-36 overflow-y-auto">
            {sizes.map((s) => {
              const isSelected = selectedSizes.includes(s.name);
              return (
                <button
                  key={s.id || s.name}
                  type="button"
                  className={`py-1 px-2.5 rounded-md border text-xs font-bold cursor-pointer transition-all ${
                    isSelected
                      ? "border-[#0056c3] bg-[#0056c3] text-white shadow-sm"
                      : "border-[#cbd5e1] bg-white text-[#475569] hover:border-[#94a3b8]"
                  }`}
                  onClick={() => toggleSize(s.name)}
                >
                  {s.name}
                </button>
              );
            })}
            {sizes.length === 0 && (
              <span className="text-xs text-[#64748b] italic">
                No size presets in catalog yet.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Base parameters */}
      <div className="grid grid-cols-3 gap-3 mb-4 p-3 bg-[#fbfcfe] rounded-lg border border-[#ededf8] max-[640px]:grid-cols-1">
        <div>
          <label className="text-[11px] font-bold text-[#475569] block mb-1">Base SKU Prefix</label>
          <input
            className="w-full h-8 border border-[#c2c6d5] rounded bg-white px-2 text-xs font-mono font-bold text-[#191b23] outline-none"
            value={baseSku}
            onChange={(e) => setBaseSku(e.target.value.toUpperCase())}
          />
        </div>
        <div>
          <label className="text-[11px] font-bold text-[#475569] block mb-1">Default Base Price (₹)</label>
          <input
            type="number"
            className="w-full h-8 border border-[#c2c6d5] rounded bg-white px-2 text-xs font-bold text-[#191b23] outline-none"
            value={basePrice}
            onChange={(e) => setBasePrice(Number(e.target.value))}
          />
        </div>
        <div>
          <label className="text-[11px] font-bold text-[#475569] block mb-1">Initial Stock Per Variant</label>
          <input
            type="number"
            className="w-full h-8 border border-[#c2c6d5] rounded bg-white px-2 text-xs font-bold text-[#191b23] outline-none"
            value={baseStock}
            onChange={(e) => setBaseStock(Number(e.target.value))}
          />
        </div>
      </div>

      {/* Generated Combinations Table */}
      <div className="border border-[#e2e8f0] rounded-lg overflow-hidden max-h-80 overflow-y-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="bg-[#f8fafc] text-[#475569] font-bold text-[11px] uppercase tracking-wider sticky top-0 border-b border-[#e2e8f0]">
            <tr>
              <th className="py-2.5 px-3">Combination</th>
              <th className="py-2.5 px-3">Color</th>
              <th className="py-2.5 px-3">Size</th>
              <th className="py-2.5 px-3">Generated SKU</th>
              <th className="py-2.5 px-3">Price (₹)</th>
              <th className="py-2.5 px-3">Stock Units</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ededf8]">
            {matrixCombinations.map((m, idx) => (
              <tr key={idx} className="hover:bg-[#fbfcfe]">
                <td className="py-2 px-3 font-bold text-[#191b23]">
                  {m.color} &times; {m.size}
                </td>
                <td className="py-2 px-3 text-[#334155]">{m.color}</td>
                <td className="py-2 px-3 font-semibold text-[#334155]">{m.size}</td>
                <td className="py-2 px-3 font-mono text-[11px] text-[#0056c3] font-bold">{m.sku}</td>
                <td className="py-2 px-3 font-bold text-[#0f172a]">₹{m.price.toLocaleString("en-IN")}</td>
                <td className="py-2 px-3">
                  <span className="inline-flex items-center gap-1 bg-[#f1f5f9] text-[#334155] px-2 py-0.5 rounded text-[11px] font-bold">
                    <FiBox size={10} /> {m.stock}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
