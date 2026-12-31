import React from 'react';
import { Ico } from '../Profile/AccountShared';

export default function CouponsCard({ coupon, onCopy }) {
  return (
    <article className="ac-coupon">
      <span className="ac-coupon__icon">
        <Ico name="percent" size={20} />
      </span>

      <div className="ac-coupon__copy">
        <strong>{coupon.title}</strong>
        <p>{coupon.text}</p>
        <em>{coupon.expiry}</em>
      </div>

      <button
        type="button"
        className="ac-coupon__code"
        onClick={() => onCopy && onCopy(coupon.code)}
      >
        {coupon.code}
        <span>Tap to copy</span>
      </button>
    </article>
  );
}
