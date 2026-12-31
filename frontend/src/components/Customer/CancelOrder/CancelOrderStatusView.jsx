import React from 'react';
import {
  FiXCircle,
  FiCheckCircle,
  FiCreditCard,
  FiInfo,
  FiClock,
} from 'react-icons/fi';
import { SmartImage, formatPrice } from '../Profile/AccountShared';
import { imgUrl } from '../../../services/auth/api';
import { CANCEL_STEPS, CANCEL_REFUND_STEPS } from './CancelOrderShared';

export default function CancelOrderStatusView({
  order,
  activeTab,
  setActiveTab,
  setSearchParams,
  currentCancelStepIndex,
  handleAddToCart,
  navigate,
}) {
  const isCod = String(order.paymentMethod || '').toUpperCase().includes('COD') ||
                String(order.paymentMethod || '').toLowerCase().includes('cash');

  return (
    <div>
      {/* Sub-Tabs: Cancellation Details vs Refund Status */}
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2 p-1.5 bg-[#FAF9F5] rounded-xl border border-[#E7E1D2] w-full sm:w-fit mb-6">
        <button
          type="button"
          onClick={() => {
            setActiveTab('cancel');
            setSearchParams({ mode: 'status', tab: 'cancel' });
          }}
          className={`flex-1 sm:flex-none text-center px-3 sm:px-4 py-2 rounded-lg text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'cancel'
              ? 'bg-[#123B3A] text-white shadow-xs'
              : 'text-[#707776] hover:text-[#171B1B]'
          }`}
        >
          Cancellation Details
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('refund');
            setSearchParams({ mode: 'status', tab: 'refund' });
          }}
          className={`flex-1 sm:flex-none text-center px-3 sm:px-4 py-2 rounded-lg text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'refund'
              ? 'bg-[#123B3A] text-white shadow-xs'
              : 'text-[#707776] hover:text-[#171B1B]'
          }`}
        >
          Refund Status & Settlement
        </button>
      </div>

      {activeTab === 'cancel' ? (
        <>
          {/* Headline */}
          <div className="ac-order__status">
            <FiXCircle className="text-[#B3261E] text-lg" />
            <strong>Order Successfully Cancelled</strong>
          </div>

          {/* Stepper */}
          <div className="overflow-x-auto pb-2 -mx-1 px-1">
            <ul
              className="ac-track mb-6 min-w-[340px]"
              style={{
                gridTemplateColumns: `repeat(${CANCEL_STEPS.length}, minmax(0, 1fr))`,
              }}
            >
              {CANCEL_STEPS.map((step, idx) => {
                const isDone = idx <= currentCancelStepIndex;
                const isCurrent = idx === currentCancelStepIndex;

                return (
                  <li key={step.label} className={isDone ? 'is-done' : ''}>
                    <i />
                    <div className="flex flex-col items-center gap-0.5">
                      <span className="font-semibold text-center text-xs">
                        {step.label}
                      </span>
                      <small className="text-[10px] text-[#707776] text-center hidden sm:block">
                        {step.desc}
                      </small>
                      {isCurrent && (
                        <span className="text-[10px] font-bold text-[#B3261E] bg-[#B3261E]/10 px-1.5 py-0.5 rounded-full mt-1">
                          Current Status
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Info Banner */}
          <div className="p-4 rounded-xl border border-[#E7E1D2] bg-[#FAF9F5] text-xs text-[#707776] flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2.5">
              <FiInfo className="text-base text-[#123B3A] shrink-0" />
              <span>
                This order has been cancelled and will not be prepared or shipped.
                {isCod
                  ? ' Since this was a Cash on Delivery order, no payment was taken.'
                  : ' Any payment made has been submitted for automated refund reversal.'}
              </span>
            </div>
          </div>

          {/* Cancelled Items Summary */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#707776]">
              Cancelled Items ({order.items?.length || 0})
            </h3>
            {(order.items || []).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3.5 rounded-xl border border-[#E7E1D2] bg-white gap-3"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <SmartImage
                    className="w-12 h-12 sm:w-14 sm:h-14 object-cover rounded-lg border border-[#E7E1D2] shrink-0"
                    src={imgUrl(item.image)}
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
                    <p className="text-[11px] sm:text-xs text-[#707776] mt-0.5">
                      Qty {item.qty} · ₹{formatPrice(item.price)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-bold font-mono text-xs sm:text-sm text-[#171B1B]">
                    ₹{formatPrice(item.price * item.qty)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddToCart(item.name, item.productId || item.id)}
                    className="sx-btn sx-btn--ghost sx-btn--sm hidden sm:inline-flex text-[11px] uppercase tracking-wider"
                  >
                    Buy Again
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          {/* Refund Status Headline */}
          <div className="ac-order__status">
            <FiCreditCard className="text-[#123B3A] text-lg" />
            <strong>Refund Settlement Details</strong>
          </div>

          {isCod ? (
            <div className="p-8 rounded-2xl border border-[#E7E1D2] bg-[#FAF9F5] text-center my-4">
              <div className="w-12 h-12 rounded-full bg-[#123B3A]/10 text-[#123B3A] flex items-center justify-center mx-auto mb-3">
                <FiCheckCircle className="text-2xl" />
              </div>
              <h3 className="text-base font-bold text-[#171B1B] mb-1">
                Zero Balance Refund
              </h3>
              <p className="text-xs text-[#707776] max-w-sm mx-auto">
                This order was placed using Cash on Delivery. Because no payment was captured at checkout, no financial refund or transaction was required.
              </p>
            </div>
          ) : (
            <>
              {/* Refund Summary Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#123B3A]/5 to-[#123B3A]/10 border border-[#123B3A]/20 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-wider font-bold text-[#123B3A]">
                    Total Refund Amount
                  </span>
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#171B1B] font-mono mt-0.5">
                    ₹{formatPrice(order.refundAmount || order.total || 0)}
                  </div>
                  <p className="text-xs text-[#707776] mt-1">
                    Processed back to source account ({order.paymentMethod || 'Original Payment Source'})
                  </p>
                </div>

                <div className="flex flex-col sm:items-end text-xs text-[#171B1B] gap-1">
                  <div>
                    <span className="text-[#707776]">Refund Reference ID: </span>
                    <strong className="font-mono">
                      {order.refundId || `RFND-${String(order.id).replace(/^AMH-?/i, '')}`}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#707776]">Bank Settlement: </span>
                    <strong className="text-[#2E7D32]">Completed / In Transit</strong>
                  </div>
                  <div>
                    <span className="text-[#707776]">Expected by: </span>
                    <strong>2–5 Business Days</strong>
                  </div>
                </div>
              </div>

              {/* Refund Stepper */}
              <div className="mb-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#707776] mb-3">
                  Settlement Timeline
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {CANCEL_REFUND_STEPS.map((step, idx) => {
                    const isDone = idx <= Math.max(1, currentCancelStepIndex);
                    return (
                      <div
                        key={step}
                        className={`p-3 rounded-xl border text-center transition-all ${
                          isDone
                            ? 'border-[#2E7D32] bg-[#2E7D32]/5 text-[#2E7D32] font-semibold'
                            : 'border-[#E7E1D2] bg-white text-[#707776]'
                        }`}
                      >
                        <div className="flex items-center justify-center gap-1.5 text-xs mb-1">
                          {isDone ? (
                            <FiCheckCircle className="text-sm" />
                          ) : (
                            <FiClock className="text-sm" />
                          )}
                          <span>Step {idx + 1}</span>
                        </div>
                        <div className="text-xs font-bold">{step}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="p-4 rounded-xl border border-[#E7E1D2] bg-white space-y-2 text-xs">
                <div className="flex justify-between text-[#707776]">
                  <span>Items Subtotal</span>
                  <span className="font-mono">
                    ₹{formatPrice(order.subtotal || order.total || 0)}
                  </span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-[#2E7D32]">
                    <span>Promotional Savings Reverted</span>
                    <span className="font-mono">
                      -₹{formatPrice(order.discountAmount)}
                    </span>
                  </div>
                )}
                {order.deliveryCharge > 0 && (
                  <div className="flex justify-between text-[#707776]">
                    <span>Shipping Charges Refunded</span>
                    <span className="font-mono">
                      ₹{formatPrice(order.deliveryCharge)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-sm text-[#171B1B] pt-2 border-t border-[#E7E1D2]">
                  <span>Net Refundable Sum</span>
                  <span className="font-mono text-[#123B3A]">
                    ₹{formatPrice(order.refundAmount || order.total || 0)}
                  </span>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
