import React from 'react';
import { FiTruck, FiClock, FiShield } from 'react-icons/fi';
import { MasterCheckbox } from '../Universal';
import { SmartImage, img, formatPrice } from '../Profile/AccountShared';
import { RETURN_REASONS } from './ReturnOrderShared';

export default function ReturnOrderRequestForm({
  order,
  selectedItems,
  toggleItemSelection,
  selectedReason,
  setSelectedReason,
  additionalComments,
  setAdditionalComments,
  refundMethod,
  setRefundMethod,
  calculatedRefund,
}) {
  return (
    <div className="space-y-6">
      {/* Step 1: Select Items */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#707776] mb-3">
          1. Select Item(s) to Return
        </h3>
        <div className="space-y-3">
          {order.items.map((item) => {
            const isChecked = selectedItems.has(item.id);
            return (
              <div
                key={item.id}
                onClick={() => toggleItemSelection(item.id)}
                className={`flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer gap-3 ${
                  isChecked
                    ? 'border-[#123B3A] bg-[#123B3A]/5 shadow-xs'
                    : 'border-[#E7E1D2] hover:bg-[#FAF9F5]'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div onClick={(e) => e.stopPropagation()} className="shrink-0">
                    <MasterCheckbox
                      checked={isChecked}
                      onChange={() => toggleItemSelection(item.id)}
                      size={18}
                      color="#2563EB"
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
                <span className="font-bold font-mono text-xs sm:text-sm text-[#171B1B] shrink-0">
                  ₹{formatPrice(item.price * item.qty)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 2: Reason for Return */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#707776] mb-3">
          2. Reason for Return
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {RETURN_REASONS.map((r) => {
            const isChosen = selectedReason === r;
            return (
              <label
                key={r}
                className={`flex items-center gap-3 p-3 rounded-xl border text-xs sm:text-sm cursor-pointer transition-all ${
                  isChosen
                    ? 'border-[#123B3A] bg-[#123B3A]/5 font-bold text-[#123B3A]'
                    : 'border-[#E7E1D2] hover:bg-[#FAF9F5] text-[#171B1B]'
                }`}
              >
                <input
                  type="radio"
                  name="returnReasonOption"
                  checked={isChosen}
                  onChange={() => setSelectedReason(r)}
                  className="w-4 h-4 accent-[#123B3A]"
                />
                <span>{r}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Step 3: Additional Notes */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-[#707776] block mb-2">
          3. Additional Notes (Optional)
        </label>
        <textarea
          rows={3}
          value={additionalComments}
          onChange={(e) => setAdditionalComments(e.target.value)}
          placeholder="Please specify wrist fit, mechanical timing anomaly, or any packaging observations..."
          className="w-full text-xs sm:text-sm p-3.5 rounded-xl border border-[#E7E1D2] focus:outline-none focus:border-[#123B3A] resize-none bg-[#FAF9F5]"
        />
      </div>

      {/* Step 4: Refund Method */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#707776] mb-3">
          4. Choose Refund Credit Method
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div
            onClick={() => setRefundMethod('original')}
            className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
              refundMethod === 'original'
                ? 'border-[#123B3A] bg-[#123B3A]/5 ring-1 ring-[#123B3A]'
                : 'border-[#E7E1D2] hover:bg-[#FAF9F5]'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-xs sm:text-sm text-[#171B1B]">
                Original Payment Source (UPI / Card)
              </span>
              <input
                type="radio"
                checked={refundMethod === 'original'}
                onChange={() => {}}
                className="accent-[#123B3A]"
              />
            </div>
            <p className="text-[11px] text-[#707776]">
              Credited to source account within 3–5 business days post hub inspection.
            </p>
          </div>

          <div
            onClick={() => setRefundMethod('vault_credit')}
            className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
              refundMethod === 'vault_credit'
                ? 'border-[#123B3A] bg-[#123B3A]/5 ring-1 ring-[#123B3A]'
                : 'border-[#E7E1D2] hover:bg-[#FAF9F5]'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-xs sm:text-sm text-[#171B1B]">
                Instant AMIHIVE Atelier Vault Credit
              </span>
              <input
                type="radio"
                checked={refundMethod === 'vault_credit'}
                onChange={() => {}}
                className="accent-[#123B3A]"
              />
            </div>
            <p className="text-[11px] text-[#707776]">
              Available immediately upon physical pickup scan as store wallet credit.
            </p>
          </div>
        </div>
      </div>

      {/* Guarantee Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
        <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E7E1D2]">
          <div className="flex items-center gap-2 text-xs font-bold text-[#123B3A] mb-1">
            <FiTruck />
            <span>Pickup Address</span>
          </div>
          <p className="text-[11px] text-[#707776] leading-relaxed">
            {order.address}
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E7E1D2]">
          <div className="flex items-center gap-2 text-xs font-bold text-[#123B3A] mb-1">
            <FiClock />
            <span>Pickup Window</span>
          </div>
          <p className="text-[11px] text-[#707776] leading-relaxed">
            Courier arrives within 48 hours ({order.pickupDate})
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E7E1D2]">
          <div className="flex items-center gap-2 text-xs font-bold text-[#34745F] mb-1">
            <FiShield />
            <span>Refund Guarantee</span>
          </div>
          <p className="text-[11px] text-[#707776] leading-relaxed">
            Full refund of ₹{formatPrice(calculatedRefund)} protected under Atelier policy.
          </p>
        </div>
      </div>
    </div>
  );
}
