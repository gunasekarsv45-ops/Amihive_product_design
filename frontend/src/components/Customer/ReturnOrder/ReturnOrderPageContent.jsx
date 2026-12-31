import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import TrackOrderSkeleton from '../skeletons/TrackOrderSkeleton';
import { useToast } from '../Profile/AccountShared';
import orderService, { normalizeOrder } from '../../../services/Customer/orderService';
import api, { imgUrl } from '../../../services/auth/api';
import homeService from '../../../services/Customer/homeService';

import { RETURN_REASONS } from './ReturnOrderShared';
import ReturnOrderBreadcrumb from './ReturnOrderBreadcrumb';
import ReturnOrderEmptyState from './ReturnOrderEmptyState';
import ReturnOrderMetaStrip from './ReturnOrderMetaStrip';
import ReturnOrderInfoCards from './ReturnOrderInfoCards';
import ReturnOrderStatusView from './ReturnOrderStatusView';
import ReturnOrderRequestForm from './ReturnOrderRequestForm';
import ReturnOrderActionButtons from './ReturnOrderActionButtons';
import ReturnOrderRecommendations from './ReturnOrderRecommendations';

export default function ReturnOrderPageContent({ orderId: propOrderId }) {
  const navigate = useNavigate();
  const { orderId: paramOrderId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const modeParam = searchParams.get('mode'); // 'status' or 'request'
  const tabParam = searchParams.get('tab') || 'return'; // 'return' or 'refund'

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
  const [returnStatus, setReturnStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  // Return request form state
  const [selectedItems, setSelectedItems] = useState(() => new Set());
  const [selectedReason, setSelectedReason] = useState(RETURN_REASONS[0]);
  const [additionalComments, setAdditionalComments] = useState('');
  const [refundMethod, setRefundMethod] = useState('original'); // 'original' or 'vault_credit'
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Status view active sub-tab: 'return' (Lifecycle & details) or 'refund' (Settlement & bank details)
  const [activeTab, setActiveTab] = useState(tabParam === 'refund' ? 'refund' : 'return');

  // Keep activeTab in sync if URL tab param changes
  useEffect(() => {
    if (tabParam === 'refund') {
      setActiveTab('refund');
    } else if (tabParam === 'return') {
      setActiveTab('return');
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
   * Fetch order and return status on mount or lookupId change
   */
  const fetchOrderAndReturn = useCallback(() => {
    if (!lookupId && !activeId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    const targetId = lookupId || activeId;
    let orderFetchError = null;

    const orderPromise = orderService
      .getOrderById(targetId)
      .then((rawOrder) => {
        const norm = normalizeOrder(rawOrder);
        setLiveOrder(norm);
        return norm;
      })
      .catch((err) => {
        // Fallback to activeId if different
        if (targetId !== activeId && activeId) {
          return orderService
            .getOrderById(activeId)
            .then((rawOrder) => {
              const norm = normalizeOrder(rawOrder);
              setLiveOrder(norm);
              return norm;
            })
            .catch((e) => {
              orderFetchError = e;
              return null;
            });
        }
        orderFetchError = err;
        return null;
      });

    const returnPromise = orderService
      .getReturnStatus(targetId)
      .then((rawReturn) => {
        setReturnStatus(rawReturn);
        return rawReturn;
      })
      .catch(() => null);

    Promise.all([orderPromise, returnPromise])
      .then(([rawOrder]) => {
        if (!rawOrder && orderFetchError) {
          if (
            orderFetchError?.status === 401 ||
            orderFetchError?.raw?.response?.status === 401
          ) {
            showToast('Authentication required. Please log in.');
            navigate('/login');
            return;
          }
          const msg =
            orderFetchError?.message ||
            'Order not found or does not belong to this user.';
          setErrorMessage(msg);
          showToast(msg);
        }
      })
      .catch((err) => {
        const msg = err?.message || 'Failed to load return details.';
        setErrorMessage(msg);
        showToast(msg);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [lookupId, activeId, navigate, showToast]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    fetchOrderAndReturn();
  }, [fetchOrderAndReturn]);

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
      .catch(() => {
        // recommendations error fallback
      });
  }, []);

  // Normalization of order details
  const rawStatus = String(liveOrder?.backendStatus || liveOrder?.status || '').toUpperCase();
  const isOrderReturned = [
    'RETURNED',
    'REFUNDED',
    'RETURN_REQUESTED',
    'RETURN_APPROVED',
    'REFUND_PROCESSING',
  ].includes(rawStatus) || liveOrder?.status === 'returned';

  // Determine if we should show the Return Status View (read-only tracking) vs Request Form
  const isReturnStatusView = useMemo(() => {
    if (isSubmitted) return true;
    if (modeParam === 'status') return true;
    if (isOrderReturned) return true;
    if (returnStatus && returnStatus.id) return true;
    return false;
  }, [isSubmitted, modeParam, isOrderReturned, returnStatus]);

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
      const cleanRetId = returnStatus?.id
        ? `RET-${returnStatus.id}`
        : returnStatus?.returnId || `RET-${String(cleanNum).replace(/[^a-zA-Z0-9]/g, '')}`;

      const totalVal = liveOrder.totalAmount != null ? liveOrder.totalAmount : (liveOrder.total || 0);
      const refAmount = returnStatus?.refundAmount != null ? returnStatus.refundAmount : totalVal;

      return {
        id: cleanNum,
        orderNumber: cleanNum,
        placedOn: liveOrder.orderDate || liveOrder.date || 'Recent',
        deliveredOn: liveOrder.estimatedDelivery && liveOrder.estimatedDelivery !== '—' ? liveOrder.estimatedDelivery : 'Delivered',
        status: liveOrder.status,
        backendStatus: liveOrder.backendStatus,
        shippingFullName: liveOrder.shippingFullName || liveOrder.shipTo || 'Customer',
        address: liveOrder.address || 'Standard Delivery Address',
        shippingAddress: liveOrder.shippingAddress,
        shippingCity: liveOrder.shippingCity,
        shippingState: liveOrder.shippingState,
        shippingPincode: liveOrder.shippingPincode,
        shippingMobile: liveOrder.shippingMobile,
        items: itemsList,
        total: totalVal,
        refundAmount: refAmount,
        returnId: cleanRetId,
        pickupDate: returnStatus?.pickupDate || returnStatus?.returnPickupDate || 'Scheduled within 48 hours',
        returnReason: returnStatus?.reason || returnStatus?.returnReason || selectedReason || RETURN_REASONS[0],
        courier: returnStatus?.courier || liveOrder.courier || 'Reverse Logistics Partner',
        awb: returnStatus?.tracking || returnStatus?.awb || liveOrder.trackingNumber || '',
        refundId: returnStatus?.refundId || (cleanNum ? `RFND-${String(cleanNum).replace(/[^a-zA-Z0-9]/g, '')}` : ''),
        refundMode: returnStatus?.refundMode || liveOrder.paymentMethod || 'Original Payment Source',
        utrNumber: returnStatus?.utrNumber || (cleanNum ? `UTR-${String(cleanNum).replace(/[^0-9]/g, '')}` : ''),
        refundDate: returnStatus?.refundDate || 'Processing (Est. 2-3 business days)',
      };
    }

    return {
      id: lookupId ? `AMH-${lookupId}` : '',
      orderNumber: lookupId ? `AMH-${lookupId}` : '',
      placedOn: '',
      deliveredOn: '',
      status: 'delivered',
      backendStatus: 'DELIVERED',
      shippingFullName: '',
      address: '',
      items: [],
      total: 0,
      refundAmount: 0,
      returnId: lookupId ? `RET-${lookupId}` : '',
      pickupDate: 'Scheduled after confirmation',
      returnReason: selectedReason || RETURN_REASONS[0],
      courier: 'Reverse Logistics Partner',
      awb: '',
      refundId: lookupId ? `RFND-${lookupId}` : '',
      refundMode: 'Original Payment Source',
      utrNumber: '',
      refundDate: 'Processing',
    };
  }, [liveOrder, returnStatus, lookupId, selectedReason]);

  // Pre-select items for return form
  useEffect(() => {
    if (order.items && order.items.length > 0 && selectedItems.size === 0) {
      setSelectedItems(new Set(order.items.map((it) => it.id)));
    }
  }, [order.items, selectedItems.size]);

  const toggleItemSelection = (id) => {
    setSelectedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        if (next.size > 1) next.delete(id);
        else showToast('Please select at least one item to return.');
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const calculatedRefund = useMemo(() => {
    return order.items
      .filter((it) => selectedItems.has(it.id))
      .reduce((sum, it) => sum + (it.price * it.qty), 0);
  }, [order.items, selectedItems]);

  // Determine current lifecycle step for Return Stepper (0 to 4)
  const currentReturnStepIndex = useMemo(() => {
    const bStatus = String(order.backendStatus || '').toUpperCase();
    if (bStatus === 'REFUNDED') return 4;
    if (bStatus === 'REFUND_PROCESSING') return 3;
    if (bStatus === 'RETURNED') return 3;
    if (bStatus === 'RETURN_APPROVED') return 1;
    if (bStatus === 'RETURN_REQUESTED') return 0;
    return isSubmitted ? 1 : 0;
  }, [order.backendStatus, isSubmitted]);

  // Submit Return Request
  const handleSubmitReturn = () => {
    if (selectedItems.size === 0) {
      showToast('Please select at least one item to return.');
      return;
    }
    if (!selectedReason) {
      showToast('Please select a reason for return.');
      return;
    }

    setIsSubmitting(true);
    const targetOid = lookupId || order.id;
    const payload = {
      orderId: targetOid,
      reason: selectedReason,
      notes: additionalComments.trim() || undefined,
    };

    orderService
      .returnOrder(targetOid, payload)
      .then(() => {
        setIsSubmitted(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast('Return request submitted successfully. Pick-up scheduled within 48h.');
        fetchOrderAndReturn();
      })
      .catch(() => {
        // Fallback: POST /api/returns
        orderService
          .createReturn(payload)
          .then(() => {
            setIsSubmitted(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            showToast('Return request submitted successfully. Pick-up scheduled within 48h.');
            fetchOrderAndReturn();
          })
          .catch((err) => {
            showToast(err?.message || 'Failed to submit return request.');
          })
          .finally(() => {
            setIsSubmitting(false);
          });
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
    showToast(`Downloading return consignment slip for ${order.id}...`);
  };

  const handleInvoice = () => {
    showToast('Invoice download started.');
  };

  if (loading) {
    return <TrackOrderSkeleton />;
  }

  return (
    <>
      <main className="w-full flex-1 pt-[82px] sm:pt-[88px] pb-16">
        <div className="sx-wrap">
          <ReturnOrderBreadcrumb
            orderId={order.id}
            lookupId={lookupId}
            isReturnStatusView={isReturnStatusView}
          />

          {!liveOrder ? (
            <ReturnOrderEmptyState
              errorMessage={errorMessage}
              lookupId={lookupId}
            />
          ) : (
            <div
              className="ac-panel pb-12 pb-[var(--section-y,48px)]"
            >
              <div className="ac-panelhead">
                <h1>
                  {isReturnStatusView
                    ? 'Return & Refund Details'
                    : 'Initiate Return Order'}
                </h1>
                <p>
                  Order {order.id} · Placed on {order.placedOn} · Complimentary insured reverse pickup
                </p>
              </div>

              <div className="ac-order">
                <ReturnOrderMetaStrip
                  order={order}
                  isReturnStatusView={isReturnStatusView}
                />

                <ReturnOrderInfoCards
                  order={order}
                  refundMethod={refundMethod}
                />

                <div className="ac-order__body">
                  {isReturnStatusView ? (
                    <ReturnOrderStatusView
                      order={order}
                      activeTab={activeTab}
                      setActiveTab={setActiveTab}
                      setSearchParams={setSearchParams}
                      currentReturnStepIndex={currentReturnStepIndex}
                      handleAddToCart={handleAddToCart}
                      handleInvoice={handleInvoice}
                      navigate={navigate}
                    />
                  ) : (
                    <ReturnOrderRequestForm
                      order={order}
                      selectedItems={selectedItems}
                      toggleItemSelection={toggleItemSelection}
                      selectedReason={selectedReason}
                      setSelectedReason={setSelectedReason}
                      additionalComments={additionalComments}
                      setAdditionalComments={setAdditionalComments}
                      refundMethod={refundMethod}
                      setRefundMethod={setRefundMethod}
                      calculatedRefund={calculatedRefund}
                    />
                  )}
                </div>

                <ReturnOrderActionButtons
                  isReturnStatusView={isReturnStatusView}
                  order={order}
                  lookupId={lookupId}
                  isSubmitting={isSubmitting}
                  handleSubmitReturn={handleSubmitReturn}
                  handleDownloadSlip={handleDownloadSlip}
                  navigate={navigate}
                />
              </div>
            </div>
          )}

          <ReturnOrderRecommendations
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
