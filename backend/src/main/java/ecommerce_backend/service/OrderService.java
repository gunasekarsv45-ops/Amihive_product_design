package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ecommerce_backend.dto.AdminOrderItemRequest;
import ecommerce_backend.dto.AdminOrderRequest;
import ecommerce_backend.dto.AdminOrderStatusRequest;
import ecommerce_backend.dto.OrderItemResponse;
import ecommerce_backend.dto.OrderRequest;
import ecommerce_backend.dto.OrderResponse;
import ecommerce_backend.dto.TrackingEventResponse;
import ecommerce_backend.dto.TrackingResponse;
import ecommerce_backend.entity.Address;
import ecommerce_backend.entity.CartItem;
import ecommerce_backend.entity.Order;
import ecommerce_backend.entity.OrderItem;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.AddressRepository;
import ecommerce_backend.repository.CartRepository;
import ecommerce_backend.repository.OrderRepository;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.UserRepository;

@Service
public class OrderService {

    private static final Logger log =
            LoggerFactory.getLogger(OrderService.class);

    private static final String NOTIFICATION_TYPE_ORDER = "ORDER";
    private static final String NOTIFICATION_TYPE_RETURN = "RETURN";

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final AddressRepository addressRepository;
    private final NotificationService notificationService;

    public OrderService(
            OrderRepository orderRepository,
            CartRepository cartRepository,
            UserRepository userRepository,
            ProductRepository productRepository,
            AddressRepository addressRepository,
            NotificationService notificationService) {

        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.addressRepository = addressRepository;
        this.notificationService = notificationService;
    }

    // =========================================================
    // CUSTOMER - PLACE ORDER
    // =========================================================

    @Transactional
    public OrderResponse placeOrder(
            Long userId,
            OrderRequest request) {

        if (request == null || request.getAddressId() == null) {
            throw new RuntimeException("Address is required");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Address address = addressRepository.findById(
                request.getAddressId()
        ).orElseThrow(() ->
                new RuntimeException("Address not found"));

        if (address.getUser() == null ||
                !address.getUser().getId().equals(userId)) {

            throw new RuntimeException(
                    "Address does not belong to this user"
            );
        }

        List<CartItem> cartItems =
                cartRepository.findByUserId(userId);

        if (cartItems == null || cartItems.isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        Order order = new Order();

        order.setUser(user);
        order.setOrderDate(LocalDateTime.now());
        order.setStatus("PLACED");

        order.setShippingFullName(
                address.getFullName()
        );

        order.setShippingMobile(
                address.getMobile()
        );

        order.setShippingAddress(
                address.getAddress()
        );

        order.setShippingCity(
                address.getCity()
        );

        order.setShippingState(
                address.getState()
        );

        order.setShippingPincode(
                address.getPincode()
        );

        order.setShippingMethod("STANDARD");
        order.setPaymentMethod("PENDING");
        order.setPaymentStatus("PENDING");

        double totalAmount = 0.0;

        for (CartItem cartItem : cartItems) {

            if (cartItem.getProduct() == null) {
                throw new RuntimeException(
                        "Cart contains an invalid product"
                );
            }

            Product product = cartItem.getProduct();

            if (cartItem.getQuantity() == null ||
                    cartItem.getQuantity() <= 0) {

                throw new RuntimeException(
                        "Invalid quantity for product: "
                                + product.getName()
                );
            }

            if (product.getStock() == null ||
                    product.getStock() < cartItem.getQuantity()) {

                throw new RuntimeException(
                        "Insufficient stock for product: "
                                + product.getName()
                );
            }

            if (product.getPrice() == null) {
                throw new RuntimeException(
                        "Product price is missing: "
                                + product.getName()
                );
            }

            double itemTotal =
                    product.getPrice()
                            * cartItem.getQuantity();

            totalAmount += itemTotal;

            product.setStock(
                    product.getStock()
                            - cartItem.getQuantity()
            );

            productRepository.save(product);

            OrderItem orderItem = new OrderItem();

            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setQuantity(
                    cartItem.getQuantity()
            );
            orderItem.setPrice(
                    product.getPrice()
            );

            order.getItems().add(orderItem);
        }

        order.setTotalAmount(totalAmount);

        Order savedOrder =
                orderRepository.save(order);

        cartRepository.deleteByUserId(userId);

        OrderResponse response =
                convertToResponse(savedOrder);

        log.info(
                "Order placed successfully | orderId={} | userId={} | amount={} | status={}",
                savedOrder.getId(),
                userId,
                savedOrder.getTotalAmount(),
                savedOrder.getStatus()
        );

        // Customer inbox: order placed
        notificationService.createNotificationSafely(
                user,
                "Order Placed Successfully",
                "Your order "
                        + CheckoutService.orderNumber(savedOrder.getId())
                        + " has been placed successfully.",
                NOTIFICATION_TYPE_ORDER
        );

        return response;
    }

    // =========================================================
    // CUSTOMER - GET ALL ORDERS (newest first)
    // =========================================================

    @Transactional(readOnly = true)
    public List<OrderResponse> getOrdersByUser(Long userId) {

        return orderRepository
                .findByUserId(userId)
                .stream()
                .sorted(Comparator.comparing(
                        Order::getOrderDate,
                        Comparator.nullsLast(
                                Comparator.reverseOrder())))
                .map(this::convertToResponse)
                .toList();
    }

    // =========================================================
    // CUSTOMER - GET ONE ORDER
    // =========================================================

    public OrderResponse getOrderById(
            Long orderId,
            Long userId) {

        Order order =
                orderRepository.findById(orderId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Order not found"
                                ));

        if (order.getUser() == null ||
                !order.getUser().getId().equals(userId)) {

            throw new RuntimeException(
                    "Order does not belong to this user"
            );
        }

        return convertToResponse(order);
    }

    // =========================================================
    // CUSTOMER - UPDATE ORDER STATUS
    // (not exposed by any customer endpoint; do not expose as is,
    //  it lets the caller set any status)
    // =========================================================

    public OrderResponse updateOrderStatus(
            Long orderId,
            Long userId,
            String status) {

        Order order =
                orderRepository.findById(orderId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Order not found"
                                ));

        if (order.getUser() == null ||
                !order.getUser().getId().equals(userId)) {

            throw new RuntimeException(
                    "Order does not belong to this user"
            );
        }

        String normalizedStatus =
                normalizeStatus(status);

        validateStatus(normalizedStatus);

        String previousStatus =
                order.getStatus();

        order.setStatus(normalizedStatus);

        Order savedOrder =
                orderRepository.save(order);

        log.info(
                "Customer order status updated | orderId={} | userId={} | from={} | to={}",
                orderId,
                userId,
                previousStatus,
                normalizedStatus
        );

        return convertToResponse(savedOrder);
    }

    // =========================================================
    // CUSTOMER - CANCEL ORDER
    // Allowed only before the order is packed:
    // PLACED, PENDING, PROCESSING. Stock is given back.
    // =========================================================

    @Transactional
    public OrderResponse cancelOrder(
            Long orderId,
            Long userId) {

        Order order =
                orderRepository.findById(orderId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Order not found"
                                ));

        if (order.getUser() == null ||
                !order.getUser().getId().equals(userId)) {

            throw new RuntimeException(
                    "Order does not belong to this user"
            );
        }

        String currentStatus =
                normalizeStatus(order.getStatus());

        if ("CANCELLED".equals(currentStatus)) {

            throw new RuntimeException(
                    "Order already cancelled"
            );
        }

        boolean cancellable =
                "PLACED".equals(currentStatus)
                        || "PENDING".equals(currentStatus)
                        || "PROCESSING".equals(currentStatus);

        if (!cancellable) {

            throw new RuntimeException(
                    "Order cannot be cancelled once it is "
                            + order.getStatus()
            );
        }

        // Give the reserved stock back
        for (OrderItem item : order.getItems()) {

            if (item.getProduct() == null ||
                    item.getQuantity() == null) {
                continue;
            }

            Product product =
                    productRepository
                            .findByIdForUpdate(
                                    item.getProduct().getId())
                            .orElse(null);

            if (product == null) {
                continue;
            }

            int currentStock =
                    product.getStock() == null
                            ? 0 : product.getStock();

            product.setStock(
                    currentStock + item.getQuantity()
            );

            productRepository.save(product);
        }

        String previousStatus =
                order.getStatus();

        order.setStatus("CANCELLED");

        Order savedOrder =
                orderRepository.save(order);

        log.info(
                "Order cancelled | orderId={} | userId={} | from={} | to=CANCELLED",
                orderId,
                userId,
                previousStatus
        );

        // Customer inbox: cancellation confirmed
        notificationService.createNotificationSafely(
                savedOrder.getUser(),
                "Order Cancelled",
                "Your order "
                        + CheckoutService.orderNumber(savedOrder.getId())
                        + " has been cancelled.",
                NOTIFICATION_TYPE_ORDER
        );

        return convertToResponse(savedOrder);
    }

    // =========================================================
    // CUSTOMER - RETURN ORDER (DELIVERED orders only)
    // =========================================================

    @Transactional
    public OrderResponse returnOrder(
            Long orderId,
            Long userId) {

        Order order =
                orderRepository.findById(orderId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Order not found"
                                ));

        if (order.getUser() == null ||
                !order.getUser().getId().equals(userId)) {

            throw new RuntimeException(
                    "Order does not belong to this user"
            );
        }

        String currentStatus =
                normalizeStatus(order.getStatus());

        if ("RETURNED".equals(currentStatus)) {

            throw new RuntimeException(
                    "Order already returned"
            );
        }

        if ("CANCELLED".equals(currentStatus)) {

            throw new RuntimeException(
                    "Cancelled order cannot be returned"
            );
        }

        if (!"DELIVERED".equals(currentStatus)) {

            throw new RuntimeException(
                    "Only delivered orders can be returned"
            );
        }

        String previousStatus =
                order.getStatus();

        order.setStatus("RETURNED");

        Order savedOrder =
                orderRepository.save(order);

        log.info(
                "Order returned | orderId={} | userId={} | from={} | to=RETURNED",
                orderId,
                userId,
                previousStatus
        );

        // Customer inbox: return recorded
        notificationService.createNotificationSafely(
                savedOrder.getUser(),
                "Return Recorded",
                "Your return for order "
                        + CheckoutService.orderNumber(savedOrder.getId())
                        + " has been recorded.",
                NOTIFICATION_TYPE_RETURN
        );

        return convertToResponse(savedOrder);
    }

    // =========================================================
    // CUSTOMER - ORDER TRACKING
    // =========================================================

    public TrackingResponse getOrderTracking(
            Long orderId,
            Long userId) {

        Order order =
                orderRepository.findById(orderId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Order not found"
                                ));

        if (order.getUser() == null ||
                !order.getUser().getId().equals(userId)) {

            throw new RuntimeException(
                    "Order does not belong to this user"
            );
        }

        String status = order.getStatus();

        int currentStep =
                getTrackingStep(status);

        List<TrackingEventResponse> timeline =
                new ArrayList<>();

        // 1. ORDER PLACED
        timeline.add(
                new TrackingEventResponse(
                        "PLACED",
                        "Order Placed",
                        "Order confirmed",
                        currentStep >= 1,
                        order.getOrderDate()
                )
        );

        // 2. PACKED
        timeline.add(
                new TrackingEventResponse(
                        "PACKED",
                        "Packed",
                        "Item packed at seller warehouse",
                        currentStep >= 2,
                        null
                )
        );

        // 3. SHIPPED
        timeline.add(
                new TrackingEventResponse(
                        "SHIPPED",
                        "Shipped",
                        "Handed over to courier partner",
                        currentStep >= 3,
                        null
                )
        );

        // 4. OUT FOR DELIVERY
        timeline.add(
                new TrackingEventResponse(
                        "OUT_FOR_DELIVERY",
                        "Out for Delivery",
                        "Courier partner is on the way",
                        currentStep >= 4,
                        null
                )
        );

        // 5. DELIVERED
        timeline.add(
                new TrackingEventResponse(
                        "DELIVERED",
                        "Delivered",
                        "Package handed to customer",
                        currentStep >= 5,
                        null
                )
        );

        return new TrackingResponse(
                order.getId(),
                status,
                order.getTrackingNumber(),
                null,
                null,
                currentStep,
                timeline
        );
    }

    // =========================================================
    // ADMIN - GET ALL ORDERS
    // =========================================================

    public List<OrderResponse> getAllOrders() {

        return orderRepository
                .findAllByOrderByOrderDateDesc()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // =========================================================
    // ADMIN - GET ONE ORDER
    // =========================================================

    public OrderResponse getOrderByIdForAdmin(
            Long orderId) {

        Order order =
                orderRepository.findById(orderId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Order not found"
                                ));

        return convertToResponse(order);
    }

    // =========================================================
    // ADMIN - CREATE ORDER
    // =========================================================

    @Transactional
    public OrderResponse createAdminOrder(
            AdminOrderRequest request) {

        if (request == null) {
            throw new RuntimeException(
                    "Order request is required"
            );
        }

        if (request.getCustomerEmail() == null ||
                request.getCustomerEmail().isBlank()) {

            throw new RuntimeException(
                    "Customer email is required"
            );
        }

        if (request.getItems() == null ||
                request.getItems().isEmpty()) {

            throw new RuntimeException(
                    "At least one order item is required"
            );
        }

        User user =
                userRepository.findByEmail(
                        request.getCustomerEmail().trim()
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Customer not found with email: "
                                        + request.getCustomerEmail()
                        ));

        Order order = new Order();

        order.setUser(user);
        order.setOrderDate(LocalDateTime.now());

        String orderStatus =
                normalizeStatus(
                        request.getOrderStatus()
                );

        if (orderStatus == null ||
                orderStatus.isBlank()) {

            orderStatus = "PENDING";
        }

        validateAdminCreateStatus(orderStatus);

        order.setStatus(orderStatus);

        order.setShippingFullName(
                getCustomerName(request, user)
        );

        order.setShippingMobile(
                getCustomerMobile(request, user)
        );

        order.setShippingAddress(
                request.getShippingAddress()
        );

        order.setShippingCity(
                request.getShippingCity()
        );

        order.setShippingState(
                request.getShippingState()
        );

        order.setShippingPincode(
                request.getShippingPincode()
        );

        String shippingMethod =
                normalizeShippingMethod(
                        request.getShippingMethod()
                );

        order.setShippingMethod(shippingMethod);

        order.setPaymentMethod(
                normalizeValue(
                        request.getPaymentMethod()
                )
        );

        order.setPaymentStatus(
                normalizeValue(
                        request.getPaymentStatus()
                )
        );

        order.setInternalNote(
                request.getInternalNote()
        );

        double subtotal = 0.0;

        for (AdminOrderItemRequest itemRequest :
                request.getItems()) {

            if (itemRequest == null ||
                    itemRequest.getProductId() == null) {

                throw new RuntimeException(
                        "Product ID is required"
                );
            }

            if (itemRequest.getQuantity() == null ||
                    itemRequest.getQuantity() <= 0) {

                throw new RuntimeException(
                        "Product quantity must be greater than zero"
                );
            }

            Product product =
                    productRepository.findById(
                            itemRequest.getProductId()
                    ).orElseThrow(() ->
                            new RuntimeException(
                                    "Product not found: "
                                            + itemRequest.getProductId()
                            ));

            if (product.getStock() == null ||
                    product.getStock()
                            < itemRequest.getQuantity()) {

                throw new RuntimeException(
                        "Insufficient stock for product: "
                                + product.getName()
                );
            }

            if (product.getPrice() == null) {
                throw new RuntimeException(
                        "Product price is missing: "
                                + product.getName()
                );
            }

            double itemTotal =
                    product.getPrice()
                            * itemRequest.getQuantity();

            subtotal += itemTotal;

            product.setStock(
                    product.getStock()
                            - itemRequest.getQuantity()
            );

            productRepository.save(product);

            OrderItem orderItem =
                    new OrderItem();

            orderItem.setOrder(order);
            orderItem.setProduct(product);

            orderItem.setQuantity(
                    itemRequest.getQuantity()
            );

            orderItem.setPrice(
                    product.getPrice()
            );

            order.getItems().add(orderItem);
        }

        double shippingCharge =
                getShippingCharge(shippingMethod);

        order.setTotalAmount(
                subtotal + shippingCharge
        );

        Order savedOrder =
                orderRepository.save(order);

        log.info(
                "Admin order created | orderId={} | customerId={} | amount={} | status={}",
                savedOrder.getId(),
                user.getId(),
                savedOrder.getTotalAmount(),
                savedOrder.getStatus()
        );

        // Customer inbox: an order was created for the customer
        notificationService.createNotificationSafely(
                user,
                "Order Placed Successfully",
                "Your order "
                        + CheckoutService.orderNumber(savedOrder.getId())
                        + " has been placed successfully.",
                NOTIFICATION_TYPE_ORDER
        );

        return convertToResponse(savedOrder);
    }

    // =========================================================
    // ADMIN - UPDATE ORDER STATUS
    // =========================================================

    /*
     * Existing method retained for compatibility.
     */
    public OrderResponse updateOrderStatus(
            Long orderId,
            String status) {

        return updateOrderStatus(
                orderId,
                status,
                null,
                null,
                null
        );
    }

    // =========================================================
    // ADMIN - UPDATE ORDER STATUS
    // =========================================================

    /*
     * This is the method required by AdminOrderController.
     */
    public OrderResponse updateOrderStatusForAdmin(
            Long orderId,
            AdminOrderStatusRequest request) {

        if (request == null) {
            throw new RuntimeException(
                    "Status request is required"
            );
        }

        return updateOrderStatus(
                orderId,
                request.getStatus(),
                request.getNote(),
                request.getTracking(),
                request.getNotify()
        );
    }

    // =========================================================
    // ADMIN - INTERNAL STATUS UPDATE
    // =========================================================

    private OrderResponse updateOrderStatus(
            Long orderId,
            String status,
            String note,
            String tracking,
            Boolean notify) {

        Order order =
                orderRepository.findById(orderId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Order not found"
                                ));

        String normalizedStatus =
                normalizeStatus(status);

        validateStatus(normalizedStatus);

        String previousStatus =
                order.getStatus();

        order.setStatus(normalizedStatus);

        if (note != null &&
                !note.isBlank()) {

            order.setInternalNote(
                    note.trim()
            );
        }

        if (tracking != null &&
                !tracking.isBlank()) {

            order.setTrackingNumber(
                    tracking.trim()
            );
        }

        Order savedOrder =
                orderRepository.save(order);

        log.info(
                "Admin order status updated | orderId={} | from={} | to={} | trackingUpdated={} | notificationRequested={}",
                savedOrder.getId(),
                previousStatus,
                normalizedStatus,
                tracking != null && !tracking.isBlank(),
                !Boolean.FALSE.equals(notify)
        );

        /*
         * Customer inbox notification.
         *
         * Sent when the status really changed. If the admin screen
         * sends notify=false (checkbox off), the customer is not
         * notified. notify missing or true means notify.
         */
        boolean statusChanged =
                previousStatus == null ||
                !previousStatus.equalsIgnoreCase(
                        normalizedStatus);

        if (statusChanged &&
                !Boolean.FALSE.equals(notify)) {

            notifyOrderStatus(savedOrder, normalizedStatus);
        }

        return convertToResponse(savedOrder);
    }

    // =========================================================
    // CUSTOMER NOTIFICATION FOR ORDER STATUS CHANGE
    // =========================================================

    private void notifyOrderStatus(
            Order order,
            String status) {

        if (order.getUser() == null) {
            return;
        }

        String orderRef =
                CheckoutService.orderNumber(order.getId());

        String type = NOTIFICATION_TYPE_ORDER;
        String title;
        String message;

        switch (status) {

            case "PROCESSING":
                title = "Order Being Processed";
                message = "Your order " + orderRef
                        + " is being processed.";
                break;

            case "PACKED":
                title = "Order Packed";
                message = "Your order " + orderRef
                        + " has been packed and will be shipped soon.";
                break;

            case "SHIPPED":
                title = "Order Shipped";

                String trackingNumber = order.getTrackingNumber();

                message = "Your order " + orderRef
                        + " has been shipped."
                        + (trackingNumber != null
                                && !trackingNumber.isBlank()
                                ? " Tracking number: "
                                        + trackingNumber + "."
                                : "");
                break;

            case "OUT_FOR_DELIVERY":
                title = "Out for Delivery";
                message = "Your order " + orderRef
                        + " is out for delivery and will reach you soon.";
                break;

            case "DELIVERED":
                title = "Order Delivered";
                message = "Your order " + orderRef
                        + " has been delivered. Thank you for shopping with us!";
                break;

            case "CANCELLED":
                title = "Order Cancelled";
                message = "Your order " + orderRef
                        + " has been cancelled.";
                break;

            case "RETURNED":
                title = "Order Returned";
                type = NOTIFICATION_TYPE_RETURN;
                message = "Your order " + orderRef
                        + " has been marked as returned.";
                break;

            default:
                // PLACED / PENDING need no message
                return;
        }

        notificationService.createNotificationSafely(
                order.getUser(),
                title,
                message,
                type);
    }

    // =========================================================
    // TRACKING STEP
    // =========================================================

    private int getTrackingStep(
            String status) {

        if (status == null) {
            return 1;
        }

        return switch (
                status.trim().toUpperCase()) {

            case "PLACED",
                 "PENDING",
                 "PROCESSING" -> 1;

            case "PACKED" -> 2;

            case "SHIPPED" -> 3;

            case "OUT_FOR_DELIVERY" -> 4;

            case "DELIVERED" -> 5;

            default -> 1;
        };
    }

    // =========================================================
    // NORMALIZE STATUS
    // =========================================================

    private String normalizeStatus(
            String status) {

        if (status == null ||
                status.isBlank()) {

            return null;
        }

        String normalized =
                status.trim()
                        .toUpperCase()
                        .replace("-", "_")
                        .replace(" ", "_");

        return switch (normalized) {

            case "OUTFORDELIVERY" ->
                    "OUT_FOR_DELIVERY";

            case "OUT_FOR_DELIVERY" ->
                    "OUT_FOR_DELIVERY";

            case "PENDING" ->
                    "PENDING";

            case "PROCESSING" ->
                    "PROCESSING";

            case "PACKED" ->
                    "PACKED";

            case "SHIPPED" ->
                    "SHIPPED";

            case "DELIVERED" ->
                    "DELIVERED";

            case "PLACED" ->
                    "PLACED";

            case "CANCELLED",
                 "CANCELED" ->
                    "CANCELLED";

            case "RETURNED" ->
                    "RETURNED";

            default ->
                    normalized;
        };
    }

    // =========================================================
    // VALIDATE STATUS
    // =========================================================

    private void validateStatus(
            String status) {

        if (status == null ||
                status.isBlank()) {

            throw new RuntimeException(
                    "Status is required"
            );
        }

        switch (status) {

            case "PENDING":
            case "PLACED":
            case "PROCESSING":
            case "PACKED":
            case "SHIPPED":
            case "OUT_FOR_DELIVERY":
            case "DELIVERED":
            case "CANCELLED":
            case "RETURNED":
                break;

            default:
                throw new RuntimeException(
                        "Invalid order status: "
                                + status
                );
        }
    }

    // =========================================================
    // VALIDATE ADMIN CREATE STATUS
    // =========================================================

    private void validateAdminCreateStatus(
            String status) {

        switch (status) {

            case "PENDING":
            case "PROCESSING":
            case "PACKED":
            case "SHIPPED":
                break;

            default:
                throw new RuntimeException(
                        "Invalid order creation status: "
                                + status
                );
        }
    }

    // =========================================================
    // NORMALIZE SHIPPING METHOD
    // =========================================================

    private String normalizeShippingMethod(
            String shippingMethod) {

        if (shippingMethod == null ||
                shippingMethod.isBlank()) {

            return "STANDARD";
        }

        String normalized =
                shippingMethod.trim()
                        .toUpperCase()
                        .replace("-", "_")
                        .replace(" ", "_");

        switch (normalized) {

            case "STANDARD":
                return "STANDARD";

            case "EXPRESS":
                return "EXPRESS";

            case "SAME_DAY":
            case "SAMEDAY":
                return "SAME_DAY";

            case "COD":
                return "COD";

            default:
                throw new RuntimeException(
                        "Invalid shipping method: "
                                + shippingMethod
                );
        }
    }

    // =========================================================
    // SHIPPING CHARGE
    // =========================================================

    private double getShippingCharge(
            String shippingMethod) {

        if (shippingMethod == null) {
            return 0.0;
        }

        return switch (shippingMethod) {

            case "EXPRESS" ->
                    199.0;

            case "SAME_DAY" ->
                    349.0;

            case "STANDARD",
                 "COD" ->
                    0.0;

            default ->
                    0.0;
        };
    }

    // =========================================================
    // NORMALIZE STRING VALUE
    // =========================================================

    private String normalizeValue(
            String value) {

        if (value == null ||
                value.isBlank()) {

            return null;
        }

        return value.trim().toUpperCase();
    }

    // =========================================================
    // CUSTOMER NAME
    // =========================================================

    private String getCustomerName(
            AdminOrderRequest request,
            User user) {

        if (request.getCustomerName() != null &&
                !request.getCustomerName().isBlank()) {

            return request.getCustomerName().trim();
        }

        return user.getName();
    }

    // =========================================================
    // CUSTOMER MOBILE
    // =========================================================

    private String getCustomerMobile(
            AdminOrderRequest request,
            User user) {

        if (request.getCustomerMobile() != null &&
                !request.getCustomerMobile().isBlank()) {

            return request.getCustomerMobile().trim();
        }

        return user.getMobile();
    }

    // =========================================================
    // CONVERT ORDER TO RESPONSE
    // =========================================================

    private OrderResponse convertToResponse(Order order) {

        List<OrderItemResponse> itemResponses =
                order.getItems()
                        .stream()
                        .map(this::convertItemToResponse)
                        .toList();

        OrderResponse response = new OrderResponse(
                order.getId(),
                order.getTotalAmount(),
                order.getStatus(),
                order.getOrderDate(),

                // Customer
                order.getUser() != null
                        ? order.getUser().getId()
                        : null,

                order.getUser() != null
                        ? order.getUser().getName()
                        : null,

                order.getUser() != null
                        ? order.getUser().getEmail()
                        : null,

                order.getUser() != null
                        ? order.getUser().getMobile()
                        : null,

                // Shipping
                order.getShippingFullName(),
                order.getShippingMobile(),
                order.getShippingAddress(),
                order.getShippingCity(),
                order.getShippingState(),
                order.getShippingPincode(),
                order.getShippingMethod(),

                // Payment
                order.getPaymentMethod(),
                order.getPaymentStatus(),

                // Admin
                order.getTrackingNumber(),
                order.getInternalNote(),

                // Items
                itemResponses
        );

        // The constructor above does not carry customer fields,
        // so set them explicitly
        if (order.getUser() != null) {
            response.setCustomerId(order.getUser().getId());
            response.setCustomerName(order.getUser().getName());
            response.setCustomerEmail(order.getUser().getEmail());
            response.setCustomerMobile(order.getUser().getMobile());
        }

        // Order number + price breakdown.
        // Older orders (placed before these columns existed) fall back
        // to values derived from totalAmount.
        double total = order.getTotalAmount() == null
                ? 0.0 : order.getTotalAmount();

        response.setOrderNumber(
                CheckoutService.orderNumber(order.getId()));

        response.setSubtotal(
                order.getSubtotal() != null
                        ? order.getSubtotal() : total);

        response.setOfferSavings(
                order.getOfferSavings() != null
                        ? order.getOfferSavings() : 0.0);

        response.setCouponCode(order.getCouponCode());

        response.setDiscountAmount(
                order.getDiscountAmount() != null
                        ? order.getDiscountAmount() : 0.0);

        response.setDeliveryCharge(
                order.getDeliveryCharge() != null
                        ? order.getDeliveryCharge() : 0.0);

        response.setTax(
                order.getTax() != null
                        ? order.getTax()
                        : (double) Math.round(total * 18.0 / 118.0));

        if (order.getEstimatedDelivery() != null) {
            response.setEstimatedDelivery(order.getEstimatedDelivery());
        } else if (order.getOrderDate() != null) {
            response.setEstimatedDelivery(
                    order.getOrderDate().toLocalDate()
                            .plusDays(CheckoutService.DELIVERY_DAYS));
        }

        return response;
    }

    // =========================================================
    // CONVERT ORDER ITEM TO RESPONSE
    // =========================================================

    private OrderItemResponse convertItemToResponse(
            OrderItem item) {

        Product product =
                item.getProduct();

        if (product == null) {

            return new OrderItemResponse(
                    item.getId(),
                    null,
                    null,
                    null,
                    item.getQuantity(),
                    item.getPrice()
            );
        }

        return new OrderItemResponse(
                item.getId(),
                product.getId(),
                product.getName(),
                product.getImageUrl(),
                item.getQuantity(),
                item.getPrice(),
                product.getVariant(),
                product.getSku()
        );
    }
}