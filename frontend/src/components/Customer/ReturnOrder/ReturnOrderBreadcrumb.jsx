import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function ReturnOrderBreadcrumb({ orderId, lookupId, isReturnStatusView }) {
  const navigate = useNavigate();

  return (
    <nav
      className="sx-crumb py-[6px] pb-[14px]"
      aria-label="Breadcrumb"
    >
      <button type="button" onClick={() => navigate('/home')}>
        Home
      </button>
      <span>/</span>
      <button
        type="button"
        onClick={() => navigate('/profile?tab=orders')}
      >
        My orders
      </button>
      <span>/</span>
      <button
        type="button"
        onClick={() => navigate(`/track/${lookupId || orderId}`)}
      >
        {orderId}
      </button>
      <span>/</span>
      <strong>
        {isReturnStatusView ? 'Return & Refund Status' : 'Return Order'}
      </strong>
    </nav>
  );
}
