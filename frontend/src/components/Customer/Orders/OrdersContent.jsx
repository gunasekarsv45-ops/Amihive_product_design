import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PanelHead } from '../Profile/AccountShared';
import OrdersFilterTabs from './OrdersFilterTabs';
import OrdersEmptyState from './OrdersEmptyState';
import OrdersCard from './OrdersCard';
import OrdersReturnModal, { RETURN_REASONS } from './OrdersReturnModal';
import OrdersRefundModal from './OrdersRefundModal';
import orderService, { normalizeOrder } from '../../../services/Customer/orderService';
import cartService from '../../../services/Customer/cartService';

export default function OrdersContent({ orders, toast, onNavigate }) {
  const navigate = useNavigate();
  const [orderList, setOrderList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  // Modals state
  const [activeReturnModal, setActiveReturnModal] = useState(null);
  const [selectedReason, setSelectedReason] = useState(RETURN_REASONS[0]);
  const [returnNotes, setReturnNotes] = useState('');
  const [isSubmittingReturn, setIsSubmittingReturn] = useState(false);

  const [activeRefundModal, setActiveRefundModal] = useState(null);
  const [refundModalTab, setRefundModalTab] = useState('refund'); // 'refund' | 'return'

  /**
   * Fetch Orders via Axios GET /api/orders
   * Uses .then(), .catch(), .finally()
   */
  const fetchOrders = useCallback((signal) => {
    setLoading(true);
    orderService
      .getOrders({ signal })
      .then((data) => {
        const rawList = Array.isArray(data)
          ? data
          : Array.isArray(data?.orders)
          ? data.orders
          : Array.isArray(data?.content)
          ? data.content
          : [];
        const normalized = rawList.map(normalizeOrder).filter(Boolean);
        setOrderList(normalized);
      })
      .catch((err) => {
        if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED' || err?.message === 'canceled' || err?.name === 'AbortError') return;
        // If 401 unauthenticated, redirect or notify
        if (err?.status === 401 || err?.raw?.response?.status === 401) {
          if (toast) toast('Session expired. Please log in again.');
          return;
        }
        if (toast) {
          toast(err?.message || 'Failed to fetch your orders.');
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [toast]);

  // Sync external orders or fetch on mount
  useEffect(() => {
    if (Array.isArray(orders) && orders.length > 0) {
      setOrderList(orders.map(normalizeOrder).filter(Boolean));
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    fetchOrders(controller.signal);

    const onOrdersChanged = () => fetchOrders();
    window.addEventListener('amihive:orders-changed', onOrdersChanged);

    return () => {
      controller.abort();
      window.removeEventListener('amihive:orders-changed', onOrdersChanged);
    };
  }, [orders, fetchOrders]);

  // Filter orders according to selected tab
  const list = orderList.filter((o) => {
    if (filter === 'all') return true;
    if (filter === 'delivered' || filter === 'completed') {
      return o.status === 'delivered' || o.status === 'completed';
    }
    return o.status === filter;
  });

  const handleProductClick = (pid) => {
    if (onNavigate) {
      onNavigate(`/product/${pid}`);
    } else {
      window.location.href = `/product/${pid}`;
    }
  };

  /**
   * Redirect to Track Order page (/track/{orderId})
   */
  const handleTrackPackage = (order) => {
    const oid = order?.id != null ? order.id : (order?.orderNumber ? String(order.orderNumber).replace(/^AMH-?/i, '') : order);
    const targetUrl = oid ? `/track/${oid}` : '/track';
    if (onNavigate) {
      onNavigate(targetUrl);
    } else {
      navigate(targetUrl);
    }
  };

  /**
   * Navigate to dedicated Cancel Order page (/cancel/{orderId})
   */
  const handleCancelOrder = (order) => {
    const oid = order?.id != null ? order.id : (order?.orderNumber ? String(order.orderNumber).replace(/^AMH-?/i, '') : order);
    const targetUrl = oid ? `/cancel/${oid}` : '/cancel';
    if (onNavigate) {
      onNavigate(targetUrl);
    } else {
      navigate(targetUrl);
    }
  };

  /**
   * View Cancellation Details & Refund status in full page (/cancel/{orderId}?mode=status)
   */
  const handleOpenCancelDetails = (order) => {
    const oid = order?.id != null ? order.id : (order?.orderNumber ? String(order.orderNumber).replace(/^AMH-?/i, '') : order);
    const targetUrl = oid ? `/cancel/${oid}?mode=status` : '/cancel?mode=status';
    if (onNavigate) {
      onNavigate(targetUrl);
    } else {
      navigate(targetUrl);
    }
  };

  const handleOpenReturnModal = (order) => {
    const oid = order?.id != null ? order.id : (order?.orderNumber ? String(order.orderNumber).replace(/^AMH-?/i, '') : order);
    const targetUrl = oid ? `/return/${oid}` : '/return';
    if (onNavigate) {
      onNavigate(targetUrl);
    } else {
      navigate(targetUrl);
    }
  };

  /**
   * Submit Return Request via PUT /api/orders/{orderId}/return
   * Fallback: POST /api/returns
   * Uses .then(), .catch(), .finally()
   */
  const handleConfirmReturn = () => {
    if (!activeReturnModal) return;
    const orderId = activeReturnModal.id;
    const numStr = activeReturnModal.orderNumber || `#${orderId}`;
    const payload = {
      orderId,
      reason: selectedReason,
      notes: returnNotes.trim() || undefined,
    };

    setIsSubmittingReturn(true);

    orderService
      .returnOrder(orderId, payload)
      .then(() => {
        if (toast) {
          toast(`Return request placed for ${numStr}. Free doorstep pickup scheduled!`);
        }
        setActiveReturnModal(null);
        fetchOrders();
      })
      .catch(() => {
        // Fallback: POST /api/returns
        orderService
          .createReturn(payload)
          .then(() => {
            if (toast) {
              toast(`Return request placed for ${numStr}. Free doorstep pickup scheduled!`);
            }
            setActiveReturnModal(null);
            fetchOrders();
          })
          .catch((err) => {
            if (toast) {
              toast(err?.message || 'Failed to submit return request.');
            }
          })
          .finally(() => {
            setIsSubmittingReturn(false);
          });
      })
      .finally(() => {
        setIsSubmittingReturn(false);
      });
  };

  /**
   * View Return / Refund Status in full page (/return/{orderId}?mode=status)
   */
  const handleOpenRefundStatus = (order) => {
    const oid = order?.id != null ? order.id : (order?.orderNumber ? String(order.orderNumber).replace(/^AMH-?/i, '') : order);
    const targetUrl = oid ? `/return/${oid}?mode=status&tab=refund` : '/return?mode=status&tab=refund';
    if (onNavigate) {
      onNavigate(targetUrl);
    } else {
      navigate(targetUrl);
    }
  };

  const handleOpenReturnDetails = (order) => {
    const oid = order?.id != null ? order.id : (order?.orderNumber ? String(order.orderNumber).replace(/^AMH-?/i, '') : order);
    const targetUrl = oid ? `/return/${oid}?mode=status&tab=return` : '/return?mode=status&tab=return';
    if (onNavigate) {
      onNavigate(targetUrl);
    } else {
      navigate(targetUrl);
    }
  };

  /**
   * Buy it again: adds product back to cart via POST /api/cart
   * Uses .then(), .catch(), .finally()
   */
  const handleBuyAgain = (item) => {
    const pid = item?.productId || item?.pid || item?.id;
    if (!pid) return;

    cartService
      .addToCart(pid, 1)
      .then(() => {
        if (toast) {
          toast(`Added "${item.productName || item.name || 'Product'}" to your cart.`);
        }
        window.dispatchEvent(new Event('amihive:cart-changed'));
      })
      .catch((err) => {
        if (toast) {
          toast(err?.message || 'Unable to add item to cart.');
        }
      })
      .finally(() => {
        // cart updated
      });
  };

  const handleRateReview = (item, order) => {
    const oid = order?.id != null ? order.id : (order?.orderNumber ? String(order.orderNumber).replace(/^AMH-?/i, '') : null);
    const pid = item?.productId || item?.pid || item?.id;
    if (oid) {
      const targetUrl = `/track/${oid}?action=review${pid ? `&productId=${pid}` : ''}`;
      if (onNavigate) {
        onNavigate(targetUrl);
      } else {
        navigate(targetUrl);
      }
    } else if (pid) {
      const targetUrl = `/product/${pid}#reviews`;
      if (onNavigate) {
        onNavigate(targetUrl);
      } else {
        navigate(targetUrl);
      }
    }
  };

  return (
    <>
      <PanelHead
        title="My orders"
        text="Track packages, download invoices, return items or buy them again."
      />

      <OrdersFilterTabs
        activeFilter={filter}
        filter={filter}
        onSelectFilter={setFilter}
      />

      {loading && (
        <div className="flex flex-col gap-4 animate-pulse pt-2">
          {[1, 2].map((i) => (
            <div key={i} className="p-5 rounded-2xl bg-white border border-gray-200 flex flex-col gap-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between pb-3 border-b border-gray-100 gap-2">
                <div className="flex items-center gap-3">
                  <div className="h-4 w-28 rounded bg-gray-200" />
                  <div className="h-4 w-24 rounded bg-gray-100" />
                </div>
                <div className="h-6 w-24 rounded-full bg-gray-100" />
              </div>
              <div className="flex items-center gap-4 py-1">
                <div className="w-20 h-20 rounded-xl bg-gray-50 border border-gray-200 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-48 rounded bg-gray-200" />
                  <div className="h-3.5 w-32 rounded bg-gray-100" />
                  <div className="h-4 w-20 rounded bg-gray-100" />
                </div>
              </div>
              <div className="pt-3 border-t border-gray-100 flex justify-end gap-3">
                <div className="h-9 w-28 rounded-lg bg-gray-100" />
                <div className="h-9 w-28 rounded-lg bg-gray-200" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && list.length === 0 && <OrdersEmptyState />}

      {!loading &&
        list.map((order) => (
          <OrdersCard
            key={order.id || order.orderNumber}
            order={order}
            onProductClick={handleProductClick}
            onTrackPackage={handleTrackPackage}
            onOpenReturnModal={handleOpenReturnModal}
            onOpenRefundStatus={handleOpenRefundStatus}
            onOpenReturnDetails={handleOpenReturnDetails}
            onRateReview={handleRateReview}
            onCancelOrder={handleCancelOrder}
            onOpenCancelDetails={handleOpenCancelDetails}
            onBuyAgain={handleBuyAgain}
          />
        ))}

      {/* Return Request Modal */}
      <OrdersReturnModal
        returnOrder={activeReturnModal}
        selectedReason={selectedReason}
        setSelectedReason={setSelectedReason}
        returnNotes={returnNotes}
        setReturnNotes={setReturnNotes}
        onClose={() => setActiveReturnModal(null)}
        onConfirmReturn={handleConfirmReturn}
      />

      {/* Return & Refund Details Modal */}
      <OrdersRefundModal
        activeRefundModal={activeRefundModal}
        refundModalTab={refundModalTab}
        setRefundModalTab={setRefundModalTab}
        onClose={() => setActiveRefundModal(null)}
      />
    </>
  );
}
