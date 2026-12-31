import React from 'react';
import CouponsCard from './CouponsCard';

export default function CouponsList({ coupons = [], onCopy }) {
  if (coupons.length === 0) {
    return <p className="ac-note">No coupons currently available.</p>;
  }

  return (
    <div className="ac-coupons">
      {coupons.map((c) => (
        <CouponsCard key={c.code} coupon={c} onCopy={onCopy} />
      ))}
    </div>
  );
}
