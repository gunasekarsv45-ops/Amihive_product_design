import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiX, FiCheck, FiTruck, FiAlertCircle, FiFileText } from "react-icons/fi";

const inr = (n) =>
  Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 });

export default function POReceiveModal({ po, onClose, onReceive }) {
  if (!po) return null;

  // pendingQty from the backend = ordered - accepted (defective units must be replaced)
  // Prices are always entered by the admin: nothing is pre-filled.
  const [receiptItems, setReceiptItems] = useState(
    (po.items || []).map((item) => {
      const pending = Number(
        item.pendingQty != null
          ? item.pendingQty
          : item.orderedQty - (item.acceptedQty ?? item.receivedQty ?? 0)
      );
      return {
        itemId: item.id,
        productId: item.productId || item.product?.id,
        productName: item.productName || item.product?.name || `Product #${item.productId}`,
        orderedQty: Number(item.orderedQty || 0),
        receivedQty: Number(item.acceptedQty ?? item.receivedQty ?? 0),
        returnedQty: Number(item.returnedQty || 0),
        pendingQty: pending,
        nowReceiving: Math.max(0, pending),
        defective: 0,
        unitPrice: "",
        mrp: "",
        sellingPrice: "",
      };
    })
  );

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const rowKey = (item) => item.itemId ?? item.productId;

  const updateRow = (key, field, value) => {
    setError("");
    setReceiptItems((prev) =>
      prev.map((item) => (rowKey(item) === key ? { ...item, [field]: value } : item))
    );
  };

  const handleQtyChange = (key, field, val) => {
    const num = Number(val);
    updateRow(key, field, isNaN(num) ? 0 : num);
  };

  const acceptedOf = (item) =>
    Math.max(0, (Number(item.nowReceiving) || 0) - (Number(item.defective) || 0));

  // Live bill estimate for this receipt batch (accepted units x vendor unit price)
  const estimatedBatchTotal = receiptItems.reduce((sum, item) => {
    return sum + acceptedOf(item) * (Number(item.unitPrice) || 0);
  }, 0);

  const totalNowReceiving = receiptItems.reduce(
    (sum, item) => sum + (Number(item.nowReceiving) || 0),
    0
  );

  const totalDefective = receiptItems.reduce(
    (sum, item) => sum + (Number(item.defective) || 0),
    0
  );

  const handleSubmit = (e) => {
    e.preventDefault();

    // 1. At least 1 item > 0
    if (totalNowReceiving <= 0) {
      setError("Please enter a received quantity greater than 0 for at least one product.");
      return;
    }

    for (const item of receiptItems) {
      if (item.nowReceiving < 0) {
        setError(`Received quantity cannot be negative for ${item.productName}.`);
        return;
      }
      if (item.nowReceiving <= 0) continue; // line is not being received now

      // 2. delivered cannot exceed pending
      if (item.nowReceiving > item.pendingQty) {
        setError(
          `Received quantity (${item.nowReceiving}) cannot exceed pending quantity (${item.pendingQty}) for ${item.productName}.`
        );
        return;
      }
      // 3. defective must be between 0 and delivered
      if (item.defective < 0 || item.defective > item.nowReceiving) {
        setError(
          `Defective quantity must be between 0 and ${item.nowReceiving} for ${item.productName}.`
        );
        return;
      }

      // 4. vendor unit price is always required
      const unitPrice = Number(item.unitPrice);
      if (!item.unitPrice || isNaN(unitPrice) || unitPrice <= 0) {
        setError(`Enter the vendor's Unit Price for ${item.productName}.`);
        return;
      }

      // 5. MRP + selling price are required when good units are accepted
      if (acceptedOf(item) > 0) {
        const mrp = Number(item.mrp);
        const selling = Number(item.sellingPrice);

        if (!item.mrp || isNaN(mrp) || mrp <= 0) {
          setError(`Enter the MRP for ${item.productName}.`);
          return;
        }
        if (!item.sellingPrice || isNaN(selling) || selling <= 0) {
          setError(`Enter the Selling Price for ${item.productName}.`);
          return;
        }
        if (selling > mrp) {
          setError(`Selling Price cannot be greater than MRP for ${item.productName}.`);
          return;
        }
      }
    }

    setSubmitting(true);
    const payload = {
      items: receiptItems
        .filter((item) => item.nowReceiving > 0)
        .map((item) => ({
          itemId: item.itemId,
          productId: item.productId,
          receivedQty: item.nowReceiving,
          defectiveQty: item.defective || 0,
          unitPrice: Number(item.unitPrice),
          mrp: item.mrp === "" ? null : Number(item.mrp),
          sellingPrice: item.sellingPrice === "" ? null : Number(item.sellingPrice),
        })),
    };

    onReceive(po.id, payload)
      .then(() => onClose())
      .catch((err) => {
        setError(err?.message || "Failed to receive goods. Please verify quantities and prices.");
      })
      .finally(() => setSubmitting(false));
  };

  const priceInputClass = (invalid) =>
    `w-full h-[36px] px-2.5 text-xs rounded-lg border font-bold text-[#11131b] outline-none transition-colors ${
      invalid ? "border-red-500 bg-red-50" : "border-[#c2c6d5] bg-white focus:border-[#0056c3]"
    }`;

  return (
    <motion.div
      className="fixed inset-0 bg-[#191b23]/55 backdrop-blur-[4px] z-[100] grid place-items-center p-4 max-[650px]:p-2.5 overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        className="w-[1020px] max-w-[96vw] bg-white rounded-2xl shadow-[0_24px_48px_rgba(25,27,35,0.2)] border border-[#ededf8] overflow-hidden my-auto"
        initial={{ scale: 0.95, opacity: 0, y: 16 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 16 }}
        transition={{ duration: 0.2 }}
      >
        {/* Header */}
        <header className="px-6 py-4 border-b border-[#ededf8] flex items-center justify-between bg-[#f8f9fc]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#ddf7e4] text-[#159a43] flex items-center justify-center shrink-0">
              <FiTruck size={20} />
            </div>
            <div>
              <h2 className="m-0 text-base font-extrabold text-[#11131b]">
                Receive Goods & Auto-Bill
              </h2>
              <p className="m-0 text-xs text-[#64748b] mt-0.5">
                PO Reference: <strong className="text-[#0056c3] font-mono">{po.poNumber || `PO-${po.id}`}</strong> • Vendor: {po.vendorName || po.vendor?.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="w-8 h-8 rounded-lg border-0 bg-transparent text-[#64748b] hover:bg-[#edf0f5] hover:text-[#191b23] flex items-center justify-center cursor-pointer transition-colors"
            onClick={onClose}
          >
            <FiX size={18} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
          {/* Informational Workflow Banner */}
          <div className="p-3.5 bg-[#e7efff] rounded-xl border border-[#b9d3ff] text-[#0047a5] text-xs flex items-start gap-2.5">
            <FiFileText size={18} className="shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <p className="m-0 font-bold">Enter the prices while receiving:</p>
              <p className="m-0 mt-0.5 text-[11.5px] opacity-90">
                <strong>Unit Price</strong> is what the vendor charges you (used for the bill).{" "}
                <strong>MRP</strong> and <strong>Selling Price</strong> are set by you and saved on the
                product for the store. Only good units update inventory and are billed. Defective units
                are returned to the vendor and stay Pending for replacement.
              </p>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-[#ffe2df] rounded-xl border border-[#f3b3ad] text-[#b12626] text-xs font-bold flex items-center gap-2">
              <FiAlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Table of PO Items */}
          <div className="border border-[#ededf8] rounded-xl overflow-hidden">
            <div className="w-full overflow-x-auto">
              <table className="w-full border-collapse border-spacing-0 min-w-[900px]">
                <thead className="bg-[#f8f9fc] border-b border-[#ededf8] text-[11px] font-extrabold uppercase text-[#64748b]">
                  <tr>
                    <th className="py-2.5 px-3.5 text-left">Product</th>
                    <th className="py-2.5 px-3 text-left w-24">Now Receiving</th>
                    <th className="py-2.5 px-3 text-left w-24">Defective</th>
                    <th className="py-2.5 px-3 text-left w-32">Unit Price (₹) <span className="text-red-500">*</span></th>
                    <th className="py-2.5 px-3 text-left w-28">MRP (₹) <span className="text-red-500">*</span></th>
                    <th className="py-2.5 px-3 text-left w-32">Selling Price (₹) <span className="text-red-500">*</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ededf8] text-xs">
                  {receiptItems.map((item) => {
                    const key = rowKey(item);
                    const accepted = acceptedOf(item);
                    const unit = Number(item.unitPrice) || 0;
                    const mrp = Number(item.mrp) || 0;
                    const selling = Number(item.sellingPrice) || 0;
                    const receiving = item.nowReceiving > 0;
                    const sellingTooHigh = mrp > 0 && selling > mrp;
                    const margin = selling > 0 && unit > 0 ? selling - unit : null;

                    return (
                      <tr key={key} className="hover:bg-[#faf8ff] align-top">
                        <td className="p-3 text-left">
                          <p className="m-0 font-bold text-[#11131b]">{item.productName}</p>
                          <p className="m-0 text-[11px] text-[#64748b] mt-0.5">
                            Ordered <strong>{item.orderedQty}</strong> • Accepted{" "}
                            <strong className="text-[#159a43]">{item.receivedQty}</strong> • Pending{" "}
                            <strong className="text-[#d66c00]">{item.pendingQty}</strong>
                          </p>
                        </td>
                        <td className="p-3 text-left">
                          <input
                            type="number"
                            min="0"
                            max={item.pendingQty}
                            className={priceInputClass(item.nowReceiving > item.pendingQty)}
                            value={item.nowReceiving}
                            onChange={(e) => handleQtyChange(key, "nowReceiving", e.target.value)}
                          />
                          {item.nowReceiving > item.pendingQty && (
                            <span className="text-[10px] text-red-500 font-bold block mt-0.5">
                              Max: {item.pendingQty}
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-left">
                          <input
                            type="number"
                            min="0"
                            max={item.nowReceiving}
                            className={priceInputClass(item.defective > item.nowReceiving)}
                            value={item.defective}
                            onChange={(e) => handleQtyChange(key, "defective", e.target.value)}
                          />
                          {item.defective > item.nowReceiving && (
                            <span className="text-[10px] text-red-500 font-bold block mt-0.5">
                              Max: {item.nowReceiving}
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-left">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="Vendor price"
                            disabled={!receiving}
                            className={`${priceInputClass(false)} disabled:bg-[#f3f3fe] disabled:cursor-not-allowed`}
                            value={item.unitPrice}
                            onChange={(e) => updateRow(key, "unitPrice", e.target.value)}
                          />
                          {receiving && unit > 0 && (
                            <span className="text-[10px] text-[#64748b] font-semibold block mt-0.5">
                              Bill: {accepted} × ₹{inr(unit)} = ₹{inr(accepted * unit)}
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-left">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="MRP"
                            disabled={!receiving || accepted <= 0}
                            className={`${priceInputClass(false)} disabled:bg-[#f3f3fe] disabled:cursor-not-allowed`}
                            value={item.mrp}
                            onChange={(e) => updateRow(key, "mrp", e.target.value)}
                          />
                        </td>
                        <td className="p-3 text-left">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="Selling price"
                            disabled={!receiving || accepted <= 0}
                            className={`${priceInputClass(sellingTooHigh)} disabled:bg-[#f3f3fe] disabled:cursor-not-allowed`}
                            value={item.sellingPrice}
                            onChange={(e) => updateRow(key, "sellingPrice", e.target.value)}
                          />
                          {sellingTooHigh && (
                            <span className="text-[10px] text-red-500 font-bold block mt-0.5">
                              Cannot exceed MRP
                            </span>
                          )}
                          {!sellingTooHigh && margin !== null && (
                            <span
                              className={`text-[10px] font-semibold block mt-0.5 ${
                                margin >= 0 ? "text-[#159a43]" : "text-[#b12626]"
                              }`}
                            >
                              Margin: ₹{inr(margin)} / unit
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Receipt Summary Footer */}
            <div className="bg-[#f8f9fc] p-3 border-t border-[#ededf8] flex items-center justify-between text-xs flex-wrap gap-2">
              <span className="font-bold text-[#64748b]">
                Total Units Influx:{" "}
                <strong className="text-[#11131b]">{Math.max(0, totalNowReceiving - totalDefective)}</strong>
                {totalDefective > 0 && (
                  <span className="text-[#b12626]"> • Returning {totalDefective} defective</span>
                )}
              </span>
              <span className="font-bold text-[#64748b]">
                Auto-Bill Subtotal:{" "}
                <strong className="text-[#0056c3] text-sm font-extrabold">
                  ₹{inr(estimatedBatchTotal)}
                </strong>
              </span>
            </div>
          </div>

          <footer className="pt-3 border-t border-[#ededf8] flex items-center justify-end gap-2.5">
            <button
              type="button"
              className="h-[38px] px-4 rounded-lg border border-[#c2c6d5] bg-white text-xs font-bold text-[#191b23] hover:bg-[#f3f3fe] transition-colors cursor-pointer"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-[38px] px-5 rounded-lg border border-[#159a43] bg-[#159a43] text-xs font-bold text-white hover:bg-[#128037] transition-colors cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
              disabled={submitting || totalNowReceiving <= 0}
            >
              <FiCheck /> {submitting ? "Processing Receipt..." : "Confirm & Generate Bill"}
            </button>
          </footer>
        </form>
      </motion.div>
    </motion.div>
  );
}