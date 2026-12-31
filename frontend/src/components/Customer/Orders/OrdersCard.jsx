import React from 'react';
import OrdersItemRow from './OrdersItemRow';
import { Ico, formatPrice, ORDER_STATUS_LABEL } from '../Profile/AccountShared';

export default function OrdersCard({
  order,
  onProductClick,
  onTrackPackage,
  onOpenReturnModal,
  onOpenRefundStatus,
  onOpenReturnDetails,
  onRateReview,
  onCancelOrder,
  onOpenCancelDetails,
  onBuyAgain,
}) {
  const orderId = order.orderNumber || (order.id ? `AMH-${order.id}` : '—');
  const orderDate = order.orderDate || order.date || '—';
  const totalAmount = order.totalAmount != null ? Number(order.totalAmount) : (order.total != null ? Number(order.total) : 0);
  const shipToName = order.shippingFullName || order.shipping?.fullName || order.shipTo || order.userName || 'Customer';
  const items = Array.isArray(order.items) ? order.items : [];
  const statusKey = (order.status || '').toLowerCase();

  return (
    <article className="ac-order" key={orderId}>
      <header className="ac-order__head">
        <div>
          <span>Order placed</span>
          <strong>{orderDate}</strong>
        </div>

        <div>
          <span className="font-label-caps">Total</span>
          <strong className="font-numeric-price text-[15px] font-bold">₹{formatPrice(totalAmount)}</strong>
        </div>

        <div>
          <span className="font-label-caps">Ship to</span>
          <strong>{shipToName}</strong>
        </div>

        <div className="ac-order__id flex flex-col items-end">
          <span className="font-label-caps">Order</span>
          <div className="flex items-center gap-2 mt-0.5">
            <strong className="font-numeric-stat">#{orderId}</strong>
            <span className={`ac-badge ac-badge--${statusKey === 'completed' ? 'completed' : statusKey}`}>
              {ORDER_STATUS_LABEL[statusKey] || order.status}
            </span>
          </div>
        </div>
      </header>

      <div className="ac-order__body">
        {items.map((it) => (
          <OrdersItemRow
            key={it.productId || it.pid || it.id}
            item={it}
            orderStatus={order.status}
            order={order}
            onProductClick={onProductClick}
            onTrackPackage={onTrackPackage}
            onOpenReturnModal={onOpenReturnModal}
            onOpenRefundStatus={onOpenRefundStatus}
            onOpenReturnDetails={onOpenReturnDetails}
            onOpenCancelDetails={onOpenCancelDetails}
            onRateReview={onRateReview}
            onBuyAgain={onBuyAgain}
          />
        ))}
      </div>

      {/* Transit / Unfulfilled: Allow Cancellation before dispatch */}
      {(order.status === 'transit' || order.backendStatus === 'PENDING' || order.backendStatus === 'CONFIRMED') && (
        <footer className="ac-order__foot flex items-center justify-between">
          <span className="text-xs text-[#707776]">
            Order placed · You can cancel before dispatch
          </span>
          {onCancelOrder && (
            <button
              type="button"
              className="sx-linkbtn text-[#B3261E] hover:underline font-semibold"
              onClick={() => onCancelOrder(order)}
            >
              Cancel order
            </button>
          )}
        </footer>
      )}

      {(order.status === 'delivered' || order.status === 'completed') && (
        <footer className="ac-order__foot flex items-center justify-between">
          <span className="text-xs text-[#707776]">
            Delivered · Eligible for return within 7 days
          </span>
          <button
            type="button"
            className="sx-linkbtn"
            onClick={() => onOpenReturnModal && onOpenReturnModal(order)}
          >
            Return order
          </button>
        </footer>
      )}

      {order.status === 'returned' && (
        <footer className="ac-order__foot flex flex-wrap items-center justify-between gap-3 bg-[#FBF9F4] p-3 rounded-b-xl border-t border-[#E7E1D2]">
          <div className="flex items-center gap-2 text-xs text-[#2E7D32] font-semibold">
            <Ico name="check" size={16} />
            <span>
              Return completed · Refund of ₹{formatPrice(order.refundAmount || order.total)} processed
            </span>
          </div>
        </footer>
      )}

      {order.status === 'cancelled' && (
        <footer className="ac-order__foot flex flex-wrap items-center justify-between gap-3 bg-[#FFFBFB] p-3 rounded-b-xl border-t border-[#FCDAD7]">
          <div className="flex items-center gap-2 text-xs text-[#B3261E] font-semibold">
            <Ico name="close" size={16} />
            <span>Order Cancelled</span>
          </div>
          <button
            type="button"
            className="sx-linkbtn text-xs text-[#123B3A] font-semibold hover:underline"
            onClick={() => onOpenCancelDetails ? onOpenCancelDetails(order) : (onCancelOrder && onCancelOrder(order))}
          >
            View cancellation & refund status
          </button>
        </footer>
      )}
    </article>
  );
}
