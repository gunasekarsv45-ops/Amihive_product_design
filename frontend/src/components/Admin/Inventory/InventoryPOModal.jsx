import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiX, FiTruck } from "react-icons/fi";
import MasterDatePicker from "../Universal/MasterDatePicker";

export default function InventoryPOModal({ item, onClose, onCreate }) {
  const defaultQty = Math.max(30, (item?.reorder || 10) * 2);
  const [qty, setQty] = useState(defaultQty);
  const [eta, setEta] = useState("");
  const [error, setError] = useState("");

  if (!item) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const numQty = Number(qty);
    if (isNaN(numQty) || numQty <= 0) {
      setError("Purchase order quantity must be greater than 0.");
      return;
    }
    setError("");

    // Format eta date as yyyy-MM-dd if valid date string or object
    let expectedArrival = undefined;
    if (eta) {
      try {
        const d = new Date(eta);
        if (!isNaN(d.getTime())) {
          expectedArrival = d.toISOString().split("T")[0];
        } else if (typeof eta === "string" && /^\d{4}-\d{2}-\d{2}$/.test(eta)) {
          expectedArrival = eta;
        }
      } catch {
        expectedArrival = undefined;
      }
    }

    onCreate({
      id: item.id,
      quantity: numQty,
      expectedArrival,
    });
  };

  return (
    <motion.div
      className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[100] grid place-items-center p-4 max-[650px]:p-2.5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        className="w-[min(640px,100%)] max-[650px]:w-[calc(100vw-20px)] max-[650px]:max-w-full max-h-[90vh] max-[650px]:max-h-[88vh] overflow-y-auto bg-white rounded-xl shadow-[0_18px_50px_rgba(25,27,35,0.12)] p-[18px] max-[650px]:p-3.5 border border-[#c2c6d5] box-border"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 18, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="flex justify-between items-start border-b border-[#ededf8] pb-3.5">
          <div>
            <h2 className="m-0 text-[19px] font-extrabold text-[#191b23] leading-[1.25] max-[768px]:text-[18px]">
              Create Purchase Order
            </h2>
            <div className="text-[11.5px] text-[#667085] mt-1 leading-[1.35]">
              Generate a restock purchase order with suppliers and expected delivery dates.
            </div>
          </div>
          <button
            type="button"
            className="w-8 h-8 rounded-lg border border-[#c2c6d5] bg-white text-[#191b23] grid place-items-center hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors shrink-0"
            onClick={onClose}
          >
            <FiX size={16} />
          </button>
        </div>
        <div className="grid grid-cols-2 max-[650px]:grid-cols-1 gap-3 max-[650px]:gap-2.5 mt-3.5">
          <div className="grid gap-1.5">
            <label className="text-xs font-bold text-[#191b23]">Product</label>
            <input
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-[#f3f3fe] px-3 text-xs font-semibold outline-none box-border text-[#191b23] cursor-not-allowed"
              value={item.product}
              readOnly
            />
          </div>
          <div className="grid gap-1.5">
            <label className="text-xs font-bold text-[#191b23]">Supplier</label>
            <input
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-[#f3f3fe] px-3 text-xs font-semibold outline-none box-border text-[#191b23] cursor-not-allowed"
              value={item.supplier || "Not assigned"}
              readOnly
            />
          </div>
          <div className="grid gap-1.5">
            <label className="text-xs font-bold text-[#191b23]">Quantity</label>
            <input
              type="number"
              min="1"
              step="1"
              value={qty}
              onChange={(e) => {
                setQty(e.target.value);
                if (error) setError("");
              }}
              className="w-full h-[38px] border border-[#c2c6d5] rounded-lg bg-white px-3 text-xs font-semibold text-[#191b23] outline-none focus:border-[#0056c3] transition-colors box-border"
            />
          </div>
          <div className="grid gap-1.5">
            <label className="text-xs font-bold text-[#191b23]">Expected Arrival</label>
            <MasterDatePicker
              singleDate
              value={eta}
              onChange={setEta}
              placeholder="Select arrival date"
            />
          </div>
        </div>

        {error && (
          <div className="mt-3 text-xs font-bold text-[#b12626] bg-[#ffe2df] p-2 rounded-lg">
            {error}
          </div>
        )}

        <div className="flex justify-end max-[650px]:flex-col-reverse gap-2 mt-4 max-[650px]:w-full [&>button]:max-[650px]:w-full [&>button]:max-[650px]:justify-center">
          <button
            type="button"
            className="h-[38px] rounded-[9px] px-4 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer border border-[#c2c6d5] bg-white text-[#191b23] hover:bg-[#f3f3fe] hover:border-[#0056c3] hover:text-[#0056c3] transition-colors"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-[38px] rounded-[9px] px-4 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer border-0 bg-[#fd661d] text-white hover:bg-[#e25510] transition-colors shadow-[0_4px_12px_rgba(253,102,29,0.2)]"
          >
            <FiTruck /> Create PO
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
