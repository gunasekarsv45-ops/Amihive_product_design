import React from 'react';
import { FiRotateCcw, FiX } from 'react-icons/fi';
import { Ico, SmartImage, img, formatPrice } from '../Profile/AccountShared';

export const RETURN_REASONS = [
  'Defective or damaged product',
  'Size, fit or dimension issue',
  'Product differs from images / description',
  'Received incorrect item or missing parts',
  'Quality did not meet expectations',
  'Changed mind / No longer needed',
];

export default function OrdersReturnModal({
  returnOrder,
  selectedReason,
  setSelectedReason,
  returnNotes,
  setReturnNotes,
  onClose,
  onConfirmReturn,
}) {
  if (!returnOrder) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Dark backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Container */}
      <div
        className="relative bg-white w-full sm:max-w-lg pointer-events-auto flex flex-col overflow-hidden rounded-t-[28px] sm:rounded-3xl shadow-2xl border border-gray-100 max-h-[92dvh] z-10 animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Header (Checkout Style) */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-[#E2F0EA] text-[#123B3A]">
              <FiRotateCcw className="text-sm stroke-[2.5]" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#123B3A] tracking-wider uppercase block">
                Initiate Return · Order #{returnOrder.id}
              </span>
              <span className="text-[11px] text-[#707776]">
                Full refund: <strong className="text-[#123B3A]">₹{formatPrice(returnOrder.total)}</strong>
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <FiX className="text-base" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Items summary */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#707776] mb-2.5">
              Returning Items
            </h4>
            <div className="space-y-2">
              {(returnOrder.items || []).map((item) => (
                <div
                  key={item.productId || item.pid || item.id}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F7F6F2] border border-[#E7E1D2]"
                >
                  <SmartImage
                    src={item.imageUrl || img(item.image, 120)}
                    alt={item.productName || item.name}
                    className="w-12 h-12 object-cover rounded-lg border border-[#E7E1D2]"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#171B1B] truncate">{item.productName || item.name}</p>
                    <p className="text-xs text-[#707776]">Qty {item.quantity ?? item.qty ?? 1} · ₹{formatPrice(item.price)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reason Selector */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#707776] block mb-2">
              Reason for Return
            </label>
            <div className="space-y-2">
              {RETURN_REASONS.map((r) => (
                <label
                  key={r}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-sm cursor-pointer transition-colors ${
                    selectedReason === r
                      ? 'border-[#123B3A] bg-[#123B3A]/5 font-semibold text-[#123B3A]'
                      : 'border-[#E7E1D2] hover:bg-[#F7F6F2] text-[#171B1B]'
                  }`}
                >
                  <input
                    type="radio"
                    name="returnReason"
                    value={r}
                    checked={selectedReason === r}
                    onChange={() => setSelectedReason(r)}
                    className="accent-[#123B3A] w-4 h-4"
                  />
                  <span>{r}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Additional Comments */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#707776] block mb-1.5">
              Additional Comments (Optional)
            </label>
            <textarea
              className="w-full text-sm p-3 rounded-xl border border-[#E7E1D2] focus:outline-none focus:border-[#123B3A] resize-none"
              rows={2}
              placeholder="Provide any details about the issue..."
              value={returnNotes}
              onChange={(e) => setReturnNotes(e.target.value)}
            />
          </div>

          {/* Pickup & Refund policy box */}
          <div className="p-3.5 rounded-xl bg-[#DDE9E4]/40 border border-[#DDE9E4] text-xs text-[#123B3A] space-y-1.5">
            <p className="font-bold flex items-center gap-1.5">
              <Ico name="shield" size={16} /> Doorstep pickup & Refund Guarantee
            </p>
            <p className="text-[#345952]">
              A courier executive will pick up the item within 48 hours. Once verified at the hub, ₹{formatPrice(returnOrder.total)} will be credited back to your original payment method.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#F7F6F2] border-t border-[#E7E1D2] flex items-center justify-end gap-3">
          <button
            type="button"
            className="sx-btn sx-btn--ghost sx-btn--sm"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="sx-btn sx-btn--signal sx-btn--sm font-bold uppercase tracking-wider"
            onClick={onConfirmReturn}
          >
            Confirm Return
          </button>
        </div>
      </div>
    </div>
  );
}
