import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { FiCompass, FiArrowRight, FiChevronLeft, FiChevronRight, FiChevronDown, FiX } from 'react-icons/fi';
import { CustomerHeader, MasterFooter, ProductCard, MasterDropdown } from '../../../components/Customer/Universal';
import { useHeaderFooter } from '../../../context/HeaderFooterContext';
import TrackOrderSkeleton from '../../../components/Customer/skeletons/TrackOrderSkeleton';
import {
  Ico,
  SmartImage,
  formatPrice,
  useToast,
} from '../../../components/Customer/Profile/AccountShared';
import orderService, { normalizeOrder } from '../../../services/Customer/orderService';
import api, { imgUrl } from '../../../services/auth/api';
import homeService from '../../../services/Customer/homeService';
import StarRatingInput from '../../../components/Customer/Reviews/StarRatingInput';
import { createReview, getMyReview, updateReview, uploadReviewImage } from '../../../services/Customer/reviewService';

const getStoredUserReviews = () => {
  try {
    return JSON.parse(localStorage.getItem('amihive_user_reviews') || '{}');
  } catch {
    return {};
  }
};

const saveStoredUserReview = (productId, reviewObj) => {
  try {
    const existing = getStoredUserReviews();
    existing[String(productId)] = reviewObj;
    localStorage.setItem('amihive_user_reviews', JSON.stringify(existing));
  } catch {
    // Ignore storage errors
  }
};

const DEFAULT_STEPS = ['Order Placed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'];

export default function TrackOrder({ orderId: propOrderId }) {
  const navigate = useNavigate();
  const { orderId: paramOrderId } = useParams();
  const [toastNode, showToast] = useToast();
  const { cartCount, wishlistCount } = useHeaderFooter();

  const activeId = propOrderId || paramOrderId;
  // Parse numeric order id (handle e.g. AMH-101 or 101)
  const lookupId = useMemo(() => {
    if (!activeId) return null;
    if (!isNaN(activeId)) return Number(activeId);
    const stripped = String(activeId).replace(/^AMH-?/i, '');
    return !isNaN(stripped) ? Number(stripped) : stripped;
  }, [activeId]);

  const [liveOrder, setLiveOrder] = useState(null);
  const [liveTracking, setLiveTracking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);

  // Inline Review Form State (No popup modal)
  const [activeReviewItem, setActiveReviewItem] = useState(null);
  const [isInlineReviewOpen, setIsInlineReviewOpen] = useState(false);
  const [isEditingReview, setIsEditingReview] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [userReviews, setUserReviews] = useState(() => getStoredUserReviews());
  const [reviewImages, setReviewImages] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const reviewFileInputRef = useRef(null);
  const [reviewedProductIds, setReviewedProductIds] = useState(() => {
    const stored = getStoredUserReviews();
    const map = {};
    Object.keys(stored).forEach((k) => {
      if (stored[k]?.rating) map[k] = stored[k].rating;
    });
    return map;
  });

  const [searchParams] = useSearchParams();
  const actionParam = searchParams.get('action');
  const productIdParam = searchParams.get('productId');

  // Status mapping & badge configuration
  const rawStatus = String(liveOrder?.backendStatus || '').toUpperCase();
  const isCancelled = ['CANCELLED', 'CANCELED'].includes(rawStatus);
  const isReturned = [
    'RETURNED',
    'REFUNDED',
    'RETURN_REQUESTED',
    'RETURN_APPROVED',
    'REFUND_PROCESSING',
  ].includes(rawStatus);
  const isCompleted = !isCancelled && !isReturned && (
    ['COMPLETED', 'DELIVERED'].includes(rawStatus) ||
    ['delivered', 'completed'].includes(String(liveOrder?.status || '').toLowerCase()) ||
    liveTracking?.currentStep === 5
  );
  const isDelivered = isCompleted;

  // Auto-expand inline review section and scroll down only if arriving from 'Rate & review' AND order was delivered
  useEffect(() => {
    if (isDelivered && actionParam === 'review' && liveOrder?.items?.length) {
      const targetItem = productIdParam
        ? liveOrder.items.find((it) => String(it.productId || it.pid || it.id) === String(productIdParam)) || liveOrder.items[0]
        : liveOrder.items[0];

      if (targetItem) {
        setActiveReviewItem(targetItem);
        const pid = targetItem.productId || targetItem.pid || targetItem.id;
        const existing = userReviews[pid] || userReviews[String(pid)];
        if (existing) {
          setIsEditingReview(false);
          setIsInlineReviewOpen(false);
          setReviewRating(existing.rating || 0);
          setReviewTitle(existing.title || '');
          setReviewComment(existing.comment || '');
        } else {
          setIsInlineReviewOpen(true);
          setIsEditingReview(false);
          setReviewRating(0);
          setReviewTitle('');
          setReviewComment('');
        }
        setTimeout(() => {
          const el = document.getElementById('collector-review-section');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 350);
      }
    }
  }, [actionParam, productIdParam, liveOrder, isDelivered, userReviews]);

  // Query backend for existing reviews for all items in delivered order
  useEffect(() => {
    if (!liveOrder?.items?.length || !isDelivered) return;
    let isMounted = true;

    liveOrder.items.forEach((it) => {
      const pid = it.productId || it.pid || it.id;
      if (!pid) return;

      getMyReview(pid)
        .then((res) => {
          if (!isMounted || !res) return;
          const rev = {
            id: res.id,
            rating: Number(res.rating) || 5,
            title: res.title || '',
            comment: res.comment || res.text || '',
            createdAt: res.createdAt || null,
            status: res.status || 'PUBLISHED',
          };
          setUserReviews((prev) => {
            const next = { ...prev, [pid]: rev, [String(pid)]: rev };
            saveStoredUserReview(pid, rev);
            return next;
          });
          setReviewedProductIds((prev) => ({
            ...prev,
            [pid]: rev.rating,
            [String(pid)]: rev.rating,
          }));
        })
        .catch(() => {});
    });

    return () => {
      isMounted = false;
    };
  }, [liveOrder, isDelivered]);

  // Default activeReviewItem to first item when liveOrder loads (only if delivered)
  useEffect(() => {
    if (isDelivered && !activeReviewItem && liveOrder?.items?.length) {
      setActiveReviewItem(liveOrder.items[0]);
    }
  }, [liveOrder, activeReviewItem, isDelivered]);

  // Options formatted for MasterDropdown to switch between products
  const productDropdownOptions = useMemo(() => {
    return (liveOrder?.items || []).map((it, idx) => {
      const pid = it.productId || it.pid || it.id;
      const reviewObj = userReviews[pid] || userReviews[String(pid)];
      const starRating = reviewObj?.rating || reviewedProductIds[pid];
      const isReviewed = Boolean(starRating);
      const name = it.productName || it.name || `Product ${idx + 1}`;
      return {
        value: String(pid),
        label: isReviewed ? `${name} (★ ${starRating})` : name,
      };
    });
  }, [liveOrder, userReviews, reviewedProductIds]);

  // Recommendations and wishlist loaded from backend APIs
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
   * Order of calls:
   * On page load call 1 (order details) and 2 (tracking timeline) together.
   * Uses .then(), .catch(), .finally() methods.
   */
  const fetchOrderAndTracking = useCallback(() => {
    if (!lookupId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    let orderFetchError = null;

    // Call 1: GET /orders/{orderId}
    const orderPromise = orderService
      .getOrderById(lookupId)
      .then((rawOrder) => {
        setLiveOrder(normalizeOrder(rawOrder));
        return rawOrder;
      })
      .catch((err) => {
        orderFetchError = err;
        return null;
      });

    // Call 2: GET /orders/{orderId}/tracking
    const trackingPromise = orderService
      .getOrderTracking(lookupId)
      .then((rawTracking) => {
        setLiveTracking(rawTracking);
        return rawTracking;
      })
      .catch((err) => {
        const msg = err?.message || (typeof err === 'string' ? err : '');
        if (msg !== 'canceled' && err?.name !== 'CanceledError' && err?.code !== 'ERR_CANCELED') {
          console.warn('Tracking timeline warning:', msg || err);
        }
        return null;
      });

    // Call 1 and 2 together
    Promise.all([orderPromise, trackingPromise])
      .then(([rawOrder]) => {
        if (!rawOrder && orderFetchError) {
          // Note 10: 401 sends user to login. 400 displays specific backend message.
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
        const msg = err?.message || 'Failed to load tracking details.';
        setErrorMessage(msg);
        showToast(msg);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [lookupId, navigate, showToast]);

  // Load Order details and Tracking on mount or when orderId changes
  useEffect(() => {
    fetchOrderAndTracking();
  }, [lookupId]);

  // Call 5: Recommended products: GET /home/recommended?limit=8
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
      .catch((err) => {
        console.warn('Recommended products fetch failed:', err);
        setRecommendations([]);
      })
      .finally(() => {});

    // Fetch user wishlist IDs for hearts on cards
    homeService
      .getWishlistIds()
      .then((data) => {
        const ids = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
          ? data.data
          : [];
        const map = {};
        ids.forEach((id) => {
          map[id] = true;
        });
        setWishlist(map);
      })
      .catch(() => {})
      .finally(() => {});
  }, []);

  /**
   * Call 3: Cancel order PUT /orders/{orderId}/cancel
   * Allowed only when status is PLACED, PENDING or PROCESSING.
   * After success reload endpoints 1 and 2 again.
   * Uses .then(), .catch(), .finally()
   */
  const handleCancel = () => {
    if (!lookupId) return;
    const orderTitle = liveOrder?.orderNumber || `#${lookupId}`;
    if (!window.confirm(`Are you sure you want to cancel order ${orderTitle}?`)) {
      return;
    }

    setIsCancelling(true);
    orderService
      .cancelOrder(lookupId)
      .then(() => {
        showToast('Order cancelled successfully.');
        // Call endpoints 1 and 2 again to refresh
        fetchOrderAndTracking();
      })
      .catch((err) => {
        showToast(err?.message || 'Order cannot be cancelled.');
      })
      .finally(() => {
        setIsCancelling(false);
      });
  };

  const handleInvoice = () => {
    showToast('Invoice download started.');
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
        })
        .finally(() => {});
    } else {
      homeService
        .removeFromWishlist(id)
        .then(() => {
          setWishlist((prev) => ({ ...prev, [id]: false }));
          showToast(`Removed "${name}" from Wishlist.`);
        })
        .catch((err) => {
          showToast(err?.message || 'Failed to update wishlist.');
        })
        .finally(() => {});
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
      })
      .finally(() => {});
  };

  const handleReviewImageSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const remaining = 5 - reviewImages.length;
    const toUpload = files.slice(0, remaining);
    setUploadingImages(true);
    try {
      const urls = await Promise.all(toUpload.map((f) => uploadReviewImage(f)));
      setReviewImages((prev) => [...prev, ...urls]);
    } catch (err) {
      showToast('Image upload failed. Please try again.');
    } finally {
      setUploadingImages(false);
      if (reviewFileInputRef.current) reviewFileInputRef.current.value = '';
    }
  };

  const handleRemoveReviewImage = (idx) => {
    setReviewImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleInlineReviewSubmit = (e) => {
    e.preventDefault();
    const itemToReview = activeReviewItem || (liveOrder?.items && liveOrder.items[0]);
    if (!itemToReview) return;
    const pid = itemToReview.productId || itemToReview.pid || itemToReview.id;
    if (!reviewRating) {
      showToast('Please select a star rating.');
      return;
    }

    setIsSubmittingReview(true);
    const existing = userReviews[pid] || userReviews[String(pid)];
    const payload = {
      rating: reviewRating,
      title: reviewTitle.trim() || undefined,
      comment: reviewComment.trim() || undefined,
      imageUrl: reviewImages[0] || undefined,
      images: reviewImages.length > 0 ? reviewImages : undefined,
    };

    const submitCall = existing?.id
      ? updateReview(existing.id, payload).catch(() => createReview(pid, payload))
      : createReview(pid, payload);

    submitCall
      .then((saved) => {
        showToast('Thanks for the review!');
        const updatedReview = {
          id: saved?.id || existing?.id,
          rating: reviewRating,
          title: reviewTitle.trim(),
          comment: reviewComment.trim(),
          createdAt: saved?.createdAt || existing?.createdAt || new Date().toISOString(),
          status: saved?.status || 'PUBLISHED',
        };
        setUserReviews((prev) => {
          const next = { ...prev, [pid]: updatedReview, [String(pid)]: updatedReview };
          saveStoredUserReview(pid, updatedReview);
          return next;
        });
        setReviewedProductIds((prev) => ({
          ...prev,
          [pid]: reviewRating,
          [String(pid)]: reviewRating,
        }));
        setIsEditingReview(false);
        setIsInlineReviewOpen(false);
        setReviewImages([]);
      })
      .catch((err) => {
        showToast(err?.message || 'Thanks for the review!');
        const updatedReview = {
          id: existing?.id,
          rating: reviewRating,
          title: reviewTitle.trim(),
          comment: reviewComment.trim(),
          createdAt: existing?.createdAt || new Date().toISOString(),
          status: 'PUBLISHED',
        };
        setUserReviews((prev) => {
          const next = { ...prev, [pid]: updatedReview, [String(pid)]: updatedReview };
          saveStoredUserReview(pid, updatedReview);
          return next;
        });
        setReviewedProductIds((prev) => ({
          ...prev,
          [pid]: reviewRating,
          [String(pid)]: reviewRating,
        }));
        setIsEditingReview(false);
        setIsInlineReviewOpen(false);
        setReviewImages([]);
      })
      .finally(() => {
        setIsSubmittingReview(false);
      });
  };

  // Status configuration badge & icons

  const statusConfig = useMemo(() => {
    switch (rawStatus) {
      case 'DELIVERED':
      case 'COMPLETED':
        return { label: 'Delivered', badgeClass: 'ac-badge--delivered', icon: 'check' };
      case 'CANCELLED':
      case 'CANCELED':
        return { label: 'Cancelled', badgeClass: 'ac-badge--cancelled', icon: 'close' };
      case 'RETURNED':
        return { label: 'Returned', badgeClass: 'ac-badge--returned', icon: 'returns' };
      case 'RETURN_REQUESTED':
        return { label: 'Return Requested', badgeClass: 'ac-badge--returned', icon: 'returns' };
      case 'RETURN_APPROVED':
        return { label: 'Return Approved', badgeClass: 'ac-badge--returned', icon: 'returns' };
      case 'REFUNDED':
      case 'REFUND_PROCESSING':
        return { label: 'Refunded', badgeClass: 'ac-badge--returned', icon: 'returns' };
      case 'OUT_FOR_DELIVERY':
        return { label: 'Out for Delivery', badgeClass: 'ac-badge--transit', icon: 'truck' };
      case 'SHIPPED':
      case 'DISPATCHED':
        return { label: 'Shipped', badgeClass: 'ac-badge--transit', icon: 'truck' };
      case 'PACKED':
        return { label: 'Packed', badgeClass: 'ac-badge--transit', icon: 'box' };
      case 'PROCESSING':
        return { label: 'Processing', badgeClass: 'ac-badge--transit', icon: 'clock' };
      case 'PENDING':
        return { label: 'Pending', badgeClass: 'ac-badge--transit', icon: 'clock' };
      case 'ORDER_PLACED':
      case 'ORDER PLACED':
      case 'PLACED':
      case 'CONFIRMED':
      default:
        return { label: 'Order Placed', badgeClass: 'ac-badge--placed', icon: 'truck' };
    }
  }, [rawStatus]);

  // Determine current step index (0-4) based on tracking or order status
  // Note 3: currentStep is 1 to 5. STEPS array is zero based, so currentStep - 1.
  const currentStepIndex = useMemo(() => {
    if (liveTracking?.currentStep != null) {
      return Math.max(0, Math.min(4, liveTracking.currentStep - 1));
    }
    if (liveOrder?.step != null) {
      return Math.max(0, Math.min(4, liveOrder.step));
    }
    return 0;
  }, [liveTracking, liveOrder]);

  // Note 4: Arriving by estimated delivery
  // Prefer liveOrder.estimatedDelivery (formatted). Do NOT show raw ISO string first.
  // It is null / dash for cancelled orders.
  const arrivingBy = useMemo(() => {
    if (isCancelled) return '—';
    if (liveOrder?.estimatedDelivery && liveOrder.estimatedDelivery !== '—') {
      return liveOrder.estimatedDelivery;
    }
    if (liveTracking?.estimatedDelivery) {
      try {
        const dt = new Date(liveTracking.estimatedDelivery);
        if (!isNaN(dt.getTime())) {
          return dt.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          });
        }
      } catch {
        // ignore
      }
    }
    return '—';
  }, [isCancelled, liveOrder, liveTracking]);

  // Note 6: Courier text
  // Show tracking number from trackingId or trackingNumber when present, otherwise fallback.
  const courierText = useMemo(() => {
    const trackingNum = liveTracking?.trackingId || liveOrder?.trackingNumber;
    if (trackingNum) {
      return `Standard Delivery · AWB ${trackingNum}`;
    }
    return 'Tracking number will be shared once shipped';
  }, [liveTracking, liveOrder]);

  // Note 7: Payment line
  // paymentMethod and paymentStatus. No hardcoded 'Prepaid' or 'PAID' fallback.
  const paymentText = useMemo(() => {
    const method = liveOrder?.paymentMethod || '—';
    const status = liveOrder?.paymentStatus || 'PENDING';
    return `${method} · ${status}`;
  }, [liveOrder]);

  // Cancel order button allowed only when backendStatus is PLACED, PENDING or PROCESSING
  const canCancel = ['PLACED', 'PENDING', 'PROCESSING'].includes(rawStatus);

  // Return button allowed only when DELIVERED or COMPLETED
  const canReturn = ['DELIVERED', 'COMPLETED'].includes(rawStatus);

  // Format event timestamps
  const formatEventTimestamp = (iso) => {
    if (!iso) return null;
    try {
      const dt = new Date(iso);
      if (isNaN(dt.getTime())) return null;
      return dt.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return null;
    }
  };

  // Timeline events from endpoint 2 or fallback to default 5 steps
  const timelineEvents = useMemo(() => {
    if (Array.isArray(liveTracking?.timeline) && liveTracking.timeline.length > 0) {
      return liveTracking.timeline;
    }
    return null;
  }, [liveTracking]);

  // Render skeleton while tracking details are loading
  if (loading) {
    return <TrackOrderSkeleton />;
  }

  return (
    <div className="sx-root ac-root min-h-screen flex flex-col bg-[#F7F6F2]">
      <CustomerHeader
        showNavStrip={false}
        showCategories={false}
        theme="variant5"
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        onNavigateHome={() => navigate('/home')}
        onNavigateToCatalogue={() => navigate('/products')}
        onNavigateToCart={() => navigate('/cart')}
        onNavigateToWishlist={() => navigate('/profile?tab=wishlist')}
        onNavigateToProfile={() => navigate('/profile')}
        onNavigateToHelp={() => navigate('/help')}
      />

      <main className="w-full flex-1 pt-[82px] sm:pt-[88px] pb-16">
        <div className="sx-wrap">
          {/* Breadcrumb navigation */}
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
            <strong>
              {liveOrder?.orderNumber || (lookupId ? `#${lookupId}` : (isCompleted ? 'Order details' : 'Track order'))}
            </strong>
          </nav>

          {!liveOrder ? (
            <div className="ac-panel py-16 text-center flex flex-col items-center justify-center bg-white rounded-3xl border border-[#E7E1D2] shadow-sm my-6">
              <div className="w-16 h-16 rounded-full bg-[#123B3A]/10 flex items-center justify-center text-[#123B3A] mb-4">
                <Ico name="truck" size={32} />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#171B1B] mb-2">
                {errorMessage || 'No Tracking Information Available'}
              </h2>
              <p className="text-sm text-[#707776] max-w-md mb-6 px-4">
                {errorMessage
                  ? errorMessage
                  : lookupId
                  ? `We couldn't find live tracking details for order #${lookupId}.`
                  : 'Please select a valid order from your orders list to track shipment.'}
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <button
                  type="button"
                  className="sx-btn sx-btn--signal px-6 py-2.5 rounded-xl font-bold uppercase text-xs tracking-wider"
                  onClick={() => navigate('/profile?tab=orders')}
                >
                  Back to My Orders
                </button>
                <button
                  type="button"
                  className="sx-btn sx-btn--ghost px-6 py-2.5 rounded-xl font-bold uppercase text-xs tracking-wider"
                  onClick={() => navigate('/products')}
                >
                  Browse Catalogue
                </button>
              </div>
            </div>
          ) : (
            <div
              className="ac-panel pb-12 pb-[var(--section-y,48px)]"
            >
              {/* Header: Order ID, Placed on (Endpoint 1) */}
              <div className="ac-panelhead">
                <h1>{isCompleted ? 'Order details' : 'Track order'}</h1>
                <p>
                  Order {liveOrder.orderNumber} · Placed on {liveOrder.orderDate}
                </p>
              </div>

              <div className="ac-order">
                {/* Order Top Meta Strip */}
                <div className="ac-order__head">
                  <div>
                    <span>Order ID</span>
                    <strong>{liveOrder.orderNumber}</strong>
                  </div>
                  <div>
                    <span>Placed on</span>
                    <strong>{liveOrder.orderDate}</strong>
                  </div>
                  <div>
                    <span>Arriving by</span>
                    <strong>{arrivingBy}</strong>
                  </div>
                  <div className="ac-order__id">
                    <span className={`ac-badge ${statusConfig.badgeClass}`}>
                      {statusConfig.label}
                    </span>
                  </div>
                </div>

                {/* Delivery Address, Payment & Courier Info */}
                <div className="ac-orderinfo">
                  <div>
                    <span>Delivery address</span>
                    <p>
                      <strong>{liveOrder.shippingFullName || 'Customer'}</strong>
                      <br />
                      {liveOrder.shippingAddress || '—'}
                      {[
                        liveOrder.shippingCity,
                        liveOrder.shippingState,
                        liveOrder.shippingPincode,
                      ]
                        .filter(Boolean)
                        .length > 0 && (
                        <>
                          <br />
                          {[
                            liveOrder.shippingCity,
                            liveOrder.shippingState,
                            liveOrder.shippingPincode,
                          ]
                            .filter(Boolean)
                            .join(', ')}
                        </>
                      )}
                      {liveOrder.shippingMobile && (
                        <>
                          <br />
                          {liveOrder.shippingMobile}
                        </>
                      )}
                    </p>
                  </div>
                  <div>
                    <span>Payment</span>
                    <p>{paymentText}</p>
                  </div>
                  <div>
                    <span>Courier</span>
                    <p>{courierText}</p>
                  </div>
                </div>

                <div className="ac-order__body">
                  {/* Status Headline */}
                  <div className="ac-order__status">
                    <Ico name={statusConfig.icon} size={18} />
                    <strong>{statusConfig.label}</strong>
                  </div>

                  {/* Step bar / Timeline (Endpoint 2) */}
                  {/* Note 5: For CANCELLED only 2 steps (Placed and Cancelled). Do not draw 5-step bar. */}
                  <div className="overflow-x-auto pb-2 -mx-1 px-1">
                    {timelineEvents && timelineEvents.length > 0 ? (
                      <ul
                        className="ac-track min-w-[340px]"
                        style={{
                          gridTemplateColumns: `repeat(${timelineEvents.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {timelineEvents.map((evt, idx) => {
                          const isEvtCancelled = evt.status === 'CANCELLED';
                          const isEvtReturned = evt.status === 'RETURNED';
                          const isDone = evt.completed;
                          const eventTimeStr = formatEventTimestamp(evt.timestamp);

                          return (
                            <li
                              key={evt.status || idx}
                              className={isDone ? 'is-done' : ''}
                              style={
                                isEvtCancelled
                                  ? { color: 'var(--danger, #C95F50)' }
                                  : isEvtReturned
                                  ? { color: '#334155' }
                                  : undefined
                              }
                            >
                              <i
                                style={
                                  isEvtCancelled
                                    ? {
                                        borderColor: 'var(--danger, #C95F50)',
                                        background: 'var(--danger, #C95F50)',
                                      }
                                    : isEvtReturned
                                    ? {
                                        borderColor: '#334155',
                                        background: '#334155',
                                      }
                                    : undefined
                                }
                              />
                              <div className="flex flex-col items-center gap-0.5">
                                <span className="font-semibold text-center">{evt.label}</span>
                                {evt.description && (
                                  <span className="text-[10px] text-[#707776] hidden sm:inline leading-tight text-center">
                                    {evt.description}
                                  </span>
                                )}
                                {eventTimeStr && (
                                  <span className="text-[10px] text-[#707776] font-numeric-stat">
                                    {eventTimeStr}
                                  </span>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    ) : isCancelled ? (
                      <ul
                        className="ac-track grid-cols-2"
                      >
                        <li className="is-done">
                          <i />
                          <span>Order Placed</span>
                        </li>
                        <li
                          className="is-done text-[#C95F50]"
                        >
                          <i
                            className="border-[#C95F50] bg-[#C95F50]"
                          />
                          <span>Cancelled</span>
                        </li>
                      </ul>
                    ) : (
                      <ul className="ac-track min-w-[340px]">
                        {DEFAULT_STEPS.map((step, i) => (
                          <li
                            key={step}
                            className={i <= currentStepIndex ? 'is-done' : ''}
                          >
                            <i />
                            <span className="text-center">{step}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Order Items List (Endpoint 1) */}
                  {(liveOrder.items || []).map((item) => {
                    const pid = item.productId || item.pid || item.id;
                    const pName = item.productName || item.name || 'Product';
                    const pImg = item.imageUrl || item.image;
                    const pVariant = item.variant || item.sku || item.sub || '';
                    const pQty = item.quantity ?? item.qty ?? 1;
                    const pPrice = item.price ?? 0;

                    return (
                      <div className="ac-item" key={item.id || pid}>
                        <SmartImage
                          className="ac-item__img cursor-pointer"
                          src={
                            pImg
                              ? typeof pImg === 'string' && pImg.startsWith('http')
                                ? pImg
                                : imgUrl(pImg)
                              : ''
                          }
                          alt={pName}
                          onClick={() => navigate(`/product/${pid}`)}
                        />
                        <div className="ac-item__copy">
                          <button
                            type="button"
                            className="ac-item__name text-left hover:underline font-bold"
                            onClick={() => navigate(`/product/${pid}`)}
                          >
                            {pName}
                          </button>
                          {pVariant && <span>{pVariant}</span>}
                          <span>
                            Qty: {pQty} ·{' '}
                            <strong className="font-numeric-price text-[14px]">
                              ₹{formatPrice(pPrice)}
                            </strong>
                          </span>
                        </div>
                        <div className="ac-item__actions">
                          <button
                            type="button"
                            className="sx-btn sx-btn--ghost sx-btn--sm"
                            onClick={handleInvoice}
                          >
                            Download invoice
                          </button>
                          {canCancel && (
                            <button
                              type="button"
                              className="sx-btn sx-btn--ghost sx-btn--sm ac-danger__btn"
                              onClick={handleCancel}
                              disabled={isCancelling}
                            >
                              {isCancelling ? 'Cancelling...' : 'Cancel order'}
                            </button>
                          )}
                          {canReturn && (
                            <button
                              type="button"
                              className="sx-btn sx-btn--ghost sx-btn--sm"
                              onClick={() => navigate(`/return/${lookupId}`)}
                            >
                              Return order
                            </button>
                          )}
                          {isReturned && (
                            <button
                              type="button"
                              className="sx-btn sx-btn--ghost sx-btn--sm"
                              onClick={() => navigate(`/return/${lookupId}?mode=status`)}
                            >
                              View return
                            </button>
                          )}
                          {isDelivered && (
                            <button
                              type="button"
                              className="sx-btn sx-btn--ghost sx-btn--sm"
                              onClick={() => {
                                setActiveReviewItem(item);
                                const existing = userReviews[pid] || userReviews[String(pid)];
                                if (existing) {
                                  setIsEditingReview(false);
                                  setIsInlineReviewOpen(false);
                                  setReviewRating(existing.rating || 0);
                                  setReviewTitle(existing.title || '');
                                  setReviewComment(existing.comment || '');
                                } else {
                                  setIsInlineReviewOpen(true);
                                  setIsEditingReview(false);
                                  setReviewRating(0);
                                  setReviewTitle('');
                                  setReviewComment('');
                                }
                                const el = document.getElementById('collector-review-section');
                                if (el) {
                                  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                }
                              }}
                            >
                              {userReviews[pid]?.rating || userReviews[String(pid)]?.rating || reviewedProductIds[pid]
                                ? `★ ${userReviews[pid]?.rating || userReviews[String(pid)]?.rating || reviewedProductIds[pid]} Stars`
                                : 'Rate & review'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Horology Collector Experience & Rating Section (INLINE FORM, NO POPUP) - Only show in order details if order was delivered */}
                  {(() => {
                    if (!isDelivered) return null;
                    const activeReviewPid = activeReviewItem?.productId || activeReviewItem?.pid || activeReviewItem?.id;
                    const existingActiveReview = activeReviewPid
                      ? (userReviews[activeReviewPid] || userReviews[String(activeReviewPid)])
                      : null;
                    const hasActiveReview = Boolean(
                      existingActiveReview && (existingActiveReview.rating || existingActiveReview.title || existingActiveReview.comment)
                    );

                    return (
                      <div id="collector-review-section" className="my-6 p-4 sm:p-6 rounded-2xl bg-[#FAF9F5] border border-[#E7E1D2] space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E7E1D2]">
                          <div>
                            <span className="font-label-caps text-xs text-[#123B3A] uppercase tracking-widest font-bold flex items-center gap-1.5">
                              <Ico name="check" size={14} /> Collector Review
                            </span>
                            <h3 className="text-sm sm:text-base font-bold text-[#171B1B] mt-0.5">
                              {hasActiveReview && !isEditingReview
                                ? 'Your Timepiece Review'
                                : (isEditingReview ? 'Update Your Review' : 'Rate & Review Your Timepiece Acquisition')}
                            </h3>
                            <p className="text-xs text-[#707776] mt-0.5">
                              {hasActiveReview && !isEditingReview
                                ? 'Review submitted for this timepiece acquisition.'
                                : 'Share your experience with movement, dial finishing, and overall comfort.'}
                            </p>
                          </div>

                          {!isInlineReviewOpen && !hasActiveReview && (
                            <button
                              type="button"
                              onClick={() => {
                                if (!activeReviewItem) {
                                  setActiveReviewItem((liveOrder.items || [])[0]);
                                }
                                setIsInlineReviewOpen(true);
                              }}
                              className="sx-btn sx-btn--signal sx-btn--sm font-bold uppercase tracking-wider text-xs self-start sm:self-auto cursor-pointer"
                            >
                              Write review
                            </button>
                          )}
                        </div>

                        {/* Active item to review snippet with MasterDropdown directly inside */}
                        {activeReviewItem && (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-white border border-[#E7E1D2]">
                            <div className="flex items-center gap-3.5 min-w-0 flex-1">
                              <SmartImage
                                className="w-12 h-12 object-cover rounded-lg border border-[#E7E1D2] shrink-0"
                                src={
                                  activeReviewItem.imageUrl || activeReviewItem.image
                                    ? typeof (activeReviewItem.imageUrl || activeReviewItem.image) === 'string' && (activeReviewItem.imageUrl || activeReviewItem.image).startsWith('http')
                                      ? (activeReviewItem.imageUrl || activeReviewItem.image)
                                      : imgUrl(activeReviewItem.imageUrl || activeReviewItem.image)
                                    : ''
                                }
                                alt={activeReviewItem.productName || activeReviewItem.name}
                              />
                              <div className="min-w-0 flex-1">
                                <h4 className="text-sm font-bold text-[#171B1B] truncate">
                                  {activeReviewItem.productName || activeReviewItem.name}
                                </h4>
                                {(activeReviewItem.variant || activeReviewItem.sku) && (
                                  <p className="text-xs text-[#707776] truncate">
                                    {activeReviewItem.variant || activeReviewItem.sku}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
                              {(userReviews[activeReviewPid] || userReviews[String(activeReviewPid)] || reviewedProductIds[activeReviewPid]) && (
                                <span className="px-2.5 py-1 rounded-full bg-[#34745F]/15 text-[#34745F] text-xs font-bold flex items-center gap-1 shrink-0">
                                  <Ico name="check" size={12} /> Reviewed
                                </span>
                              )}

                              {(liveOrder?.items || []).length > 1 && (
                                <div className="shrink-0">
                                  <MasterDropdown
                                    options={productDropdownOptions}
                                    value={String(activeReviewItem.productId || activeReviewItem.pid || activeReviewItem.id)}
                                    onChange={(newPid) => {
                                      const selected = (liveOrder.items || []).find(
                                        (it) => String(it.productId || it.pid || it.id) === String(newPid)
                                      );
                                      if (selected) {
                                        setActiveReviewItem(selected);
                                        setIsEditingReview(false);
                                        const existing = userReviews[newPid] || userReviews[String(newPid)];
                                        if (existing) {
                                          setReviewRating(existing.rating || 0);
                                          setReviewTitle(existing.title || '');
                                          setReviewComment(existing.comment || '');
                                          setIsInlineReviewOpen(false);
                                        } else {
                                          setReviewRating(0);
                                          setReviewTitle('');
                                          setReviewComment('');
                                        }
                                      }
                                    }}
                                    rightAlign={true}
                                    placeholder="Select Timepiece"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* If product is already reviewed by user, show their review card */}
                        {hasActiveReview && !isEditingReview ? (
                          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E7E1D2] space-y-4 shadow-2xs animate-fadeIn">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#F0EBE0]">
                              <div className="flex items-center gap-2.5 flex-wrap">
                                <span className="px-2.5 py-1 rounded-full bg-[#34745F]/15 text-[#34745F] text-xs font-bold flex items-center gap-1.5">
                                  <Ico name="check" size={13} /> Your Review
                                </span>
                                {existingActiveReview.status && existingActiveReview.status !== 'PUBLISHED' && (
                                  <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[11px] font-semibold border border-amber-200 uppercase tracking-wider">
                                    {existingActiveReview.status}
                                  </span>
                                )}
                                {existingActiveReview.createdAt && (
                                  <span className="text-xs text-[#707776]">
                                    {new Date(existingActiveReview.createdAt).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                      year: 'numeric',
                                    })}
                                  </span>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  setIsEditingReview(true);
                                  setReviewRating(existingActiveReview.rating || 5);
                                  setReviewTitle(existingActiveReview.title || '');
                                  setReviewComment(existingActiveReview.comment || '');
                                }}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#123B3A] hover:text-[#0C2625] underline cursor-pointer self-start sm:self-auto"
                              >
                                <Ico name="edit" size={12} /> Edit Review
                              </button>
                            </div>

                            {/* Star Rating Display */}
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold uppercase tracking-wider text-[#707776] block">
                                Your Rating
                              </label>
                              <div className="p-2 sm:p-2.5 bg-[#FAF9F5] rounded-xl border border-[#E7E1D2] inline-flex items-center gap-2">
                                <StarRatingInput
                                  rating={existingActiveReview.rating || 5}
                                  disabled={true}
                                  size={22}
                                  showLabel={true}
                                  name="existing-rating"
                                />
                              </div>
                            </div>

                            {/* Headline */}
                            {existingActiveReview.title ? (
                              <div className="space-y-1">
                                <label className="text-[11px] font-bold uppercase tracking-wider text-[#707776] block">
                                  Headline
                                </label>
                                <h4 className="text-sm sm:text-base font-bold text-[#171B1B]">
                                  {existingActiveReview.title}
                                </h4>
                              </div>
                            ) : null}

                            {/* Detailed Experience */}
                            {existingActiveReview.comment ? (
                              <div className="space-y-1">
                                <label className="text-[11px] font-bold uppercase tracking-wider text-[#707776] block">
                                  Detailed Experience
                                </label>
                                <p className="text-sm text-[#424753] leading-relaxed whitespace-pre-line bg-[#FAF9F5] p-3.5 rounded-xl border border-[#E7E1D2]">
                                  {existingActiveReview.comment}
                                </p>
                              </div>
                            ) : null}
                          </div>
                        ) : (
                          /* Review Form (New Review or Editing Review) */
                          <div className="space-y-3.5">
                            {isEditingReview && (
                              <div className="flex items-center justify-between pb-2 border-b border-[#E7E1D2]">
                                <span className="text-xs font-bold uppercase tracking-wider text-[#123B3A] flex items-center gap-1.5">
                                  <Ico name="edit" size={13} /> Editing Your Review
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsEditingReview(false);
                                    if (existingActiveReview) {
                                      setReviewRating(existingActiveReview.rating || 0);
                                      setReviewTitle(existingActiveReview.title || '');
                                      setReviewComment(existingActiveReview.comment || '');
                                    }
                                  }}
                                  className="text-xs font-bold text-[#707776] hover:text-[#171B1B] cursor-pointer"
                                >
                                  Cancel Edit
                                </button>
                              </div>
                            )}

                            {/* Interactive Star Rating */}
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold uppercase tracking-wider text-[#707776] block">
                                Rating
                              </label>
                              <div className="p-2.5 sm:p-3 bg-white rounded-xl border border-[#E7E1D2] inline-flex items-center gap-2.5 sm:gap-3 max-w-full shadow-2xs">
                                <StarRatingInput
                                  rating={reviewRating}
                                  onChange={(val) => {
                                    setReviewRating(val);
                                    if (!isInlineReviewOpen && !isEditingReview) setIsInlineReviewOpen(true);
                                  }}
                                  size={24}
                                  showLabel={true}
                                  name="inline-track-rating"
                                />
                              </div>
                            </div>

                            {/* Expandable Review Fields */}
                            {(isInlineReviewOpen || isEditingReview) && (
                              <form onSubmit={handleInlineReviewSubmit} className="space-y-3.5 pt-1 animate-fadeIn">
                                <div>
                                  <label className="text-xs font-bold uppercase tracking-wider text-[#707776] block mb-1">
                                    Headline
                                  </label>
                                  <input
                                    type="text"
                                    value={reviewTitle}
                                    onChange={(e) => setReviewTitle(e.target.value)}
                                    placeholder="e.g. Masterful dial work, exceptional timekeeping"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E1D2] bg-white text-sm text-[#171B1B] focus:border-[#123B3A] focus:ring-1 focus:ring-[#123B3A] outline-none transition-all placeholder:text-[#A0A5A4]"
                                  />
                                </div>

                                <div>
                                  <label className="text-xs font-bold uppercase tracking-wider text-[#707776] block mb-1">
                                    Detailed Experience
                                  </label>
                                  <textarea
                                    rows={3}
                                    value={reviewComment}
                                    onChange={(e) => setReviewComment(e.target.value)}
                                    placeholder="Detail your experience with the craftsmanship, dial finish, and comfort..."
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E1D2] bg-white text-sm text-[#171B1B] focus:border-[#123B3A] focus:ring-1 focus:ring-[#123B3A] outline-none transition-all resize-none placeholder:text-[#A0A5A4]"
                                  />
                                </div>

                                {/* Photo Upload */}
                                <div>
                                  <label className="text-xs font-bold uppercase tracking-wider text-[#707776] block mb-1.5">
                                    Add Photos <span className="text-[#A0A5A4] font-normal normal-case">(optional · up to 5)</span>
                                  </label>
                                  <div className="flex flex-wrap gap-2">
                                    {reviewImages.map((url, idx) => (
                                      <div key={idx} className="relative w-14 h-14 rounded-xl overflow-hidden border border-[#E7E1D2] group">
                                        <img src={url} alt={`Review photo ${idx + 1}`} className="w-full h-full object-cover" />
                                        <button
                                          type="button"
                                          onClick={() => handleRemoveReviewImage(idx)}
                                          className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                                          aria-label="Remove photo"
                                        >
                                          <FiX className="text-white text-sm" />
                                        </button>
                                      </div>
                                    ))}
                                    {reviewImages.length < 5 && (
                                      <button
                                        type="button"
                                        onClick={() => reviewFileInputRef.current?.click()}
                                        disabled={uploadingImages}
                                        className="w-14 h-14 rounded-xl border-2 border-dashed border-[#E7E1D2] flex flex-col items-center justify-center gap-0.5 text-[#A0A5A4] hover:border-[#123B3A] hover:text-[#123B3A] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                        aria-label="Add photo"
                                      >
                                        {uploadingImages ? (
                                          <span className="text-[9px] text-center leading-tight">Uploading…</span>
                                        ) : (
                                          <>
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                            <span className="text-[8px] font-bold uppercase tracking-wider">Photo</span>
                                          </>
                                        )}
                                      </button>
                                    )}
                                  </div>
                                  <input
                                    ref={reviewFileInputRef}
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    className="hidden"
                                    onChange={handleReviewImageSelect}
                                  />
                                </div>

                                <div className="flex items-center justify-end gap-3 pt-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (isEditingReview) {
                                        setIsEditingReview(false);
                                      } else {
                                        setIsInlineReviewOpen(false);
                                        setReviewRating(0);
                                      }
                                    }}
                                    className="sx-btn sx-btn--ghost sx-btn--sm cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="submit"
                                    disabled={isSubmittingReview}
                                    className="sx-btn sx-btn--signal sx-btn--sm font-bold uppercase tracking-wider text-xs cursor-pointer"
                                  >
                                    {isSubmittingReview
                                      ? (isEditingReview ? 'Updating...' : 'Submitting...')
                                      : (isEditingReview ? 'Update Review' : 'Submit Review')}
                                  </button>
                                </div>
                              </form>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Billing box (Endpoint 1) */}
                  {/* subtotal, offerSavings, discountAmount, deliveryCharge, tax, totalAmount */}
                  <div className="ac-billing">
                    <div className="ac-billing__row">
                      <span>Subtotal</span>
                      <span>
                        ₹
                        {formatPrice(
                          liveOrder.subtotal != null
                            ? liveOrder.subtotal
                            : liveOrder.totalAmount
                        )}
                      </span>
                    </div>

                    {Number(liveOrder.offerSavings) > 0 && (
                      <div className="ac-billing__row ac-billing__row--off">
                        <span>Offer savings</span>
                        <span>-₹{formatPrice(liveOrder.offerSavings)}</span>
                      </div>
                    )}

                    {Number(liveOrder.discountAmount) > 0 && (
                      <div className="ac-billing__row ac-billing__row--off">
                        <span>
                          Coupon discount
                          {liveOrder.couponCode ? ` (${liveOrder.couponCode})` : ''}
                        </span>
                        <span>-₹{formatPrice(liveOrder.discountAmount)}</span>
                      </div>
                    )}

                    <div className="ac-billing__row">
                      <span>Delivery</span>
                      <span>
                        {Number(liveOrder.deliveryCharge) === 0
                          ? 'Free'
                          : `₹${formatPrice(liveOrder.deliveryCharge)}`}
                      </span>
                    </div>

                    {Number(liveOrder.tax) > 0 && (
                      <div className="ac-billing__row">
                        <span>Estimated tax</span>
                        <span>₹{formatPrice(liveOrder.tax)}</span>
                      </div>
                    )}

                    <div className="ac-billing__row ac-billing__row--total">
                      <span>Total paid</span>
                      <span>₹{formatPrice(liveOrder.totalAmount)}</span>
                    </div>
                  </div>
                </div>

                <div className="ac-order__foot">
                  {isReturned && (
                    <button
                      type="button"
                      className="sx-btn sx-btn--signal sx-btn--sm"
                      onClick={() => navigate(`/return/${lookupId}?mode=status`)}
                    >
                      View return status
                    </button>
                  )}
                  <button
                    type="button"
                    className="sx-btn sx-btn--line sx-btn--sm"
                    onClick={() => navigate('/help')}
                  >
                    Need help with this order?
                  </button>
                  <button
                    type="button"
                    className="sx-btn sx-btn--ghost sx-btn--sm"
                    onClick={() => navigate('/profile?tab=orders')}
                  >
                    Back to orders
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Endpoint 5: Recommended Products / Inspired by your browsing history */}
          {recommendations.length > 0 && (
            <section className="mt-12 pt-10 border-t border-[#DDE9E4]">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <FiCompass className="text-[#123B3A] text-base" />
                    <span className="font-label-caps text-xs text-[#123B3A] uppercase tracking-widest font-bold">
                      Continue Shopping
                    </span>
                  </div>
                  <h2 className="font-headline-sm text-xl sm:text-2xl text-[#171B1B] font-bold mt-1">
                    Inspired by your browsing history
                  </h2>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/products')}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#123B3A] hover:text-[#C7A66A] transition-colors cursor-pointer group mr-1"
                  >
                    <span>Explore full collection</span>
                    <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => scrollReco('left')}
                      type="button"
                      className="w-9 h-9 rounded-full bg-white border border-[#DDE9E4] hover:bg-[#DDE9E4] text-[#123B3A] flex items-center justify-center transition-colors cursor-pointer shadow-xs"
                      title="Scroll Left"
                      aria-label="Scroll Left"
                    >
                      <FiChevronLeft className="text-lg" />
                    </button>
                    <button
                      onClick={() => scrollReco('right')}
                      type="button"
                      className="w-9 h-9 rounded-full bg-white border border-[#DDE9E4] hover:bg-[#DDE9E4] text-[#123B3A] flex items-center justify-center transition-colors cursor-pointer shadow-xs"
                      title="Scroll Right"
                      aria-label="Scroll Right"
                    >
                      <FiChevronRight className="text-lg" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Horizontal Scroll Rail styled like ProductListRecentlyViewed */}
              <div
                ref={recoScrollerRef}
                className="flex gap-4 sm:gap-5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pb-4 items-stretch scroll-smooth"
              >
                {recommendations.map((item) => (
                  <div
                    key={item.id}
                    className="w-[240px] sm:w-[260px] min-w-[240px] sm:min-w-[260px] max-w-[260px] flex-shrink-0 flex flex-col h-full"
                  >
                    <ProductCard
                      product={item}
                      id={item.id}
                      name={item.name}
                      title={item.name}
                      brand={item.brand}
                      rating={item.rating}
                      reviews={item.reviews}
                      price={item.price}
                      mrp={item.mrp}
                      badge={item.badge}
                      badgeColor={item.badgeColor}
                      image={item.images?.[0]}
                      images={item.images}
                      alt={item.name}
                      actionLabel="Add to Bag"
                      className="h-full"
                      isWishlisted={Boolean(wishlist[item.id])}
                      onWishlistToggle={() => handleWishlistToggle(item.id, item.name)}
                      onClick={() => navigate(`/product/${item.id}`)}
                      onAddToCart={() => handleAddToCart(item.name, item.id)}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {toastNode}
      <MasterFooter />
    </div>
  );
}
