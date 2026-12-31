import React from 'react';
import { FiClock } from 'react-icons/fi';
import { pad } from '../../../hooks/useCountdown';

export default function CancelOrderMetaStrip({
  order,
  isCancelledView,
  cancelCountdown,
  returnCountdown,
}) {
  const getBadgeClass = () => {
    if (isCancelledView) {
      return 'ac-badge--cancelled';
    }
    return 'ac-badge--transit';
  };

  const getBadgeLabel = () => {
    if (isCancelledView) {
      if (order.backendStatus === 'REFUNDED') return 'Refund Credited';
      return 'Order Cancelled';
    }
    return 'Eligible for Cancellation';
  };

  return (
    <div className="ac-order__head">
      <div>
        <span>Order ID</span>
        <strong>{order.id}</strong>
      </div>
      <div>
        <span>Cancellation Ref</span>
        <strong>{order.cancelId || `CNCL-${String(order.id).replace(/^AMH-?/i, '')}`}</strong>
      </div>
      <div>
        <span>Order Date</span>
        <strong>{order.placedOn}</strong>
      </div>
      <div>
        <span>Eligible Return Window</span>
        <strong className="flex items-center gap-1.5 text-[#123B3A]">
          <FiClock className="text-xs text-[#FF8F00] shrink-0" />
          <span className="font-mono text-xs">
            {returnCountdown?.days != null
              ? `${returnCountdown.days}d ${pad(returnCountdown.hours)}h remaining`
              : '7-Day Return Policy'}
          </span>
        </strong>
      </div>
      <div className="ac-order__id">
        <span className={`ac-badge ${getBadgeClass()}`}>
          {getBadgeLabel()}
        </span>
      </div>
    </div>
  );
}
