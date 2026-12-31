import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiX, FiAlertTriangle } from "react-icons/fi";
import MasterDropdown from "../Universal/MasterDropdown";

export default function AddSizeModal({
  size = null,
  sizeItem = null,
  defaultGroup = "Clothes & Apparel",
  onClose,
  onSave,
}) {
  const target = size || sizeItem;
  const [name, setName] = useState(target?.name || "");
  const [code, setCode] = useState(target?.skuSuffix || target?.code || "");
  const [group, setGroup] = useState(target?.categoryGroup || target?.group || defaultGroup || "Clothes & Apparel");
  const [status, setStatus] = useState(target?.status || "Active");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const groupOptions = [
    "Clothes & Apparel",
    "Watches (Dials)",
    "Watches (Straps)",
    "Footwear (UK)",
    "Custom Specs",
  ];

  useEffect(() => {
    if (target) {
      setName(target.name || "");
      setCode(target.skuSuffix || target.code || "");
      setGroup(target.categoryGroup || target.group || defaultGroup || "Clothes & Apparel");
      setStatus(target.status || "Active");
    } else {
      setName("");
      setCode("");
      setGroup(defaultGroup || "Clothes & Apparel");
      setStatus("Active");
    }
    setErrorMsg("");
  }, [target, defaultGroup]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Size / Dimension name is required");
      return;
    }

    const suffix = (code.trim() || name.trim()).toUpperCase();
    const payload = {
      id: target?.id,
      name: name.trim(),
      categoryGroup: group.trim() || "Clothes & Apparel",
      group: group.trim() || "Clothes & Apparel",
      skuSuffix: suffix,
      code: suffix,
      status: status === "Inactive" ? "Inactive" : "Active",
    };

    setSubmitting(true);
    setErrorMsg("");
    try {
      await onSave(payload);
    } catch (err) {
      setErrorMsg(err?.message || "Failed to save size preset. Please try again.");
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
              {target ? "Edit Size / Spec" : "Add Size / Specification"}
            </h3>
            <div className="text-[11.5px] text-[#64748b] mt-0.5">
              Add a size preset or spec for catalog generation.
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
          <div className="relative z-30">
            <label className="text-[11.5px] font-bold text-[#191b23] block mb-1">Category Group</label>
            <MasterDropdown
              className="w-full"
              fullWidth
              options={groupOptions}
              value={group}
              onChange={(val) => setGroup(val)}
            />
          </div>

          <div>
            <label className="text-[11.5px] font-bold text-[#191b23] block mb-1">Size / Dimension Name *</label>
            <input
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-xs text-[#191b23] outline-none focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 transition-[border-color,box-shadow]"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="e.g. 4XL, 48mm, UK 13, 1TB"
              required
            />
          </div>

          <div>
            <label className="text-[11.5px] font-bold text-[#191b23] block mb-1">SKU Code Suffix</label>
            <input
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-2.5 text-xs font-mono font-bold text-[#191b23] outline-none focus:border-[#0056c3] focus:ring-2 focus:ring-[#0056c3]/15 uppercase transition-[border-color,box-shadow]"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="e.g. 4XL, 48MM, UK13"
            />
          </div>

          <div className="relative z-20">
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
            {submitting ? (target ? "Saving..." : "Adding...") : (target ? "Save Changes" : "Add Size")}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
