package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.ReturnRequest;
import ecommerce_backend.dto.ReturnResponse;
import ecommerce_backend.entity.Order;
import ecommerce_backend.entity.OrderItem;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.Return;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.OrderRepository;
import ecommerce_backend.repository.ReturnRepository;

@Service
public class ReturnService {

    private static final Logger log =
            LoggerFactory.getLogger(ReturnService.class);

    private static final String NOTIFICATION_TYPE_RETURN = "RETURN";
    private static final String NOTIFICATION_TYPE_REFUND = "REFUND";

    private final ReturnRepository returnRepository;
    private final OrderRepository orderRepository;
    private final NotificationService notificationService;

    public ReturnService(
            ReturnRepository returnRepository,
            OrderRepository orderRepository,
            NotificationService notificationService) {

        this.returnRepository = returnRepository;
        this.orderRepository = orderRepository;
        this.notificationService = notificationService;
    }

    // =========================================================
    // CUSTOMER - CREATE RETURN
    // =========================================================

    @Transactional
    public ReturnResponse createReturn(
            ReturnRequest request,
            User user) {

        if (request.getOrderId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Order ID is required");
        }

        if (request.getReason() == null ||
                request.getReason().trim().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Return reason is required");
        }

        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Order not found"));

        // Customer can only return their own order
        if (order.getUser() == null ||
                !order.getUser().getId().equals(user.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only request a return for your own order");
        }

        // Only delivered orders can be returned
        if (!"DELIVERED".equalsIgnoreCase(order.getStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only delivered orders can be returned");
        }

        // One return request per order
        if (returnRepository.existsByOrder(order)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Return request already exists for this order");
        }

        Return returnRequest = new Return();

        returnRequest.setOrder(order);
        returnRequest.setReason(request.getReason().trim());
        returnRequest.setStatus("PENDING");
        returnRequest.setRequestedDate(LocalDateTime.now());

        Return savedReturn =
                returnRepository.save(returnRequest);

        log.info(
                "Return request created | returnId={} | orderId={} | userId={} | status=PENDING",
                savedReturn.getId(),
                request.getOrderId(),
                user.getId()
        );

        // Customer inbox: return request received
        notificationService.createNotificationSafely(
                user,
                "Return Request Submitted",
                "Your return request for order "
                        + CheckoutService.orderNumber(order.getId())
                        + " has been submitted. We will review it shortly.",
                NOTIFICATION_TYPE_RETURN
        );

        return mapToResponse(savedReturn);
    }

    // =========================================================
    // CUSTOMER - GET MY RETURNS (newest first)
    // =========================================================

    public List<ReturnResponse> getMyReturns(User user) {

        return returnRepository.findByOrderUser(user)
                .stream()
                .sorted(Comparator.comparing(
                        Return::getRequestedDate,
                        Comparator.nullsLast(
                                Comparator.reverseOrder())))
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // =========================================================
    // CUSTOMER - GET RETURN BY ID
    // =========================================================

    public ReturnResponse getMyReturnById(
            Long returnId,
            User user) {

        Return returnRequest = returnRepository.findById(returnId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Return request not found"));

        if (returnRequest.getOrder() == null ||
                returnRequest.getOrder().getUser() == null ||
                !returnRequest.getOrder()
                        .getUser()
                        .getId()
                        .equals(user.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only access your own return requests");
        }

        return mapToResponse(returnRequest);
    }

    // =========================================================
    // ADMIN - GET ALL RETURNS
    // =========================================================

    public List<ReturnResponse> getAllReturns() {

        return returnRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // =========================================================
    // ADMIN - GET RETURNS BY STATUS
    // =========================================================

    public List<ReturnResponse> getReturnsByStatus(String status) {

        if (status == null || status.trim().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status is required");
        }

        String normalizedStatus =
                normalizeStatus(status);

        return returnRepository
                .findByStatus(getDatabaseStatus(normalizedStatus))
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // =========================================================
    // ADMIN - GET RETURN BY ID
    // =========================================================

    public ReturnResponse getReturnByIdForAdmin(
            Long returnId) {

        Return returnRequest = returnRepository.findById(returnId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Return request not found"));

        return mapToResponse(returnRequest);
    }

    // =========================================================
    // ADMIN - UPDATE RETURN STATUS
    // =========================================================

    @Transactional
    public ReturnResponse updateReturnStatus(
            Long returnId,
            String status,
            String adminComment) {

        Return returnRequest = returnRepository.findById(returnId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Return request not found"));

        if (status == null || status.trim().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status is required");
        }

        String newStatus = normalizeStatus(status);

        if (!isValidStatus(newStatus)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid return status. Allowed statuses: " +
                    "PENDING, APPROVED, PICKUP_SCHEDULED, RECEIVED, REFUNDED, REJECTED");
        }

        String currentStatus =
                normalizeStatus(returnRequest.getStatus());

        if ("REFUNDED".equals(currentStatus) ||
                "REJECTED".equals(currentStatus)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Return request has already been finalized");
        }

        // -----------------------------------------------------
        // Status transition validation
        // -----------------------------------------------------

        if ("PENDING".equals(currentStatus)) {

            if (!"APPROVED".equals(newStatus) &&
                    !"REJECTED".equals(newStatus)) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Pending return can only be approved or rejected");
            }
        }

        if ("APPROVED".equals(currentStatus)) {

            if (!"PICKUP_SCHEDULED".equals(newStatus)) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Approved return must be pickup scheduled next");
            }
        }

        if ("PICKUP_SCHEDULED".equals(currentStatus)) {

            if (!"RECEIVED".equals(newStatus)) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Pickup scheduled return must be marked received next");
            }
        }

        if ("RECEIVED".equals(currentStatus)) {

            if (!"REFUNDED".equals(newStatus)) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Received return must be refunded next");
            }
        }

        // -----------------------------------------------------
        // Update
        // -----------------------------------------------------

        returnRequest.setStatus(getDatabaseStatus(newStatus));

        if (adminComment != null) {
            returnRequest.setAdminComment(
                    adminComment.trim());
        }

        returnRequest.setProcessedDate(
                LocalDateTime.now());

        Return updatedReturn =
                returnRepository.save(returnRequest);

        // When the refund is completed, the order itself becomes
        // RETURNED so My Orders / tracking show the right status
        if ("REFUNDED".equals(newStatus) &&
                updatedReturn.getOrder() != null) {

            Order returnedOrder = updatedReturn.getOrder();

            returnedOrder.setStatus("RETURNED");

            orderRepository.save(returnedOrder);
        }

        log.info(
                "Return status updated | returnId={} | orderId={} | from={} | to={}",
                updatedReturn.getId(),
                updatedReturn.getOrder() != null
                        ? updatedReturn.getOrder().getId()
                        : null,
                currentStatus,
                newStatus
        );

        // Customer inbox: tell the customer about the new status
        notifyReturnStatus(updatedReturn, newStatus);

        return mapToResponse(updatedReturn);
    }

    // =========================================================
    // CUSTOMER NOTIFICATION FOR RETURN STATUS CHANGE
    // =========================================================

    private void notifyReturnStatus(
            Return returnRequest,
            String newStatus) {

        Order order = returnRequest.getOrder();

        if (order == null || order.getUser() == null) {
            return;
        }

        String orderRef =
                CheckoutService.orderNumber(order.getId());

        String title;
        String message;
        String type = NOTIFICATION_TYPE_RETURN;

        switch (newStatus) {

            case "APPROVED":
                title = "Return Approved";
                message = "Your return request for order "
                        + orderRef
                        + " has been approved. Pickup will be scheduled soon.";
                break;

            case "PICKUP_SCHEDULED":
                title = "Return Pickup Scheduled";
                message = "Pickup for your return of order "
                        + orderRef
                        + " has been scheduled. Please keep the item ready.";
                break;

            case "RECEIVED":
                title = "Return Received";
                message = "We have received the returned item for order "
                        + orderRef
                        + ". Your refund will be processed shortly.";
                break;

            case "REFUNDED":
                title = "Refund Processed";
                type = NOTIFICATION_TYPE_REFUND;

                String amount = order.getTotalAmount() != null
                        ? " of \u20B9" + String.format(
                                Locale.ENGLISH,
                                "%.2f",
                                order.getTotalAmount())
                        : "";

                message = "Your refund" + amount
                        + " for order " + orderRef
                        + " has been processed.";
                break;

            case "REJECTED":
                title = "Return Request Rejected";

                String comment = returnRequest.getAdminComment();

                message = "Your return request for order "
                        + orderRef
                        + " could not be approved."
                        + (comment != null && !comment.isBlank()
                                ? " Reason: " + comment
                                : "");
                break;

            default:
                return;
        }

        notificationService.createNotificationSafely(
                order.getUser(),
                title,
                message,
                type);
    }

    // =========================================================
    // STATUS NORMALIZATION
    // =========================================================

    private String normalizeStatus(String status) {

        if (status == null) {
            return "";
        }

        String normalized =
                status.trim()
                        .toUpperCase()
                        .replace("-", "_")
                        .replace(" ", "_");

        // Frontend display names
        switch (normalized) {

            case "REQUESTED":
            case "PENDING_APPROVAL":
            case "PENDING":
                return "PENDING";

            case "APPROVED":
                return "APPROVED";

            case "PICKUP_SCHEDULED":
                return "PICKUP_SCHEDULED";

            case "RECEIVED":
                return "RECEIVED";

            case "REFUNDED":
                return "REFUNDED";

            case "REJECTED":
                return "REJECTED";

            // Backward compatibility with old API
            case "COMPLETED":
                return "REFUNDED";

            default:
                return normalized;
        }
    }

    private String getDatabaseStatus(String status) {

        // Keep old COMPLETED records compatible
        if ("REFUNDED".equals(status)) {
            return "REFUNDED";
        }

        return status;
    }

    private boolean isValidStatus(String status) {

        return "PENDING".equals(status) ||
                "APPROVED".equals(status) ||
                "PICKUP_SCHEDULED".equals(status) ||
                "RECEIVED".equals(status) ||
                "REFUNDED".equals(status) ||
                "REJECTED".equals(status);
    }

    // =========================================================
    // MAP ENTITY -> FRONTEND RESPONSE
    // =========================================================

    private ReturnResponse mapToResponse(
            Return returnRequest) {

        Order order = returnRequest.getOrder();

        if (order == null) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Return is not linked to an order");
        }

        User customer = order.getUser();

        String customerName = "-";
        String customerEmail = "-";

        if (customer != null) {

            if (customer.getName() != null) {
                customerName = customer.getName();
            }

            if (customer.getEmail() != null) {
                customerEmail = customer.getEmail();
            }
        }

        // -----------------------------------------------------
        // Product information
        // -----------------------------------------------------

        String productName = "-";
        String variant = "-";
        String category = "-";

        /*
         * Return currently belongs to an Order, not an OrderItem.
         *
         * Therefore, when an order has multiple products,
         * we use the first OrderItem for frontend compatibility.
         */
        if (order.getItems() != null &&
                !order.getItems().isEmpty()) {

            OrderItem item =
                    order.getItems().get(0);

            Product product =
                    item.getProduct();

            if (product != null) {

                if (product.getName() != null) {
                    productName = product.getName();
                }

                if (product.getVariant() != null) {
                    variant = product.getVariant();
                }

                if (product.getCategory() != null) {
                    category = product.getCategory();
                }
            }
        }

        // -----------------------------------------------------
        // Refund amount
        // -----------------------------------------------------

        Double refundAmount =
                order.getTotalAmount();

        if (refundAmount == null) {
            refundAmount = 0.0;
        }

        // -----------------------------------------------------
        // Refund status
        // -----------------------------------------------------

        String normalizedStatus =
                normalizeStatus(returnRequest.getStatus());

        String refundStatus = "-";

        if ("RECEIVED".equals(normalizedStatus) ||
                "PICKUP_SCHEDULED".equals(normalizedStatus)) {

            refundStatus = "Pending";

        } else if ("REFUNDED".equals(normalizedStatus)) {

            refundStatus = "Refunded";
        }

        // -----------------------------------------------------
        // Frontend display status
        // -----------------------------------------------------

        String displayStatus =
                getDisplayStatus(normalizedStatus);

        // -----------------------------------------------------
        // Requested date display
        // -----------------------------------------------------

        String requested =
                returnRequest.getRequestedDate() != null
                        ? returnRequest
                                .getRequestedDate()
                                .toString()
                        : "-";

        // -----------------------------------------------------
        // Shipping address
        // -----------------------------------------------------

        String shippingFullName =
                order.getShippingFullName();

        String shippingMobile =
                order.getShippingMobile();

        String shippingAddress =
                order.getShippingAddress();

        String shippingCity =
                order.getShippingCity();

        String shippingState =
                order.getShippingState();

        String shippingPincode =
                order.getShippingPincode();

        return new ReturnResponse(

                // Basic return
                returnRequest.getId(),

                // Order
                order.getId(),

                "#" + order.getId(),

                // Customer
                customerName,
                customerEmail,

                // Product
                productName,
                variant,
                category,

                // Return reason
                returnRequest.getReason(),

                // Requested date
                returnRequest.getRequestedDate(),

                // Requested display
                requested,

                // Status
                displayStatus,

                // Refund
                refundAmount,
                refundStatus,

                // Order information
                order.getTotalAmount(),
                order.getOrderDate(),
                order.getPaymentMethod(),
                order.getPaymentStatus(),
                order.getTrackingNumber(),

                // Shipping
                shippingFullName,
                shippingMobile,
                shippingAddress,
                shippingCity,
                shippingState,
                shippingPincode,

                // Processing
                returnRequest.getProcessedDate(),
                returnRequest.getAdminComment()
        );
    }

    // =========================================================
    // DISPLAY STATUS FOR REACT FRONTEND
    // =========================================================

    private String getDisplayStatus(String status) {

        switch (status) {

            case "PENDING":
                return "Pending Approval";

            case "APPROVED":
                return "Approved";

            case "PICKUP_SCHEDULED":
                return "Pickup Scheduled";

            case "RECEIVED":
                return "Received";

            case "REFUNDED":
                return "Refunded";

            case "REJECTED":
                return "Rejected";

            default:
                return status;
        }
    }
}