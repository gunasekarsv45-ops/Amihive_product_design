import React from 'react';
import { SmartImage, img, formatPrice } from '../Profile/AccountShared';

export default function OrdersItemRow({
  item,
  orderStatus,
  order,
  onProductClick,
  onTrackPackage,
  onOpenReturnModal,
  onOpenRefundStatus,
  onOpenReturnDetails,
  onOpenCancelDetails,
  onRateReview,
  onBuyAgain,
}) {
  const productId = item.productId || item.pid || item.id;
  const productName = item.productName || item.name || 'Product';
  const itemImg = item.imageUrl || (item.image ? img(item.image, 240) : '');
  const itemVariant = item.variant || item.sub || '';
  const itemQty = item.quantity ?? item.qty ?? 1;
  const itemPrice = item.price ?? 0;

  return (
    <div className="ac-item" key={productId}>
      <SmartImage className="ac-item__img" src={itemImg} alt={productName} />

      <div className="ac-item__copy">
        <button
          type="button"
          className="ac-item__name font-title-editorial"
          onClick={() => onProductClick && onProductClick(productId)}
        >
          {productName}
        </button>
        {itemVariant && <span className="font-body-sm">{itemVariant}</span>}
        <span>
          Qty {itemQty} · <span className="font-numeric-price text-[14px] font-bold">₹{formatPrice(itemPrice)}</span>
        </span>
      </div>

      <div className="ac-item__actions">
        {orderStatus === 'transit' && (
          <button
            type="button"
            className="sx-btn sx-btn--signal sx-btn--sm font-label-caps"
            onClick={() => onTrackPackage && onTrackPackage(order)}
          >
            Track order
          </button>
        )}

        {(orderStatus === 'delivered' || orderStatus === 'completed') && (
          <>
            <button
              type="button"
              className="sx-btn sx-btn--ink sx-btn--sm"
              onClick={() => (onBuyAgain ? onBuyAgain(item) : (onProductClick && onProductClick(productId)))}
            >
              Buy it again
            </button>
            <button
              type="button"
              className="sx-btn sx-btn--signal sx-btn--sm font-label-caps"
              onClick={() => onTrackPackage && onTrackPackage(order)}
            >
              Order details
            </button>
            <button
              type="button"
              className="sx-btn sx-btn--ghost sx-btn--sm"
              onClick={() => onRateReview && onRateReview(item, order)}
            >
              Rate & review
            </button>
          </>
        )}

        {orderStatus === 'returned' && (
          <>
            <button
              type="button"
              className="sx-btn sx-btn--ok sx-btn--sm font-label-caps"
              onClick={() => onOpenRefundStatus && onOpenRefundStatus(order)}
            >
              View refund status
            </button>
            <button
              type="button"
              className="sx-btn sx-btn--ghost sx-btn--sm"
              onClick={() => onOpenReturnDetails && onOpenReturnDetails(order)}
            >
              View return
            </button>
            <button
              type="button"
              className="sx-btn sx-btn--ink sx-btn--sm"
              onClick={() => (onBuyAgain ? onBuyAgain(item) : (onProductClick && onProductClick(productId)))}
            >
              Buy it again
            </button>
          </>
        )}

        {orderStatus === 'cancelled' && (
          <>
            <button
              type="button"
              className="sx-btn sx-btn--ghost sx-btn--sm"
              onClick={() => onOpenCancelDetails ? onOpenCancelDetails(order) : (onTrackPackage && onTrackPackage(order))}
            >
              Cancellation details
            </button>
            <button
              type="button"
              className="sx-btn sx-btn--ink sx-btn--sm"
              onClick={() => (onBuyAgain ? onBuyAgain(item) : (onProductClick && onProductClick(productId)))}
            >
              Buy it again
            </button>
          </>
        )}
      </div>
    </div>
  );
}
