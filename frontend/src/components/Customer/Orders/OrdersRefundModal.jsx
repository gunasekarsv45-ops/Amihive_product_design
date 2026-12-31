import React from 'react';
import { FiRotateCcw, FiX } from 'react-icons/fi';
import { Ico, SmartImage, img, formatPrice } from '../Profile/AccountShared';

export const REFUND_STEPS = [
  'Return Requested',
  'Item Picked Up',
  'Quality Verified',
  'Refund Credited',
];

export default function OrdersRefundModal({
  activeRefundModal,
  refundModalTab,
  setRefundModalTab,
  onClose,
}) {
  if (!activeRefundModal) return null;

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
        <div className="px-5 py-4 border-b border-gray-100 bg-white shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-[#E2F0EA] text-[#123B3A]">
                <FiRotateCcw className="text-sm stroke-[2.5]" />
              </div>
              <span className="text-xs font-bold text-[#123B3A] tracking-wider uppercase">
                {refundModalTab === 'refund' ? 'Refund Status' : 'Return Details'} · Order #{activeRefundModal.id}
              </span>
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

          {/* Sub tabs */}
          <div className="flex gap-2 mt-3">
            <button
              type="button"
              onClick={() => setRefundModalTab('refund')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                refundModalTab === 'refund'
                  ? 'bg-[#123B3A] text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Refund Status
            </button>
            <button
              type="button"
              onClick={() => setRefundModalTab('return')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                refundModalTab === 'return'
                  ? 'bg-[#123B3A] text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Return Details
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {refundModalTab === 'refund' ? (
            <>
              {/* Refund Highlight Card */}
              <div className="p-4 rounded-xl bg-[#F7F6F2] border border-[#E7E1D2] flex items-center justify-between">
                <div>
                  <span className="text-xs text-[#707776] uppercase tracking-wider font-semibold">
                    Total Refund Amount
                  </span>
                  <p className="text-2xl font-bold text-[#123B3A] font-numeric-price mt-0.5">
                    ₹{formatPrice(activeRefundModal.refundAmount || activeRefundModal.total)}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#34745F]/15 text-[#34745F] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Ico name="check" size={14} /> Refund Processed
                </span>
              </div>

              {/* Refund Information List */}
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between pb-2 border-b border-[#E7E1D2]">
                  <span className="text-[#707776]">Refund Reference ID</span>
                  <strong className="font-mono text-[#171B1B]">
                    {activeRefundModal.refundId || (activeRefundModal.id ? `RFND-${activeRefundModal.id}` : 'Processing')}
                  </strong>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-[#E7E1D2]">
                  <span className="text-[#707776]">Refund Mode</span>
                  <strong className="text-[#171B1B]">
                    {activeRefundModal.refundMode || activeRefundModal.paymentMethod || activeRefundModal.payment || 'Original payment method'}
                  </strong>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-[#E7E1D2]">
                  <span className="text-[#707776]">Bank Reference (UTR)</span>
                  <strong className="font-mono text-xs text-[#123B3A]">
                    {activeRefundModal.utrNumber || activeRefundModal.trackingNumber || 'Available once processed'}
                  </strong>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-[#E7E1D2]">
                  <span className="text-[#707776]">Refund Status Date</span>
                  <strong className="text-[#171B1B]">
                    {activeRefundModal.refundDate || 'Processing (Est. 2-3 business days)'}
                  </strong>
                </div>
              </div>

              {/* Refund Progress Timeline */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#707776] mb-3">
                  Refund Timeline
                </h4>
                <ol className="ac-track" aria-label="Refund progress">
                  {REFUND_STEPS.map((s) => (
                    <li key={s} className="is-done">
                      <i />
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Help notice */}
              <div className="p-3 rounded-xl bg-[#F7F6F2] border border-[#E7E1D2] text-xs text-[#707776]">
                Amounts credited reflect instantly or within 2-4 business days according to your bank or card issuing clearing cycle.
              </div>
            </>
          ) : (
            <>
              {/* Return details tab */}
              <div className="space-y-4">
                {/* Return Info card */}
                <div className="p-4 rounded-xl bg-[#F7F6F2] border border-[#E7E1D2] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#707776] uppercase tracking-wider font-semibold">
                      Return ID
                    </span>
                    <strong className="font-mono text-sm text-[#123B3A]">
                      RET-{String(activeRefundModal.id || activeRefundModal.orderNumber || '0000').replace(/[^a-zA-Z0-9]/g, '')}
                    </strong>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#707776] uppercase tracking-wider font-semibold">
                      Reason for Return
                    </span>
                    <span className="text-sm font-semibold text-[#171B1B] text-right">
                      {activeRefundModal.returnReason || activeRefundModal.reason || 'Product quality or fit issue'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#707776] uppercase tracking-wider font-semibold">
                      Pickup Partner
                    </span>
                    <span className="text-sm font-semibold text-[#171B1B]">
                      {activeRefundModal.courier || 'Express Courier'} {activeRefundModal.tracking ? `(AWB: ${activeRefundModal.tracking})` : ''}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#707776] uppercase tracking-wider font-semibold">
                      Pickup Status
                    </span>
                    <span className="text-sm font-semibold text-[#171B1B]">
                      {activeRefundModal.returnPickupDate || 'Scheduled within 48 hours'}
                    </span>
                  </div>
                </div>

                {/* Returning Items */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#707776] mb-2.5">
                    Returned Item(s)
                  </h4>
                  <div className="space-y-2">
                    {(activeRefundModal.items || []).map((item) => (
                      <div
                        key={item.productId || item.pid || item.id}
                        className="flex items-center gap-3 p-3 rounded-xl bg-[#F7F6F2] border border-[#E7E1D2]"
                      >
                        <SmartImage
                          src={item.imageUrl || img(item.image, 120)}
                          alt={item.productName || item.name}
                          className="w-12 h-12 object-cover rounded-lg border border-[#E7E1D2]"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-[#171B1B] truncate">{item.productName || item.name}</p>
                          <p className="text-xs text-[#707776]">{item.variant || item.sub || ''}</p>
                          <p className="text-xs font-bold text-[#123B3A] mt-0.5">
                            Qty {item.quantity ?? item.qty ?? 1} · ₹{formatPrice(item.price)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pickup Address */}
                <div className="text-xs text-[#707776] border-t border-[#E7E1D2] pt-3">
                  <span className="font-bold text-[#171B1B] block mb-1">Pickup Address:</span>
                  <p>{activeRefundModal.address}</p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#F7F6F2] border-t border-[#E7E1D2] flex justify-end">
          <button
            type="button"
            className="sx-btn sx-btn--signal sx-btn--sm"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
