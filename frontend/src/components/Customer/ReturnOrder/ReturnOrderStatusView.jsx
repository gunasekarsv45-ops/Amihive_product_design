import React from 'react';
import {
  FiRotateCcw,
  FiCheckCircle,
  FiCreditCard,
  FiInfo,
} from 'react-icons/fi';
import { SmartImage, formatPrice } from '../Profile/AccountShared';
import { imgUrl } from '../../../services/auth/api';
import { RETURN_STEPS, REFUND_STEPS } from './ReturnOrderShared';

export default function ReturnOrderStatusView({
  order,
  activeTab,
  setActiveTab,
  setSearchParams,
  currentReturnStepIndex,
  handleAddToCart,
  handleInvoice,
  navigate,
}) {
  return (
    <div>
      {/* Sub-Tabs: Return Details & Lifecycle vs Refund Status */}
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2 p-1.5 bg-[#FAF9F5] rounded-xl border border-[#E7E1D2] w-full sm:w-fit mb-6">
        <button
          type="button"
          onClick={() => {
            setActiveTab('return');
            setSearchParams({ mode: 'status', tab: 'return' });
          }}
          className={`flex-1 sm:flex-none text-center px-3 sm:px-4 py-2 rounded-lg text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'return'
              ? 'bg-[#123B3A] text-white shadow-xs'
              : 'text-[#707776] hover:text-[#171B1B]'
          }`}
        >
          Return Lifecycle & Details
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

      {activeTab === 'return' ? (
        <>
          {/* Return Lifecycle Headline */}
          <div className="ac-order__status">
            <FiRotateCcw className="text-[#123B3A] text-lg" />
            <strong>Return Lifecycle Progress</strong>
          </div>

          {/* Full 5-Step Return Stepper */}
          <div className="overflow-x-auto pb-2 -mx-1 px-1">
            <ul
              className="ac-track mb-6 min-w-[340px]"
              style={{
                gridTemplateColumns: `repeat(${RETURN_STEPS.length}, minmax(0, 1fr))`,
              }}
            >
              {RETURN_STEPS.map((step, idx) => {
                const isDone = idx <= currentReturnStepIndex;
                const isCurrent = idx === currentReturnStepIndex;

                return (
                  <li key={step.label} className={isDone ? 'is-done' : ''}>
                    <i />
                    <div className="flex flex-col items-center gap-0.5">
                      <span className="font-semibold text-center text-xs">
                        {step.label}
                      </span>
                      <span className="text-[10px] text-[#707776] hidden sm:inline leading-tight text-center">
                        {step.desc}
                      </span>
                      {isCurrent && (
                        <span className="text-[9px] font-bold uppercase tracking-wider text-[#34745F] mt-0.5">
                          Current
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Courier Pickup SLA & Security Banner */}
          <div className="mb-6 p-4 rounded-2xl bg-[#E2F0EA]/60 border border-[#DDE9E4] flex items-start gap-3.5 text-xs text-[#123B3A]">
            <FiCheckCircle className="text-xl text-[#34745F] shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold text-sm">
                Doorstep collection scheduled with BlueDart Express
              </p>
              <p className="text-[#345952] mt-1 leading-relaxed">
                Our armored reverse logistics courier will pick up the parcel by{' '}
                <strong>{order.pickupDate}</strong>. Please ensure the authentic
                timepiece coffret, certificate of authenticity, and guarantee
                documents are safely secured inside the outer shipping carton.
              </p>
            </div>
          </div>

          {/* Stated Return Reason & Notes Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
            <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E7E1D2]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#707776] block mb-1">
                Reason for Return
              </span>
              <p className="text-xs font-semibold text-[#171B1B]">
                {order.returnReason}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E7E1D2]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#707776] block mb-1">
                Inspection SLA
              </span>
              <p className="text-xs font-semibold text-[#34745F]">
                Verified within 24h of hub arrival
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E7E1D2]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#707776] block mb-1">
                Reverse AWB
              </span>
              <p className="text-xs font-mono font-bold text-[#123B3A]">
                {order.awb}
              </p>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Refund Status Headline */}
          <div className="ac-order__status">
            <FiCreditCard className="text-[#123B3A] text-lg" />
            <strong>Refund Settlement & Bank Verification</strong>
          </div>

          {/* Highlight Card */}
          <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-[#E7E1D2] flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 shadow-2xs">
            <div>
              <span className="text-xs text-[#707776] uppercase tracking-wider font-bold">
                Total Refund Amount
              </span>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#123B3A] font-numeric-price mt-0.5">
                ₹{formatPrice(order.refundAmount)}
              </p>
            </div>
            <span className="px-3.5 py-1.5 rounded-full bg-[#34745F]/15 text-[#34745F] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 w-fit">
              <FiCheckCircle className="text-sm" />{' '}
              {order.backendStatus === 'REFUNDED'
                ? 'Refund Credited'
                : 'Settlement In Progress'}
            </span>
          </div>

          {/* Refund Details Table */}
          <div className="p-5 rounded-2xl bg-white border border-[#E7E1D2] space-y-3.5 mb-6 text-xs sm:text-sm">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E1D2]">
              <span className="text-[#707776]">Refund Reference ID</span>
              <strong className="font-mono text-[#171B1B]">
                {order.refundId}
              </strong>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-[#E7E1D2]">
              <span className="text-[#707776]">Refund Mode</span>
              <strong className="text-[#171B1B]">
                {order.refundMode}
              </strong>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-[#E7E1D2]">
              <span className="text-[#707776]">Bank Reference (UTR / Txn)</span>
              <strong className="font-mono text-xs text-[#123B3A]">
                {order.utrNumber}
              </strong>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-[#E7E1D2]">
              <span className="text-[#707776]">Credit Confirmation Date</span>
              <strong className="text-[#171B1B]">
                {order.refundDate}
              </strong>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#707776]">Destination</span>
              <strong className="text-[#34745F]">
                Source bank / card clearing cycle
              </strong>
            </div>
          </div>

          {/* 4-Step Refund Timeline Stepper */}
          <div className="mb-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#707776] mb-3">
              Refund Processing Lifecycle
            </h4>
            <div className="overflow-x-auto pb-2 -mx-1 px-1">
              <ul
                className="ac-track min-w-[340px]"
                style={{
                  gridTemplateColumns: `repeat(${REFUND_STEPS.length}, minmax(0, 1fr))`,
                }}
              >
                {REFUND_STEPS.map((s, idx) => (
                  <li
                    key={s}
                    className={
                      idx <= Math.min(3, currentReturnStepIndex) ? 'is-done' : ''
                    }
                  >
                    <i />
                    <span className="text-xs font-semibold text-center">{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E7E1D2] text-xs text-[#707776] mb-6">
            <FiInfo className="inline mr-1 text-[#123B3A]" />
            Amounts credited reflect instantly or within 2–4 business days
            according to your card issuer or bank clearing cycle.
          </div>
        </>
      )}

      {/* Returned Item(s) List */}
      <div className="pt-4 border-t border-[#E7E1D2]">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#707776] mb-3">
          Returned Timepiece(s)
        </h3>

        {order.items.map((item) => {
          const pid = item.productId || item.id;
          const pImg = item.image;

          return (
            <div className="ac-item" key={pid}>
              <SmartImage
                className="ac-item__img cursor-pointer"
                src={
                  pImg
                    ? typeof pImg === 'string' && pImg.startsWith('http')
                      ? pImg
                      : imgUrl(pImg)
                    : ''
                }
                alt={item.name}
                onClick={() => navigate(`/product/${pid}`)}
              />
              <div className="ac-item__copy">
                <button
                  type="button"
                  className="ac-item__name text-left hover:underline font-bold"
                  onClick={() => navigate(`/product/${pid}`)}
                >
                  {item.name}
                </button>
                {item.subtitle && <span>{item.subtitle}</span>}
                <span>
                  Qty: {item.qty} ·{' '}
                  <strong className="font-numeric-price text-[14px]">
                    ₹{formatPrice(item.price)}
                  </strong>
                </span>
              </div>
              <div className="ac-item__actions">
                <button
                  type="button"
                  className="sx-btn sx-btn--ink sx-btn--sm"
                  onClick={() => handleAddToCart(item.name, pid)}
                >
                  Buy it again
                </button>
                <button
                  type="button"
                  className="sx-btn sx-btn--ghost sx-btn--sm"
                  onClick={handleInvoice}
                >
                  Download invoice
                </button>
                <button
                  type="button"
                  className="sx-btn sx-btn--ghost sx-btn--sm"
                  onClick={() => navigate(`/product/${pid}`)}
                >
                  View product
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Financial / Billing Summary matching Track Order layout */}
      <div className="ac-billing mt-6">
        <div className="ac-billing__row">
          <span>Return subtotal</span>
          <span>₹{formatPrice(order.refundAmount)}</span>
        </div>
        <div className="ac-billing__row">
          <span>Insured courier pickup</span>
          <span className="text-[#34745F] font-bold">
            FREE (Complimentary)
          </span>
        </div>
        <div className="ac-billing__row ac-billing__row--total">
          <span>Total refund processed</span>
          <span>₹{formatPrice(order.refundAmount)}</span>
        </div>
      </div>
    </div>
  );
}
