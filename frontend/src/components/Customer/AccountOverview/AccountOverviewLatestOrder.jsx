import React from 'react';
import { SmartImage, ORDER_STATUS_LABEL } from '../Profile/AccountShared';
import { imgUrl } from '../../../services/auth/api';

export default function AccountOverviewLatestOrder({ recent, onGoTab, onTrackPackage }) {
  if (!recent) {
    return (
      <section className="ac-card">
        <header className="ac-card__head">
          <h3 className="font-headline-md">Latest order</h3>
          <button
            type="button"
            className="sx-linkbtn font-label-caps"
            onClick={() => onGoTab && onGoTab('orders')}
          >
            View all orders
          </button>
        </header>

        <div className="p-8 text-center text-on-surface-variant flex flex-col items-center justify-center gap-2">
          <p className="font-body-md text-sm">No recent orders placed yet.</p>
        </div>
      </section>
    );
  }

  const firstItem = recent.items && recent.items.length > 0 ? recent.items[0] : null;
  const itemName = firstItem?.name || firstItem?.title || 'Timepiece';
  const itemImage = imgUrl(firstItem?.imageUrl || firstItem?.image);
  const numericOrderId = recent.id != null ? recent.id : (recent.orderNumber ? String(recent.orderNumber).replace(/^AMH-?/i, '') : '');
  const displayOrderNum = recent.orderNumber || (recent.id ? `AMH-${recent.id}` : '');
  const orderDate = recent.orderDate || recent.date || '';

  return (
    <section className="ac-card">
      <header className="ac-card__head">
        <h3 className="font-headline-md">Latest order</h3>
        <button
          type="button"
          className="sx-linkbtn font-label-caps"
          onClick={() => onGoTab && onGoTab('orders')}
        >
          View all orders
        </button>
      </header>

      <div className="ac-mini">
        <SmartImage
          className="ac-mini__img"
          src={itemImage}
          alt={itemName}
        />

        <div className="ac-mini__copy">
          <strong className="font-title-editorial">
            {itemName}
            {recent.items && recent.items.length > 1 ? ` + ${recent.items.length - 1} more` : ''}
          </strong>
          <span>
            Order {displayOrderNum}{orderDate ? ` · placed ${orderDate}` : ''}
          </span>
          <span className={`ac-badge ac-badge--${recent.status}`}>
            {ORDER_STATUS_LABEL[recent.status] || recent.status}
          </span>
        </div>

        <button
          type="button"
          className="sx-btn sx-btn--line sx-btn--sm"
          onClick={() => onTrackPackage && onTrackPackage(numericOrderId)}
        >
          {recent.status === 'completed' || recent.status === 'delivered' ? 'Order details' : 'Track order'}
        </button>
      </div>
    </section>
  );
}
