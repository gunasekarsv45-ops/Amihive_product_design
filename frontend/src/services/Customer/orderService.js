import api, { imgUrl } from "../auth/api";

/**
 * Normalizes backend OrderResponse to consistent UI model
 * Backend OrderResponse: id, orderNumber, totalAmount, status, orderDate, subtotal,
 * offerSavings, couponCode, discountAmount, deliveryCharge, tax, estimatedDelivery,
 * shippingFullName, shippingMobile, shippingAddress, shippingCity, shippingState,
 * shippingPincode, paymentMethod, paymentStatus, trackingNumber, items[]
 *
 * OrderItemResponse: id, productId, productName, imageUrl, quantity, price, variant, sku
 */
export const normalizeOrder = (raw) => {
  if (!raw) return null;

  // Status mapping: backend status enum -> UI filter categories
  // transit: PENDING, CONFIRMED, PROCESSING, SHIPPED, OUT_FOR_DELIVERY, DISPATCHED
  // delivered: DELIVERED, COMPLETED
  // returned: RETURN_REQUESTED, RETURN_APPROVED, RETURNED, REFUNDED, REFUND_PROCESSING
  // cancelled: CANCELLED, CANCELED
  const rawStatus = String(raw.status || '').toUpperCase();
  let uiStatus = 'transit';

  if (['DELIVERED', 'COMPLETED'].includes(rawStatus)) {
    uiStatus = 'delivered';
  } else if (
    ['RETURN_REQUESTED', 'RETURN_APPROVED', 'RETURNED', 'REFUNDED', 'REFUND_PROCESSING'].includes(rawStatus)
  ) {
    uiStatus = 'returned';
  } else if (['CANCELLED', 'CANCELED'].includes(rawStatus)) {
    uiStatus = 'cancelled';
  } else {
    uiStatus = 'transit';
  }

  // Stepper index for tracking (0: Ordered, 1: Packed, 2: Shipped, 3: Out for delivery, 4: Delivered)
  let step = 0;
  if (['CONFIRMED', 'PROCESSING', 'PACKED'].includes(rawStatus)) {
    step = 1;
  } else if (['SHIPPED', 'DISPATCHED'].includes(rawStatus)) {
    step = 2;
  } else if (rawStatus === 'OUT_FOR_DELIVERY') {
    step = 3;
  } else if (['DELIVERED', 'COMPLETED'].includes(rawStatus)) {
    step = 4;
  }

  // Friendly formatted dates
  const formatFriendlyDate = (d) => {
    if (!d) return 'Recent';
    try {
      const dt = new Date(d);
      if (isNaN(dt.getTime())) return String(d);
      return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return String(d);
    }
  };

  const orderDate = formatFriendlyDate(raw.orderDate);
  const estimatedDelivery = raw.estimatedDelivery
    ? formatFriendlyDate(raw.estimatedDelivery)
    : '—';

  const shippingFullName =
    raw.shippingFullName ||
    raw.shipping?.fullName ||
    raw.shipTo ||
    raw.userName ||
    '—';

  const fullAddress = [
    raw.shippingAddress,
    raw.shippingCity,
    raw.shippingState,
    raw.shippingPincode,
  ]
    .filter(Boolean)
    .join(', ');

  const items = Array.isArray(raw.items)
    ? raw.items.map((it) => {
        const pid = it.productId || it.pid || it.id;
        const name = it.productName || it.name || 'Product';
        const rawImg = it.imageUrl || it.image || '';
        const image = rawImg ? (rawImg.startsWith('http') ? rawImg : imgUrl(rawImg)) : '';
        const price = it.price != null ? Number(it.price) : 0;
        const qty = it.quantity ?? it.qty ?? 1;
        const sub = it.variant || it.sku || '';

        return {
          id: it.id || pid,
          productId: pid,
          pid,
          name,
          productName: name,
          imageUrl: image,
          image,
          quantity: qty,
          qty,
          price,
          sub,
          variant: it.variant || '',
          sku: it.sku || '',
        };
      })
    : [];

  const totalAmount =
    raw.totalAmount != null
      ? Number(raw.totalAmount)
      : raw.total != null
      ? Number(raw.total)
      : 0;

  return {
    ...raw,
    id: raw.id,
    orderNumber: raw.orderNumber || (raw.id ? `AMH-${raw.id}` : '—'),
    status: uiStatus,
    backendStatus: rawStatus,
    orderDate,
    date: orderDate,
    rawOrderDate: raw.orderDate,
    estimatedDelivery,
    eta: estimatedDelivery,
    totalAmount,
    total: totalAmount,
    subtotal: raw.subtotal != null ? Number(raw.subtotal) : totalAmount,
    offerSavings: raw.offerSavings != null ? Number(raw.offerSavings) : 0,
    discountAmount: raw.discountAmount != null ? Number(raw.discountAmount) : 0,
    deliveryCharge: raw.deliveryCharge != null ? Number(raw.deliveryCharge) : 0,
    tax: raw.tax != null ? Number(raw.tax) : 0,
    couponCode: raw.couponCode || '',
    shippingFullName,
    shipTo: shippingFullName,
    shippingMobile: raw.shippingMobile || '',
    address: fullAddress || '—',
    paymentMethod: raw.paymentMethod || '—',
    paymentStatus: raw.paymentStatus || '—',
    trackingNumber: raw.trackingNumber || '',
    tracking: raw.trackingNumber || '',
    courier: raw.carrier || raw.courier || (raw.trackingNumber ? `Standard Delivery · AWB ${raw.trackingNumber}` : 'Standard Courier Partner'),
    step,
    items,
  };
};

/**
 * 3.3 My Orders API Service
 * Using standard Axios HTTP calls returning Promises.
 */
export const orderService = {
  /**
   * GET /api/orders
   * Orders list, newest first.
   */
  getOrders: (config = {}) => {
    return api.get("/orders", config);
  },

  /**
   * GET /api/orders/{orderId}
   * Single order detail (internalNote is hidden for customers).
   */
  getOrderById: (orderId, config = {}) => {
    return api.get(`/orders/${orderId}`, config);
  },

  /**
   * GET /api/orders/{orderId}/tracking
   * Track package data (Response: TrackingResponse).
   */
  getOrderTracking: (orderId, config = {}) => {
    return api.get(`/orders/${orderId}/tracking`, config);
  },

  /**
   * PUT /api/orders/{orderId}/cancel
   * Cancel order (allowed on unfulfilled orders).
   */
  cancelOrder: (orderId, payload = {}, config = {}) => {
    return api.put(`/orders/${orderId}/cancel`, payload, config);
  },

  /**
   * PUT /api/orders/{orderId}/return
   * Return request for DELIVERED orders (one per order). Body: { reason }
   */
  returnOrder: (orderId, payload = {}, config = {}) => {
    return api.put(`/orders/${orderId}/return`, payload, config);
  },

  /**
   * POST /api/returns
   * Same return workflow, direct: Body: { orderId, reason }
   */
  createReturn: (payload, config = {}) => {
    return api.post("/returns", payload, config);
  },

  /**
   * GET /api/returns/{orderId} or /api/returns?orderId={orderId}
   * Refund / return status page.
   */
  getReturnStatus: (orderId, config = {}) => {
    return api.get(`/returns/${orderId}`, config).catch(() => {
      return api.get("/returns", {
        ...config,
        params: { orderId, ...(config.params || {}) },
      });
    });
  },
};

export default orderService;
