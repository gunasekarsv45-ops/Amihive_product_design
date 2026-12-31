import React from 'react';

export default function ReturnOrderMetaStrip({ order, isReturnStatusView }) {
  const getBadgeClass = () => {
    if (isReturnStatusView) {
      return order.backendStatus === 'REFUNDED'
        ? 'ac-badge--delivered'
        : 'ac-badge--transit';
    }
    return 'ac-badge--delivered';
  };

  const getBadgeLabel = () => {
    if (isReturnStatusView) {
      if (order.backendStatus === 'REFUNDED') return 'Refund Credited';
      if (order.backendStatus === 'RETURN_APPROVED') return 'Pickup Scheduled';
      return 'Return in progress';
    }
    return 'Eligible for return';
  };

  return (
    <div className="ac-order__head">
      <div>
        <span>Order ID</span>
        <strong>{order.id}</strong>
      </div>
      <div>
        <span>Return ID</span>
        <strong>{order.returnId}</strong>
      </div>
      <div>
        <span>Estimated Pickup</span>
        <strong>{order.pickupDate}</strong>
      </div>
      <div className="ac-order__id">
        <span className={`ac-badge ${getBadgeClass()}`}>
          {getBadgeLabel()}
        </span>
      </div>
    </div>
  );
}
