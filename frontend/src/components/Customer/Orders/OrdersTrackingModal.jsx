import React from 'react';
import { FiTruck, FiX } from 'react-icons/fi';
import { Ico, ORDER_STEPS } from '../Profile/AccountShared';

export default function OrdersTrackingModal({ trackingOrder, onClose }) {
  if (!trackingOrder) return null;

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
              <FiTruck className="text-sm stroke-[2.5]" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#123B3A] tracking-wider uppercase block">
                Package Tracking · Order #{trackingOrder.id}
              </span>
              <span className="text-[11px] text-[#707776]">
                ETA: <strong className="text-[#123B3A]">{trackingOrder.eta}</strong>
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

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Courier info */}
          {trackingOrder.courier && (
            <div className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#E7E1D2] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#123B3A] text-[#C7A66A] flex items-center justify-center">
                  <Ico name="truck" size={20} />
                </div>
                <div>
                  <p className="text-xs text-[#707776] font-medium">Courier Partner</p>
                  <p className="text-sm font-bold text-[#171B1B]">{trackingOrder.courier}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#707776] font-medium">Tracking AWB</p>
                <p className="text-xs font-mono font-bold text-[#123B3A]">{trackingOrder.tracking}</p>
              </div>
            </div>
          )}

          {/* Stepper */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#707776] mb-3">
              Live Dispatch Status
            </h4>
            <ol className="ac-track" aria-label="Delivery progress">
              {ORDER_STEPS.map((s, i) => (
                <li key={s} className={i <= trackingOrder.step ? 'is-done' : ''}>
                  <i />
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Address */}
          <div className="text-xs text-[#707776] border-t border-[#E7E1D2] pt-4">
            <span className="font-bold text-[#171B1B] block mb-1">Delivering to:</span>
            <p>{trackingOrder.address}</p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#F7F6F2] border-t border-[#E7E1D2] flex justify-end">
          <button
            type="button"
            className="sx-btn sx-btn--signal sx-btn--sm"
            onClick={onClose}
          >
            Close Tracking
          </button>
        </div>
      </div>
    </div>
  );
}
