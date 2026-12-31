import React from 'react';
import { FiAlertCircle, FiClock, FiShield, FiCreditCard } from 'react-icons/fi';
import { MasterCheckbox } from '../Universal';
import { SmartImage, img, formatPrice } from '../Profile/AccountShared';
import { CANCEL_REASONS } from './CancelOrderShared';
import { pad } from '../../../hooks/useCountdown';

export default function CancelOrderRequestForm({
  order,
  selectedItems,
  toggleItemSelection,
  toggleSelectAll,
  selectedReason,
  setSelectedReason,
  additionalComments,
  setAdditionalComments,
  refundMethod,
  setRefundMethod,
  calculatedRefund,
  cancelCountdown,
  returnCountdown,
}) {
  const isCod = String(order.paymentMethod || '').toUpperCase().includes('COD') ||
                String(order.paymentMethod || '').toLowerCase().includes('cash');

  const allSelected = order.items?.length > 0 && selectedItems?.size === order.items.length;

  return (
    <div className="space-y-6">
      {/* Remaining Time Eligible for Cancellation & Return Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#FFF8E7] via-[#FFFBF0] to-[#FAF9F5] border border-[#FFE082] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <span className="relative flex h-3.5 w-3.5 shrink-0 mt-0.5 sm:mt-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF8F00] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#FF8F00]"></span>
          </span>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#795548] flex items-center gap-2">
              <span>Return & Cancellation Window Active</span>
            </div>
            <div className="text-xs text-[#5D4037] mt-0.5">
              Eligible for return within <strong>{returnCountdown?.days || 0} days {returnCountdown?.hours || 0}h</strong> of delivery · Free cancellation before atelier dispatch
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 bg-white px-3.5 py-2 rounded-xl border border-[#FFE082] shadow-xs">
          <FiClock className="text-[#FF8F00] text-sm shrink-0" />
          <div className="text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#707776] block">
              Time Remaining to Cancel
            </span>
            <span className="text-xs sm:text-sm font-bold font-mono text-[#171B1B]">
              {cancelCountdown?.expired
                ? 'Eligible before dispatch'
                : `${pad(cancelCountdown?.hours || 0)}h ${pad(cancelCountdown?.minutes || 0)}m ${pad(cancelCountdown?.seconds || 0)}s`}
            </span>
          </div>
        </div>
      </div>

      {/* Step 1: Select Items with Checkboxes */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#707776]">
            1. Select Product(s) to Cancel ({selectedItems?.size || 0} of {order.items?.length || 0} selected)
          </h3>
          {order.items?.length > 1 && (
            <button
              type="button"
              onClick={toggleSelectAll}
              className="text-xs font-bold text-[#123B3A] hover:underline cursor-pointer flex items-center gap-1.5"
            >
              <MasterCheckbox
                checked={allSelected}
                onChange={toggleSelectAll}
                size={16}
                color="#123B3A"
                ariaLabel="Select all products"
              />
              <span>{allSelected ? 'Deselect All' : 'Select All'}</span>
            </button>
          )}
        </div>

        <div className="space-y-3">
          {(order.items || []).map((item) => {
            const isChecked = selectedItems?.has(item.id);
            return (
              <div
                key={item.id}
                onClick={() => toggleItemSelection && toggleItemSelection(item.id)}
                className={`flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer gap-3 ${
                  isChecked
                    ? 'border-[#B3261E] bg-[#B3261E]/5 shadow-xs'
                    : 'border-[#E7E1D2] hover:bg-[#FAF9F5] opacity-80'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div onClick={(e) => e.stopPropagation()} className="shrink-0">
                    <MasterCheckbox
                      checked={isChecked}
                      onChange={() => toggleItemSelection && toggleItemSelection(item.id)}
                      size={18}
                      color="#B3261E"
                      ariaLabel={`Select ${item.name}`}
                    />
                  </div>
                  <SmartImage
                    className="w-12 h-12 sm:w-14 sm:h-14 object-cover rounded-lg border border-[#E7E1D2] shrink-0"
                    src={img(item.image, 160)}
                    alt={item.name}
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs sm:text-sm font-bold text-[#171B1B] truncate">
                      {item.name}
                    </h4>
                    {item.subtitle && (
                      <p className="text-[11px] sm:text-xs text-[#707776] truncate">
                        {item.subtitle}
                      </p>
                    )}
                    <p className="text-[11px] sm:text-xs text-[#123B3A] font-semibold mt-0.5">
                      Qty {item.qty} · ₹{formatPrice(item.price)}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-bold font-mono text-xs sm:text-sm text-[#171B1B] block">
                    ₹{formatPrice(item.price * item.qty)}
                  </span>
                  <span className="text-[10px] text-[#707776]">
                    {isChecked ? 'Marked for cancellation' : 'Keep this item'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {selectedItems?.size === 0 && (
          <p className="text-xs text-[#B3261E] font-medium mt-2">
            * Please select at least one product to proceed with cancellation.
          </p>
        )}
      </div>

      {/* Step 2: Reason for Cancellation */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#707776] mb-3">
          2. Reason for Cancellation <span className="text-[#B3261E]">*</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {CANCEL_REASONS.map((r) => {
            const isChosen = selectedReason === r;
            return (
              <label
                key={r}
                className={`flex items-center gap-3 p-3 rounded-xl border text-xs sm:text-sm cursor-pointer transition-all ${
                  isChosen
                    ? 'border-[#B3261E] bg-[#B3261E]/5 font-bold text-[#B3261E]'
                    : 'border-[#E7E1D2] hover:bg-[#FAF9F5] text-[#171B1B]'
                }`}
              >
                <input
                  type="radio"
                  name="cancelReasonOption"
                  checked={isChosen}
                  onChange={() => setSelectedReason(r)}
                  className="w-4 h-4 accent-[#B3261E]"
                />
                <span className="flex-1">{r}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Step 3: Additional Comments (Optional) */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#707776] mb-3">
          3. Additional Comments (Optional)
        </h3>
        <textarea
          rows={3}
          value={additionalComments}
          onChange={(e) => setAdditionalComments(e.target.value)}
          placeholder="Please tell us anything else about your cancellation experience..."
          className="w-full text-xs sm:text-sm p-3.5 rounded-xl border border-[#E7E1D2] focus:outline-none focus:border-[#123B3A] bg-white resize-none"
        />
      </div>

      {/* Step 4: Refund Settlement Mode */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#707776]">
            4. Refund Settlement Preference
          </h3>
          <span className="text-xs font-bold font-mono text-[#123B3A]">
            Selected Refund: ₹{formatPrice(calculatedRefund || 0)}
          </span>
        </div>

        {isCod ? (
          <div className="p-4 rounded-xl border border-[#E7E1D2] bg-[#FAF9F5] text-xs sm:text-sm text-[#707776] flex items-center gap-3">
            <FiShield className="text-xl text-[#2E7D32] shrink-0" />
            <div>
              <strong className="text-[#171B1B] font-semibold block">
                Cash on Delivery Order
              </strong>
              No upfront payment was made for this order. No refund transaction is necessary.
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label
              className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                refundMethod === 'original'
                  ? 'border-[#123B3A] bg-[#123B3A]/5 shadow-xs'
                  : 'border-[#E7E1D2] hover:bg-[#FAF9F5]'
              }`}
            >
              <div className="flex items-center gap-2.5 mb-1.5">
                <input
                  type="radio"
                  name="refundDest"
                  checked={refundMethod === 'original'}
                  onChange={() => setRefundMethod('original')}
                  className="w-4 h-4 accent-[#123B3A]"
                />
                <span className="text-xs sm:text-sm font-bold text-[#171B1B] flex items-center gap-1.5">
                  <FiCreditCard className="text-base text-[#123B3A]" />
                  Original Payment Source
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[#707776] pl-6">
                Refund of ₹{formatPrice(calculatedRefund || 0)} will be credited back to your bank account or card in 2–5 business days.
              </p>
            </label>

            <label
              className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                refundMethod === 'vault_credit'
                  ? 'border-[#123B3A] bg-[#123B3A]/5 shadow-xs'
                  : 'border-[#E7E1D2] hover:bg-[#FAF9F5]'
              }`}
            >
              <div className="flex items-center gap-2.5 mb-1.5">
                <input
                  type="radio"
                  name="refundDest"
                  checked={refundMethod === 'vault_credit'}
                  onChange={() => setRefundMethod('vault_credit')}
                  className="w-4 h-4 accent-[#123B3A]"
                />
                <span className="text-xs sm:text-sm font-bold text-[#171B1B] flex items-center gap-1.5">
                  <FiClock className="text-base text-[#2E7D32]" />
                  Atelier Vault Credit (Instant)
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[#707776] pl-6">
                ₹{formatPrice(calculatedRefund || 0)} instantly credited to your wallet for immediate checkout on any piece.
              </p>
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
