import React from 'react';
import { FiClock, FiShield } from 'react-icons/fi';
import { formatPrice } from '../Profile/AccountShared';
import { pad } from '../../../hooks/useCountdown';

export default function CancelOrderInfoCards({
  order,
  refundMethod,
  calculatedRefund,
  selectedCount,
  cancelCountdown,
  returnCountdown,
}) {
  const addressParts = [
    order.shippingCity,
    order.shippingState,
    order.shippingPincode,
  ].filter(Boolean);

  const isCod = String(order.paymentMethod || '').toUpperCase().includes('COD') ||
                String(order.paymentMethod || '').toLowerCase().includes('cash');

  const displayRefund = calculatedRefund != null ? calculatedRefund : (order.refundAmount || order.total || 0);

  return (
    <div className="ac-orderinfo">
      <div>
        <span>Delivery destination</span>
        <p>
          <strong>{order.shippingFullName || 'Customer'}</strong>
          <br />
          {order.shippingAddress || order.address}
          {addressParts.length > 0 && (
            <>
              <br />
              {addressParts.join(', ')}
            </>
          )}
          {order.shippingMobile && (
            <>
              <br />
              {order.shippingMobile}
            </>
          )}
        </p>
      </div>

      <div>
        <span>Payment & Refund Terms</span>
        <p>
          <strong>
            {isCod
              ? 'Cash on Delivery (COD)'
              : refundMethod === 'vault_credit'
              ? 'Atelier Vault Credit'
              : order.paymentMethod || 'Original Payment Source'}
          </strong>
          <br />
          <span className="text-xs text-[#707776]">
            {isCod
              ? 'No payment collected. No refund will be initiated.'
              : refundMethod === 'vault_credit'
              ? 'Instant credit added to your Atelier wallet balance'
              : 'Reversible within 2–5 business days to your source payment method'}
          </span>
        </p>
      </div>

      <div>
        <span>Total Refundable Sum</span>
        <p>
          <strong className="text-base text-[#123B3A]">
            ₹{formatPrice(displayRefund)}
          </strong>
          <br />
          <span className="text-xs text-[#707776]">
            {selectedCount != null ? selectedCount : (order.items?.length || 0)} of {order.items?.length || 0} product(s) selected
          </span>
        </p>
      </div>

      <div>
        <span>Return & Cancellation Time</span>
        <p>
          <strong className="text-xs text-[#2E7D32] flex items-center gap-1">
            <FiShield className="text-xs" />
            7-Day Return Window Active
          </strong>
          <span className="text-xs text-[#707776]">
            {returnCountdown?.days || 0}d {pad(returnCountdown?.hours || 0)}h remaining for returns
            <br />
            Pre-dispatch: {pad(cancelCountdown?.hours || 0)}h {pad(cancelCountdown?.minutes || 0)}m remaining
          </span>
        </p>
      </div>
    </div>
  );
}
