import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiX, FiAlertTriangle } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";

export default function AddColorModal({
  color = null,
  colorItem = null,
  onClose,
  onSave,
}) {
  const target = color || colorItem;
  const [name, setName] = useState(target?.name || "");
  const [hex, setHex] = useState(target?.hexCode || target?.hex || "#2563EB");
  const [status, setStatus] = useState(target?.status || "Active");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (target) {
      setName(target.name || "");
      setHex(target.hexCode || target.hex || "#2563EB");
      setStatus(target.status || "Active");
    } else {
      setName("");
      setHex("#2563EB");
      setStatus("Active");
    }
    setErrorMsg("");
  }, [target]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Color name is required");
      return;
    }

    // Format hexCode strictly as #RRGGBB in upper case
    let rawHex = (hex || "#2563EB").trim();
    if (!rawHex.startsWith("#")) rawHex = `#${rawHex}`;
    let formattedHex = "#2563EB";
    if (/^#[0-9a-fA-F]{6}$/.test(rawHex)) {
      formattedHex = rawHex.toUpperCase();
    } else if (/^#[0-9a-fA-F]{3}$/.test(rawHex)) {
      formattedHex = `#${rawHex[1]}${rawHex[1]}${rawHex[2]}${rawHex[2]}${rawHex[3]}${rawHex[3]}`.toUpperCase();
    } else {
      setErrorMsg("Invalid hex code. Use format #RRGGBB");
      return;
    }

    const payload = {
      id: target?.id,
      name: name.trim(),
      hexCode: formattedHex,
      hex: formattedHex,
      status: status === "Inactive" ? "Inactive" : "Active",
    };

    setSubmitting(true);
    setErrorMsg("");
    try {
      await onSave(payload);
    } catch (err) {
      setErrorMsg(err?.message || "Failed to save color. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      className="fixed inset-0 bg-[#11131b]/[0.45] backdrop-blur-[2px] flex items-center justify-center z-[999999] p-4 max-[640px]:p-3 font-['Manrope',system-ui,sans-serif]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        className="bg-white rounded-xl border border-[#c2c6d5] shadow-[0_20px_50px_rgba(17,19,27,0.25)] w-[min(440px,100%)] p-6 max-[640px]:p-4"
        initial={{ y: 15, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 15, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#ededf8]">
          <div>
            <h3 className="m-0 text-base font-extrabold text-[#191b23]">
              {target ? "Edit Color Swatch" : "Add Color Swatch"}
            </h3>
            <div className="text-[11.5px] text-[#64748b] mt-0.5">
              Add a new color to your shared product palette.
            </div>
          </div>
          <button
            type="button"
            className="p-0 w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] grid place-items-center cursor-pointer transition-colors"
            onClick={onClose}
            disabled={submitting}
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Error Banner */}
        {errorMsg && (
          <div className="mt-3.5 p-3 bg-[#fef2f2] border border-[#fecaca] rounded-lg text-xs font-semibold text-[#b91c1c] flex items-center gap-2">
            <FiAlertTriangle className="shrink-0 text-[#b91c1c]" size={15} />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex flex-col gap-3.5 mt-4">
          <div>
            <label className="text-[11.5px] font-bold text-[#191b23] block mb-1">Color Name *</label>
            <input
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-xs text-[#191b23] outline-none focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 transition-[border-color,box-shadow]"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="e.g. Cobalt Blue, Dusty Rose, Sage"
              required
            />
          </div>

          <div>
            <label className="text-[11.5px] font-bold text-[#191b23] block mb-1">Hex Color Code</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={hex}
                onChange={(e) => {
                  setHex(e.target.value.toUpperCase());
                  if (errorMsg) setErrorMsg("");
                }}
                className="w-10 h-10 p-0 border-0 rounded cursor-pointer bg-transparent shrink-0"
              />
              <input
                className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-xs font-mono font-bold text-[#191b23] outline-none focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 uppercase transition-[border-color,box-shadow]"
                value={hex}
                onChange={(e) => {
                  setHex(e.target.value.toUpperCase());
                  if (errorMsg) setErrorMsg("");
                }}
                placeholder="#2563EB"
                maxLength={7}
              />
            </div>
          </div>

          <div className="relative z-30">
            <label className="text-[11.5px] font-bold text-[#191b23] block mb-1">Status</label>
            <MasterDropdown
              className="w-full"
              fullWidth
              options={["Active", "Inactive"]}
              value={status}
              onChange={(val) => setStatus(val)}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 mt-4 border-t border-[#ededf8]">
          <button
            type="button"
            className="h-[34px] px-4 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#424753] hover:bg-[#f3f3fe] cursor-pointer transition-colors"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="h-[34px] px-5 rounded-lg border-0 bg-[#fd661d] text-white text-xs font-bold hover:bg-[#e25510] cursor-pointer shadow-[0_4px_12px_rgba(253,102,29,0.25)] transition-colors disabled:opacity-50"
          >
            {submitting ? (target ? "Saving..." : "Adding...") : (target ? "Save Changes" : "Add Color")}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
