import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import TrackOrderSkeleton from '../skeletons/TrackOrderSkeleton';
import { useToast } from '../Profile/AccountShared';
import orderService, { normalizeOrder } from '../../../services/Customer/orderService';
import api, { imgUrl } from '../../../services/auth/api';
import homeService from '../../../services/Customer/homeService';
import { useCountdown, pad, formatRemaining } from '../../../hooks/useCountdown';

import { CANCEL_REASONS } from './CancelOrderShared';
import CancelOrderBreadcrumb from './CancelOrderBreadcrumb';
import CancelOrderEmptyState from './CancelOrderEmptyState';
import CancelOrderMetaStrip from './CancelOrderMetaStrip';
import CancelOrderInfoCards from './CancelOrderInfoCards';
import CancelOrderStatusView from './CancelOrderStatusView';
import CancelOrderRequestForm from './CancelOrderRequestForm';
import CancelOrderActionButtons from './CancelOrderActionButtons';
import CancelOrderRecommendations from './CancelOrderRecommendations';

export default function CancelOrderPageContent({ orderId: propOrderId }) {
  const navigate = useNavigate();
  const { orderId: paramOrderId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const modeParam = searchParams.get('mode'); // 'status' or 'request'
  const tabParam = searchParams.get('tab') || 'cancel'; // 'cancel' or 'refund'

  const [toastNode, showToast] = useToast();

  const activeId = propOrderId || paramOrderId;
  // Parse numeric order id (handle e.g. AMH-101 or 101)
  const lookupId = useMemo(() => {
    if (!activeId) return null;
    if (!isNaN(activeId)) return Number(activeId);
    const stripped = String(activeId).replace(/^AMH-?/i, '');
    return !isNaN(stripped) ? Number(stripped) : stripped;
  }, [activeId]);

  const [liveOrder, setLiveOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  // Form state
  const [selectedItems, setSelectedItems] = useState(() => new Set());
  const [selectedReason, setSelectedReason] = useState(CANCEL_REASONS[0]);
  const [additionalComments, setAdditionalComments] = useState('');
  const [refundMethod, setRefundMethod] = useState('original'); // 'original' or 'vault_credit'
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Status view active sub-tab: 'cancel' or 'refund'
  const [activeTab, setActiveTab] = useState(tabParam === 'refund' ? 'refund' : 'cancel');

  useEffect(() => {
    if (tabParam === 'refund') {
      setActiveTab('refund');
    } else if (tabParam === 'cancel') {
      setActiveTab('cancel');
    }
  }, [tabParam]);

  // Recommendations and wishlist loaded from backend
  const [recommendations, setRecommendations] = useState([]);
  const [wishlist, setWishlist] = useState({});
  const recoScrollerRef = useRef(null);

  const scrollReco = (direction) => {
    if (recoScrollerRef.current) {
      const scrollDist = direction === 'left' ? -280 : 280;
      recoScrollerRef.current.scrollBy({
        left: scrollDist,
        behavior: 'smooth',
      });
    }
  };

  /**
   * Fetch order on mount or lookupId change
   */
  const fetchOrder = useCallback(() => {
    if (!lookupId && !activeId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    const targetId = lookupId || activeId;

    orderService
      .getOrderById(targetId)
      .then((rawOrder) => {
        const norm = normalizeOrder(rawOrder);
        setLiveOrder(norm);
      })
      .catch((err) => {
        // Fallback to activeId if different
        if (targetId !== activeId && activeId) {
          orderService
            .getOrderById(activeId)
            .then((rawOrder) => {
              const norm = normalizeOrder(rawOrder);
              setLiveOrder(norm);
            })
            .catch((e) => {
              handleFetchError(e);
            })
            .finally(() => {
              setLoading(false);
            });
          return;
        }
        handleFetchError(err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [lookupId, activeId]);

  const handleFetchError = (err) => {
    if (err?.status === 401 || err?.raw?.response?.status === 401) {
      showToast('Authentication required. Please log in.');
      navigate('/login');
      return;
    }
    const msg = err?.message || 'Order not found or does not belong to this user.';
    setErrorMessage(msg);
  };

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    fetchOrder();
  }, [fetchOrder]);

  // Load recommended products
  useEffect(() => {
    api
      .get('/home/recommended', { params: { limit: 8 } })
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
          ? data.data
          : [];
        const mapped = list.map((item) => ({
          id: item.id,
          name: item.name,
          brand: item.brand,
          rating: item.rating || 0,
          reviews: item.reviewCount || 0,
          price: item.price,
          mrp: item.mrp,
          badge: item.discountPercent ? `${item.discountPercent}% OFF` : null,
          badgeColor: item.discountPercent ? '#B3261E' : undefined,
          images:
            Array.isArray(item.images) && item.images.length > 0
              ? item.images.map((u) => imgUrl(u))
              : item.imageUrl
              ? [imgUrl(item.imageUrl)]
              : [],
        }));
        setRecommendations(mapped);
      })
      .catch(() => {});
  }, []);

  const rawStatus = String(liveOrder?.backendStatus || liveOrder?.status || '').toUpperCase();
  const isOrderCancelled = ['CANCELLED', 'CANCELED'].includes(rawStatus) || liveOrder?.status === 'cancelled';

  // Determine if we should show Status View (read-only tracking) vs Request Form
  const isCancelledView = useMemo(() => {
    if (isSubmitted) return true;
    if (modeParam === 'status') return true;
    if (isOrderCancelled) return true;
    return false;
  }, [isSubmitted, modeParam, isOrderCancelled]);

  const order = useMemo(() => {
    if (liveOrder) {
      const itemsList = (liveOrder.items || []).map((it) => ({
        id: it.productId || it.pid || it.id,
        productId: it.productId || it.pid || it.id,
        name: it.productName || it.name || 'Product',
        subtitle: it.variant || it.sku || it.sub || '',
        qty: it.quantity ?? it.qty ?? 1,
        price: it.price ?? 0,
        image: it.imageUrl || it.image,
      }));

      const cleanNum = liveOrder.orderNumber || (liveOrder.id ? `AMH-${liveOrder.id}` : `AMH-${lookupId}`);
      const cleanCancelId = `CNCL-${String(cleanNum).replace(/[^a-zA-Z0-9]/g, '')}`;
      const totalVal = liveOrder.totalAmount != null ? liveOrder.totalAmount : (liveOrder.total || 0);

      return {
        id: cleanNum,
        orderNumber: cleanNum,
        cancelId: cleanCancelId,
        placedOn: liveOrder.orderDate || liveOrder.date || 'Recent',
        rawOrderDate: liveOrder.rawOrderDate || liveOrder.orderDate || liveOrder.date,
        status: liveOrder.status,
        backendStatus: liveOrder.backendStatus,
        shippingFullName: liveOrder.shippingFullName || liveOrder.shipTo || 'Customer',
        address: liveOrder.address || 'Standard Delivery Address',
        shippingAddress: liveOrder.shippingAddress,
        shippingCity: liveOrder.shippingCity,
        shippingState: liveOrder.shippingState,
        shippingPincode: liveOrder.shippingPincode,
        shippingMobile: liveOrder.shippingMobile,
        paymentMethod: liveOrder.paymentMethod,
        items: itemsList,
        total: totalVal,
        subtotal: liveOrder.subtotal != null ? liveOrder.subtotal : totalVal,
        deliveryCharge: liveOrder.deliveryCharge || 0,
        discountAmount: liveOrder.discountAmount || 0,
        refundAmount: totalVal,
      };
    }

    return {
      id: lookupId ? `AMH-${lookupId}` : '',
      orderNumber: lookupId ? `AMH-${lookupId}` : '',
      cancelId: lookupId ? `CNCL-${lookupId}` : '',
      placedOn: '',
      status: 'pending',
      backendStatus: 'PENDING',
      shippingFullName: '',
      address: '',
      paymentMethod: '',
      items: [],
      total: 0,
      refundAmount: 0,
    };
  }, [liveOrder, lookupId]);

  // Initialize selectedItems with all products once order loads
  useEffect(() => {
    if (order.items && order.items.length > 0) {
      setSelectedItems(new Set(order.items.map((it) => it.id)));
    }
  }, [order.items]);

  // Toggle single item selection
  const toggleItemSelection = useCallback((itemId) => {
    setSelectedItems((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  }, []);

  // Toggle select all products
  const toggleSelectAll = useCallback(() => {
    if (order.items && selectedItems.size === order.items.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set((order.items || []).map((it) => it.id)));
    }
  }, [order.items, selectedItems.size]);

  // Dynamically calculate refund sum based on selected products
  const calculatedRefund = useMemo(() => {
    if (!order.items || order.items.length === 0) return 0;
    if (selectedItems.size === order.items.length) {
      return order.total;
    }
    return order.items
      .filter((it) => selectedItems.has(it.id))
      .reduce((sum, it) => sum + (it.price * it.qty), 0);
  }, [order.items, order.total, selectedItems]);

  // Compute remaining time countdowns for return & cancellation
  const orderTimestamp = useMemo(() => {
    const rawD = order.rawOrderDate;
    const parsed = rawD ? new Date(rawD).getTime() : NaN;
    if (!isNaN(parsed)) return parsed;
    return Date.now() - 2 * 3600 * 1000;
  }, [order.rawOrderDate]);

  // 24-hour pre-dispatch cancellation deadline
  const cancelDeadline = useMemo(() => {
    return new Date(orderTimestamp + 24 * 3600 * 1000);
  }, [orderTimestamp]);

  // 7-day return eligibility deadline
  const returnDeadline = useMemo(() => {
    return new Date(orderTimestamp + 7 * 24 * 3600 * 1000);
  }, [orderTimestamp]);

  const cancelCountdown = useCountdown(cancelDeadline);
  const returnCountdown = useCountdown(returnDeadline);

  const currentCancelStepIndex = useMemo(() => {
    const bStatus = String(order.backendStatus || '').toUpperCase();
    if (bStatus === 'REFUNDED') return 3;
    if (bStatus === 'REFUND_PROCESSING') return 2;
    if (isOrderCancelled || isSubmitted) return 1;
    return 0;
  }, [order.backendStatus, isOrderCancelled, isSubmitted]);

  // Submit Order Cancellation
  const handleSubmitCancel = () => {
    if (selectedItems.size === 0) {
      showToast('Please select at least one product to cancel.');
      return;
    }
    if (!selectedReason) {
      showToast('Please select a reason for cancellation.');
      return;
    }

    setIsSubmitting(true);
    const targetOid = lookupId || order.id;
    const payload = {
      reason: selectedReason,
      notes: additionalComments.trim() || undefined,
      refundMethod,
      selectedItemIds: Array.from(selectedItems),
      refundAmount: calculatedRefund,
    };

    orderService
      .cancelOrder(targetOid, payload)
      .then(() => {
        setIsSubmitted(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast(`Order was cancelled successfully. ₹${calculatedRefund} refund initiated.`);
        fetchOrder();
      })
      .catch((err) => {
        showToast(err?.message || 'Could not cancel order. It may have already been dispatched.');
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const handleWishlistToggle = (id, name) => {
    const isWish = Boolean(wishlist[id]);
    if (!isWish) {
      homeService
        .addToWishlist(id)
        .then(() => {
          setWishlist((prev) => ({ ...prev, [id]: true }));
          showToast(`Saved "${name}" to Wishlist.`);
        })
        .catch((err) => {
          showToast(err?.message || 'Failed to update wishlist.');
        });
    } else {
      homeService
        .removeFromWishlist(id)
        .then(() => {
          setWishlist((prev) => ({ ...prev, [id]: false }));
          showToast(`Removed "${name}" from Wishlist.`);
        })
        .catch((err) => {
          showToast(err?.message || 'Failed to update wishlist.');
        });
    }
  };

  const handleAddToCart = (productName, productId) => {
    homeService
      .addToCart({ productId, quantity: 1 })
      .then(() => {
        showToast(`Added "${productName}" to shopping bag.`);
      })
      .catch((err) => {
        showToast(err?.message || `Failed to add "${productName}" to bag.`);
      });
  };

  const handleDownloadSlip = () => {
    showToast(`Downloading cancellation acknowledgement for ${order.id}...`);
  };

  if (loading) {
    return <TrackOrderSkeleton />;
  }

  return (
    <>
      <main className="w-full flex-1 pt-[82px] sm:pt-[88px] pb-16">
        <div className="sx-wrap">
          <CancelOrderBreadcrumb
            orderId={order.id}
            lookupId={lookupId}
            isCancelledView={isCancelledView}
          />

          {!liveOrder ? (
            <CancelOrderEmptyState
              errorMessage={errorMessage}
              lookupId={lookupId}
            />
          ) : (
            <div
              className="ac-panel pb-12 pb-[var(--section-y,48px)]"
            >
              <div className="ac-panelhead">
                <h1>
                  {isCancelledView
                    ? 'Order Cancellation & Refund'
                    : 'Cancel Order'}
                </h1>
                <p>
                  Order {order.id} · Placed on {order.placedOn}
                </p>
              </div>

              <div className="ac-order">
                <CancelOrderMetaStrip
                  order={order}
                  isCancelledView={isCancelledView}
                  cancelCountdown={cancelCountdown}
                  returnCountdown={returnCountdown}
                />

                <CancelOrderInfoCards
                  order={order}
                  refundMethod={refundMethod}
                  calculatedRefund={calculatedRefund}
                  selectedCount={selectedItems.size}
                  cancelCountdown={cancelCountdown}
                  returnCountdown={returnCountdown}
                />

                <div className="ac-order__body">
                  {isCancelledView ? (
                    <CancelOrderStatusView
                      order={order}
                      activeTab={activeTab}
                      setActiveTab={setActiveTab}
                      setSearchParams={setSearchParams}
                      currentCancelStepIndex={currentCancelStepIndex}
                      handleAddToCart={handleAddToCart}
                      navigate={navigate}
                    />
                  ) : (
                    <CancelOrderRequestForm
                      order={order}
                      selectedItems={selectedItems}
                      toggleItemSelection={toggleItemSelection}
                      toggleSelectAll={toggleSelectAll}
                      selectedReason={selectedReason}
                      setSelectedReason={setSelectedReason}
                      additionalComments={additionalComments}
                      setAdditionalComments={setAdditionalComments}
                      refundMethod={refundMethod}
                      setRefundMethod={setRefundMethod}
                      calculatedRefund={calculatedRefund}
                      cancelCountdown={cancelCountdown}
                      returnCountdown={returnCountdown}
                    />
                  )}
                </div>

                <CancelOrderActionButtons
                  isCancelledView={isCancelledView}
                  order={order}
                  lookupId={lookupId}
                  selectedItems={selectedItems}
                  isSubmitting={isSubmitting}
                  handleSubmitCancel={handleSubmitCancel}
                  handleDownloadSlip={handleDownloadSlip}
                  navigate={navigate}
                />
              </div>
            </div>
          )}

          <CancelOrderRecommendations
            recommendations={recommendations}
            wishlist={wishlist}
            recoScrollerRef={recoScrollerRef}
            scrollReco={scrollReco}
            handleWishlistToggle={handleWishlistToggle}
            handleAddToCart={handleAddToCart}
            navigate={navigate}
          />
        </div>
      </main>
      {toastNode}
    </>
  );
}
