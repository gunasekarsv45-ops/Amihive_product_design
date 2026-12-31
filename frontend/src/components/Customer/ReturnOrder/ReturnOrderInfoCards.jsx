import React from 'react';

export default function ReturnOrderInfoCards({ order, refundMethod }) {
  const addressParts = [
    order.shippingCity,
    order.shippingState,
    order.shippingPincode,
  ].filter(Boolean);

  return (
    <div className="ac-orderinfo">
      <div>
        <span>Pickup address</span>
        <p>
          <strong>{order.shippingFullName}</strong>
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
        <span>Refund destination</span>
        <p>
          <strong>
            {refundMethod === 'vault_credit'
              ? 'Atelier Vault Credit'
              : order.refundMode}
          </strong>
          <br />
          <span className="text-xs text-[#707776]">
            {refundMethod === 'vault_credit'
              ? 'Immediate credit upon pickup scan'
              : 'Credited directly to source payment account'}
          </span>
        </p>
      </div>

      <div>
        <span>Reverse courier</span>
        <p>
          <strong>{order.courier}</strong>
          <br />
          <span className="text-xs text-[#707776]">
            AWB: {order.awb} · Insured Transit
          </span>
        </p>
      </div>
    </div>
  );
}
