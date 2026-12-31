package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ecommerce_backend.dto.PaymentRefundRequest;
import ecommerce_backend.dto.PaymentRequest;
import ecommerce_backend.dto.PaymentResponse;
import ecommerce_backend.dto.PaymentStatusRequest;
import ecommerce_backend.entity.Order;
import ecommerce_backend.entity.Payment;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.OrderRepository;
import ecommerce_backend.repository.PaymentRepository;
import ecommerce_backend.repository.UserRepository;

@Service
public class PaymentService {

    private static final Logger log =
            LoggerFactory.getLogger(PaymentService.class);

    private static final String NOTIFICATION_TYPE_PAYMENT = "PAYMENT";
    private static final String NOTIFICATION_TYPE_REFUND = "REFUND";

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Value("${payment.commission.rate:10.0}")
    private Double commissionRate;

    public PaymentService(
            PaymentRepository paymentRepository,
            OrderRepository orderRepository,
            UserRepository userRepository,
            NotificationService notificationService) {

        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    // =========================================================
    // CREATE PAYMENT
    // =========================================================

    @Transactional
    public PaymentResponse createPayment(
            String email,
            PaymentRequest request) {

        log.info(
                "Payment creation started | email={}",
                maskEmail(email)
        );

        if (request == null) {
            log.warn(
                    "Payment creation failed | reason=payment_request_null"
            );

            throw new RuntimeException(
                    "Payment request cannot be null");
        }

        if (request.getOrderId() == null) {
            log.warn(
                    "Payment creation failed | reason=order_id_missing"
            );

            throw new RuntimeException(
                    "Order ID is required");
        }

        if (request.getPaymentMethod() == null ||
                request.getPaymentMethod().trim().isEmpty()) {

            log.warn(
                    "Payment creation failed | orderId={} | reason=payment_method_missing",
                    request.getOrderId()
            );

            throw new RuntimeException(
                    "Payment method is required");
        }

        // ---------------------------------------------------------
        // Find authenticated user
        // ---------------------------------------------------------

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found"));

        // ---------------------------------------------------------
        // Find order
        // ---------------------------------------------------------

        Order order = orderRepository.findById(
                        request.getOrderId())
                .orElseThrow(() ->
                        new RuntimeException(
                                "Order not found"));

        // ---------------------------------------------------------
        // Verify order belongs to user
        // ---------------------------------------------------------

        if (order.getUser() == null ||
                order.getUser().getId() == null ||
                !order.getUser().getId().equals(user.getId())) {

            log.warn(
                    "Payment creation unauthorized | orderId={} | userId={}",
                    request.getOrderId(),
                    user.getId()
            );

            throw new RuntimeException(
                    "You are not authorized to pay for this order");
        }

        // ---------------------------------------------------------
        // Validate amount
        // ---------------------------------------------------------

        if (order.getTotalAmount() == null ||
                order.getTotalAmount() <= 0) {

            log.warn(
                    "Payment creation failed | orderId={} | userId={} | reason=invalid_order_amount",
                    order.getId(),
                    user.getId()
            );

            throw new RuntimeException(
                    "Invalid order amount");
        }

        // ---------------------------------------------------------
        // Prevent payment for already paid order
        // ---------------------------------------------------------

        if (order.getPaymentStatus() != null &&
                "PAID".equalsIgnoreCase(
                        order.getPaymentStatus())) {

            log.warn(
                    "Payment creation rejected | orderId={} | userId={} | reason=order_already_paid",
                    order.getId(),
                    user.getId()
            );

            throw new RuntimeException(
                    "Order is already paid");
        }

        // ---------------------------------------------------------
        // Prevent duplicate pending payment
        // ---------------------------------------------------------

        Payment existingPending =
                paymentRepository
                        .findFirstByOrderIdAndStatus(
                                order.getId(),
                                "PENDING")
                        .orElse(null);

        if (existingPending != null) {

            log.info(
                    "Existing pending payment returned | paymentId={} | orderId={} | userId={}",
                    existingPending.getId(),
                    order.getId(),
                    user.getId()
            );

            return mapToResponse(existingPending);
        }

        // ---------------------------------------------------------
        // Prevent duplicate transaction reference
        // ---------------------------------------------------------

        if (request.getTransactionReference() != null &&
                !request.getTransactionReference()
                        .trim()
                        .isEmpty()) {

            String reference =
                    request.getTransactionReference()
                            .trim();

            if (paymentRepository
                    .findByTransactionReference(reference)
                    .isPresent()) {

                log.warn(
                        "Payment creation rejected | orderId={} | userId={} | reason=duplicate_transaction_reference",
                        order.getId(),
                        user.getId()
                );

                throw new RuntimeException(
                        "Transaction reference already exists");
            }
        }

        // ---------------------------------------------------------
        // Create payment
        // ---------------------------------------------------------

        Payment payment = new Payment();

        payment.setOrder(order);
        payment.setUser(user);

        payment.setAmount(
                round(order.getTotalAmount()));

        payment.setPaymentMethod(
                request.getPaymentMethod()
                        .trim()
                        .toUpperCase());

        // ---------------------------------------------------------
        // Gateway
        // ---------------------------------------------------------

        String gateway = request.getGateway();

        if (gateway == null ||
                gateway.trim().isEmpty()) {

            gateway = "MANUAL";
        }

        payment.setGateway(
                gateway.trim().toUpperCase());

        // ---------------------------------------------------------
        // Transaction reference
        // ---------------------------------------------------------

        if (request.getTransactionReference() != null &&
                !request.getTransactionReference()
                        .trim()
                        .isEmpty()) {

            payment.setTransactionReference(
                    request.getTransactionReference()
                            .trim());
        }

        // ---------------------------------------------------------
        // Initial payment status
        // ---------------------------------------------------------

        payment.setStatus("PENDING");

        // ---------------------------------------------------------
        // Commission initially zero
        // ---------------------------------------------------------

        payment.setCommissionRate(
                commissionRate);

        payment.setCommissionAmount(0.0);

        payment.setNetAmount(
                round(order.getTotalAmount()));

        // ---------------------------------------------------------
        // Timestamp
        // ---------------------------------------------------------

        payment.setCreatedAt(
                LocalDateTime.now());

        // ---------------------------------------------------------
        // Save payment
        // ---------------------------------------------------------

        Payment savedPayment =
                paymentRepository.save(payment);

        log.info(
                "Payment created | paymentId={} | orderId={} | userId={} | amount={} | method={} | gateway={} | status=PENDING",
                savedPayment.getId(),
                order.getId(),
                user.getId(),
                savedPayment.getAmount(),
                savedPayment.getPaymentMethod(),
                savedPayment.getGateway()
        );

        // ---------------------------------------------------------
        // Synchronize Order payment information
        // ---------------------------------------------------------

        order.setPaymentMethod(
                payment.getPaymentMethod());

        order.setPaymentStatus("PENDING");

        orderRepository.save(order);

        log.info(
                "Order payment status synchronized | orderId={} | userId={} | status=PENDING",
                order.getId(),
                user.getId()
        );

        return mapToResponse(savedPayment);
    }

    // =========================================================
    // UPDATE PAYMENT STATUS
    // =========================================================

    @Transactional
    public PaymentResponse updatePaymentStatus(
            Long paymentId,
            PaymentStatusRequest request) {

        log.info(
                "Payment status update started | paymentId={}",
                paymentId
        );

        // ---------------------------------------------------------
        // Find payment
        // ---------------------------------------------------------

        Payment payment =
                paymentRepository.findById(paymentId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Payment not found"));

        // ---------------------------------------------------------
        // Validate request
        // ---------------------------------------------------------

        if (request == null) {

            log.warn(
                    "Payment status update failed | paymentId={} | reason=status_request_null",
                    paymentId
            );

            throw new RuntimeException(
                    "Payment status request cannot be null");
        }

        if (request.getStatus() == null ||
                request.getStatus().trim().isEmpty()) {

            log.warn(
                    "Payment status update failed | paymentId={} | reason=status_missing",
                    paymentId
            );

            throw new RuntimeException(
                    "Payment status is required");
        }

        String newStatus =
                request.getStatus()
                        .trim()
                        .toUpperCase();

        validateStatus(newStatus);

        String currentStatus =
                payment.getStatus();

        if (currentStatus != null) {
            currentStatus =
                    currentStatus.trim()
                            .toUpperCase();
        }

        // ---------------------------------------------------------
        // Prevent invalid status transitions
        // ---------------------------------------------------------

        if ("REFUNDED".equals(currentStatus)) {

            log.warn(
                    "Payment status update rejected | paymentId={} | from=REFUNDED | requestedStatus={}",
                    paymentId,
                    newStatus
            );

            throw new RuntimeException(
                    "Refunded payment cannot be changed");
        }

        if ("SUCCESS".equals(currentStatus) &&
                !"SUCCESS".equals(newStatus)) {

            log.warn(
                    "Payment status update rejected | paymentId={} | from=SUCCESS | requestedStatus={}",
                    paymentId,
                    newStatus
            );

            throw new RuntimeException(
                    "Successful payment cannot be changed to this status");
        }

        // ---------------------------------------------------------
        // Transaction reference
        // ---------------------------------------------------------

        if (request.getTransactionReference() != null &&
                !request.getTransactionReference()
                        .trim()
                        .isEmpty()) {

            String reference =
                    request.getTransactionReference()
                            .trim();

            Payment duplicate =
                    paymentRepository
                            .findByTransactionReference(
                                    reference)
                            .orElse(null);

            if (duplicate != null &&
                    !duplicate.getId()
                            .equals(paymentId)) {

                log.warn(
                        "Payment status update rejected | paymentId={} | reason=duplicate_transaction_reference",
                        paymentId
                );

                throw new RuntimeException(
                        "Transaction reference already exists");
            }

            payment.setTransactionReference(
                    reference);
        }

        // ---------------------------------------------------------
        // Set status
        // ---------------------------------------------------------

        payment.setStatus(newStatus);

        // =========================================================
        // SUCCESS
        // =========================================================

        if ("SUCCESS".equals(newStatus)) {

            // Only calculate once
            if (!"SUCCESS".equals(currentStatus)) {

                calculateCommission(payment);

                payment.setPaidAt(
                        LocalDateTime.now());

                payment.setFailureReason(null);

                Order order =
                        payment.getOrder();

                if (order != null) {

                    order.setPaymentStatus("PAID");

                    orderRepository.save(order);
                }
            }
        }

        // =========================================================
        // FAILED
        // =========================================================

        else if ("FAILED".equals(newStatus)) {

            payment.setFailureReason(
                    request.getFailureReason());

            payment.setCommissionAmount(0.0);

            payment.setNetAmount(
                    round(payment.getAmount()));

            Order order =
                    payment.getOrder();

            if (order != null) {

                order.setPaymentStatus("FAILED");

                orderRepository.save(order);
            }
        }

        // =========================================================
        // PENDING
        // =========================================================

        else if ("PENDING".equals(newStatus)) {

            Order order =
                    payment.getOrder();

            if (order != null) {

                order.setPaymentStatus("PENDING");

                orderRepository.save(order);
            }
        }

        // =========================================================
        // CHARGEBACK
        // =========================================================

        else if ("CHARGEBACK".equals(newStatus)) {

            Order order =
                    payment.getOrder();

            if (order != null) {

                order.setPaymentStatus("FAILED");

                orderRepository.save(order);
            }
        }

        // =========================================================
        // REFUNDED
        // =========================================================

        else if ("REFUNDED".equals(newStatus)) {

            Order order =
                    payment.getOrder();

            if (order != null) {

                order.setPaymentStatus("REFUNDED");

                orderRepository.save(order);
            }
        }

        // ---------------------------------------------------------
        // Save
        // ---------------------------------------------------------

        Payment savedPayment =
                paymentRepository.save(payment);

        log.info(
                "Payment status changed | paymentId={} | orderId={} | from={} | to={}",
                savedPayment.getId(),
                savedPayment.getOrder() != null
                        ? savedPayment.getOrder().getId()
                        : null,
                currentStatus,
                newStatus
        );

        if ("SUCCESS".equals(newStatus)) {

            log.info(
                    "Payment successful | paymentId={} | orderId={} | amount={}",
                    savedPayment.getId(),
                    savedPayment.getOrder() != null
                            ? savedPayment.getOrder().getId()
                            : null,
                    savedPayment.getAmount()
            );

        } else if ("FAILED".equals(newStatus)) {

            log.warn(
                    "Payment failed | paymentId={} | orderId={}",
                    savedPayment.getId(),
                    savedPayment.getOrder() != null
                            ? savedPayment.getOrder().getId()
                            : null
            );

        } else if ("CHARGEBACK".equals(newStatus)) {

            log.warn(
                    "Payment chargeback recorded | paymentId={} | orderId={}",
                    savedPayment.getId(),
                    savedPayment.getOrder() != null
                            ? savedPayment.getOrder().getId()
                            : null
            );

        } else if ("REFUNDED".equals(newStatus)) {

            log.info(
                    "Payment marked refunded | paymentId={} | orderId={}",
                    savedPayment.getId(),
                    savedPayment.getOrder() != null
                            ? savedPayment.getOrder().getId()
                            : null
            );
        }

        // Customer inbox: tell the customer when the status really changed
        if (!newStatus.equals(currentStatus)) {

            notifyPaymentStatus(savedPayment, newStatus);
        }

        return mapToResponse(savedPayment);
    }

    // =========================================================
    // REFUND PAYMENT
    // =========================================================

    @Transactional
    public PaymentResponse refundPayment(
            Long paymentId,
            PaymentRefundRequest request) {

        log.info(
                "Payment refund started | paymentId={}",
                paymentId
        );

        // ---------------------------------------------------------
        // Find payment
        // ---------------------------------------------------------

        Payment payment =
                paymentRepository.findById(paymentId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Payment not found"));

        // ---------------------------------------------------------
        // Only successful payments can be refunded
        // ---------------------------------------------------------

        if (!"SUCCESS".equalsIgnoreCase(
                payment.getStatus())) {

            log.warn(
                    "Payment refund rejected | paymentId={} | status={} | reason=payment_not_successful",
                    paymentId,
                    payment.getStatus()
            );

            throw new RuntimeException(
                    "Only successful payments can be refunded");
        }

        // ---------------------------------------------------------
        // Validate request
        // ---------------------------------------------------------

        if (request == null) {

            log.warn(
                    "Payment refund failed | paymentId={} | reason=refund_request_null",
                    paymentId
            );

            throw new RuntimeException(
                    "Refund request cannot be null");
        }

        if (request.getRefundAmount() == null) {

            log.warn(
                    "Payment refund failed | paymentId={} | reason=refund_amount_missing",
                    paymentId
            );

            throw new RuntimeException(
                    "Refund amount is required");
        }

        Double refundAmount =
                request.getRefundAmount();

        // ---------------------------------------------------------
        // Validate refund amount
        // ---------------------------------------------------------

        if (refundAmount <= 0) {

            log.warn(
                    "Payment refund rejected | paymentId={} | reason=invalid_refund_amount",
                    paymentId
            );

            throw new RuntimeException(
                    "Refund amount must be greater than zero");
        }

        if (payment.getAmount() == null ||
                payment.getAmount() <= 0) {

            log.warn(
                    "Payment refund failed | paymentId={} | reason=invalid_payment_amount",
                    paymentId
            );

            throw new RuntimeException(
                    "Invalid payment amount");
        }

        if (refundAmount >
                payment.getAmount()) {

            log.warn(
                    "Payment refund rejected | paymentId={} | reason=refund_exceeds_payment",
                    paymentId
            );

            throw new RuntimeException(
                    "Refund amount cannot exceed payment amount");
        }

        // ---------------------------------------------------------
        // Prevent over-refund
        // ---------------------------------------------------------

        Double previousRefund =
                payment.getRefundAmount();

        if (previousRefund == null) {
            previousRefund = 0.0;
        }

        double totalRefund =
                previousRefund + refundAmount;

        if (totalRefund >
                payment.getAmount()) {

            log.warn(
                    "Payment refund rejected | paymentId={} | reason=total_refund_exceeds_payment",
                    paymentId
            );

            throw new RuntimeException(
                    "Total refund amount cannot exceed payment amount");
        }

        // ---------------------------------------------------------
        // Save refund amount
        // ---------------------------------------------------------

        payment.setRefundAmount(
                round(totalRefund));

        payment.setRefundReason(
                request.getRefundReason());

        payment.setRefundedAt(
                LocalDateTime.now());

        // ---------------------------------------------------------
        // Full refund
        // ---------------------------------------------------------

        if (totalRefund >=
                payment.getAmount()) {

            payment.setStatus("REFUNDED");

            Order order =
                    payment.getOrder();

            if (order != null) {

                order.setPaymentStatus(
                        "REFUNDED");

                orderRepository.save(order);
            }

        } else {

            // -----------------------------------------------------
            // Partial refund
            // -----------------------------------------------------
            // We are not introducing PARTIALLY_REFUNDED
            // yet. Payment remains SUCCESS.
            // -----------------------------------------------------

            payment.setStatus("SUCCESS");
        }

        // ---------------------------------------------------------
        // Save
        // ---------------------------------------------------------

        Payment savedPayment =
                paymentRepository.save(payment);

        log.info(
                "Payment refund completed | paymentId={} | orderId={} | refundAmount={} | totalRefund={} | status={}",
                savedPayment.getId(),
                savedPayment.getOrder() != null
                        ? savedPayment.getOrder().getId()
                        : null,
                refundAmount,
                savedPayment.getRefundAmount(),
                savedPayment.getStatus()
        );

        // Customer inbox: the amount refunded in THIS request
        notifyRefund(savedPayment, refundAmount);

        return mapToResponse(savedPayment);
    }

    // =========================================================
    // CUSTOMER - GET PAYMENT
    // =========================================================

    public PaymentResponse getPayment(
            Long paymentId,
            String email) {

        Payment payment =
                paymentRepository.findById(paymentId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Payment not found"));

        if (payment.getUser() == null ||
                payment.getUser().getEmail() == null ||
                email == null ||
                !payment.getUser()
                        .getEmail()
                        .equalsIgnoreCase(email)) {

            throw new RuntimeException(
                    "You are not authorized to view this payment");
        }

        return mapToResponse(payment);
    }

    // =========================================================
    // ADMIN - GET ALL PAYMENTS
    // =========================================================

    public List<PaymentResponse> getAllPayments(
            String status,
            String method,
            String gateway,
            LocalDateTime fromDate,
            LocalDateTime toDate) {

        // ---------------------------------------------------------
        // Normalize filters
        // ---------------------------------------------------------

        String normalizedStatus =
                normalize(status);

        String normalizedMethod =
                normalize(method);

        String normalizedGateway =
                normalize(gateway);

        List<Payment> payments;

        // =========================================================
        // NO FILTERS
        // =========================================================

        if (normalizedStatus == null &&
                normalizedMethod == null &&
                normalizedGateway == null &&
                fromDate == null &&
                toDate == null) {

            payments =
                    paymentRepository
                            .findAllByOrderByCreatedAtDesc();
        }

        // =========================================================
        // STATUS ONLY
        // =========================================================

        else if (normalizedStatus != null &&
                normalizedMethod == null &&
                normalizedGateway == null &&
                fromDate == null &&
                toDate == null) {

            payments =
                    paymentRepository
                            .findByStatusOrderByCreatedAtDesc(
                                    normalizedStatus);
        }

        // =========================================================
        // METHOD ONLY
        // =========================================================

        else if (normalizedMethod != null &&
                normalizedStatus == null &&
                normalizedGateway == null &&
                fromDate == null &&
                toDate == null) {

            payments =
                    paymentRepository
                            .findByPaymentMethodOrderByCreatedAtDesc(
                                    normalizedMethod);
        }

        // =========================================================
        // GATEWAY ONLY
        // =========================================================

        else if (normalizedGateway != null &&
                normalizedStatus == null &&
                normalizedMethod == null &&
                fromDate == null &&
                toDate == null) {

            payments =
                    paymentRepository
                            .findByGatewayOrderByCreatedAtDesc(
                                    normalizedGateway);
        }

        // =========================================================
        // COMBINED / DATE FILTERS
        // =========================================================

        else {

            /*
             * IMPORTANT:
             *
             * We intentionally fetch the payments first and
             * filter in Java.
             *
             * This avoids PostgreSQL's:
             *
             * "could not determine data type of parameter"
             *
             * error caused by nullable JPQL parameters such as:
             *
             * (:status IS NULL OR p.status = :status)
             */

            payments =
                    paymentRepository
                            .findAllByOrderByCreatedAtDesc();

            payments =
                    payments.stream()

                            // Status
                            .filter(payment ->
                                    normalizedStatus == null ||
                                    (payment.getStatus() != null &&
                                    normalizedStatus.equalsIgnoreCase(
                                            payment.getStatus())))

                            // Payment method
                            .filter(payment ->
                                    normalizedMethod == null ||
                                    (payment.getPaymentMethod() != null &&
                                    normalizedMethod.equalsIgnoreCase(
                                            payment.getPaymentMethod())))

                            // Gateway
                            .filter(payment ->
                                    normalizedGateway == null ||
                                    (payment.getGateway() != null &&
                                    normalizedGateway.equalsIgnoreCase(
                                            payment.getGateway())))

                            // From date
                            .filter(payment ->
                                    fromDate == null ||
                                    (payment.getCreatedAt() != null &&
                                    !payment.getCreatedAt()
                                            .isBefore(fromDate)))

                            // To date
                            .filter(payment ->
                                    toDate == null ||
                                    (payment.getCreatedAt() != null &&
                                    !payment.getCreatedAt()
                                            .isAfter(toDate)))

                            .collect(Collectors.toList());
        }

        // ---------------------------------------------------------
        // Convert to response
        // ---------------------------------------------------------

        return payments.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // =========================================================
    // ADMIN - GET PAYMENT BY ID
    // =========================================================

    public PaymentResponse getPaymentById(
            Long paymentId) {

        Payment payment =
                paymentRepository.findById(paymentId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Payment not found"));

        return mapToResponse(payment);
    }

    // =========================================================
    // PAYMENT KPIs
    // =========================================================

    public PaymentKpiData getKpiData() {

        Long totalPayments =
                paymentRepository.countAllPayments();

        Long successfulPayments =
                paymentRepository.countSuccessfulPayments();

        Long refundedPayments =
                paymentRepository.countRefundedPayments();

        Long failedPayments =
                paymentRepository.countFailedPayments();

        Double totalAmount =
                paymentRepository
                        .getSuccessfulPaymentAmount();

        Double totalRefundAmount =
                paymentRepository
                        .getTotalRefundAmount();

        Double totalCommission =
                paymentRepository
                        .getTotalCommission();

        // ---------------------------------------------------------
        // Null safety
        // ---------------------------------------------------------

        if (totalPayments == null) {
            totalPayments = 0L;
        }

        if (successfulPayments == null) {
            successfulPayments = 0L;
        }

        if (refundedPayments == null) {
            refundedPayments = 0L;
        }

        if (failedPayments == null) {
            failedPayments = 0L;
        }

        if (totalAmount == null) {
            totalAmount = 0.0;
        }

        if (totalRefundAmount == null) {
            totalRefundAmount = 0.0;
        }

        if (totalCommission == null) {
            totalCommission = 0.0;
        }

        // ---------------------------------------------------------
        // Average transaction value
        // ---------------------------------------------------------

        Double averageTransactionValue =
                0.0;

        if (successfulPayments > 0) {

            averageTransactionValue =
                    totalAmount /
                    successfulPayments;
        }

        // ---------------------------------------------------------
        // Failure rate
        // ---------------------------------------------------------

        Double failureRate = 0.0;

        if (totalPayments > 0) {

            failureRate =
                    (failedPayments.doubleValue() /
                    totalPayments.doubleValue()) * 100.0;
        }

        // ---------------------------------------------------------
        // Return KPI data
        // ---------------------------------------------------------

        return new PaymentKpiData(
                totalPayments,
                successfulPayments,
                refundedPayments,
                failedPayments,
                round(totalAmount),
                round(totalRefundAmount),
                round(averageTransactionValue),
                round(failureRate),
                round(totalCommission)
        );
    }

    // =========================================================
    // CUSTOMER NOTIFICATIONS
    // =========================================================

    private void notifyPaymentStatus(
            Payment payment,
            String newStatus) {

        User customer = payment.getUser();

        if (customer == null) {
            return;
        }

        String orderRef = orderReference(payment);

        switch (newStatus) {

            case "SUCCESS":
                notificationService.createNotificationSafely(
                        customer,
                        "Payment Successful",
                        "We received your payment of "
                                + formatAmount(payment.getAmount())
                                + " for " + orderRef + ".",
                        NOTIFICATION_TYPE_PAYMENT);
                break;

            case "FAILED":
                notificationService.createNotificationSafely(
                        customer,
                        "Payment Failed",
                        "Your payment for " + orderRef
                                + " could not be completed. Please try again.",
                        NOTIFICATION_TYPE_PAYMENT);
                break;

            case "REFUNDED":
                notifyRefund(
                        payment,
                        payment.getRefundAmount() != null
                                ? payment.getRefundAmount()
                                : payment.getAmount());
                break;

            default:
                // PENDING / CHARGEBACK need no customer message
                break;
        }
    }

    private void notifyRefund(
            Payment payment,
            Double amount) {

        User customer = payment.getUser();

        if (customer == null) {
            return;
        }

        notificationService.createNotificationSafely(
                customer,
                "Refund Processed",
                "Your refund of " + formatAmount(amount)
                        + " for " + orderReference(payment)
                        + " has been processed.",
                NOTIFICATION_TYPE_REFUND);
    }

    private String orderReference(Payment payment) {

        if (payment.getOrder() == null ||
                payment.getOrder().getId() == null) {

            return "your order";
        }

        return "order " + CheckoutService.orderNumber(
                payment.getOrder().getId());
    }

    private String formatAmount(Double amount) {

        if (amount == null) {
            return "\u20B90.00";
        }

        return "\u20B9" + String.format(
                Locale.ENGLISH, "%.2f", amount);
    }

    // =========================================================
    // COMMISSION CALCULATION
    // =========================================================

    private void calculateCommission(
            Payment payment) {

        if (payment.getAmount() == null ||
                payment.getAmount() <= 0) {

            throw new RuntimeException(
                    "Invalid payment amount");
        }

        if (commissionRate == null ||
                commissionRate < 0 ||
                commissionRate > 100) {

            throw new RuntimeException(
                    "Invalid payment commission rate");
        }

        Double amount =
                payment.getAmount();

        Double commission =
                (amount * commissionRate) / 100.0;

        Double netAmount =
                amount - commission;

        payment.setCommissionRate(
                commissionRate);

        payment.setCommissionAmount(
                round(commission));

        payment.setNetAmount(
                round(netAmount));
    }

    // =========================================================
    // STATUS VALIDATION
    // =========================================================

    private void validateStatus(
            String status) {

        if (!"PENDING".equals(status) &&
                !"SUCCESS".equals(status) &&
                !"FAILED".equals(status) &&
                !"REFUNDED".equals(status) &&
                !"CHARGEBACK".equals(status)) {

            throw new RuntimeException(
                    "Invalid payment status. Allowed values: " +
                    "PENDING, SUCCESS, FAILED, REFUNDED, CHARGEBACK");
        }
    }

    // =========================================================
    // NORMALIZE
    // =========================================================

    private String normalize(
            String value) {

        if (value == null ||
                value.trim().isEmpty()) {

            return null;
        }

        return value.trim().toUpperCase();
    }

    // =========================================================
    // ROUND
    // =========================================================

    private Double round(
            Double value) {

        if (value == null) {
            return 0.0;
        }

        return Math.round(
                value * 100.0) / 100.0;
    }

    // =========================================================
    // MASK EMAIL
    // =========================================================

    private String maskEmail(
            String email) {

        if (email == null ||
                email.isBlank()) {

            return "unknown";
        }

        int atIndex =
                email.indexOf('@');

        if (atIndex <= 1) {
            return "***";
        }

        return email.charAt(0)
                + "***"
                + email.substring(atIndex);
    }

    // =========================================================
    // MAP PAYMENT -> RESPONSE
    // =========================================================

    private PaymentResponse mapToResponse(
            Payment payment) {

        PaymentResponse response =
                new PaymentResponse();

        // ---------------------------------------------------------
        // Payment
        // ---------------------------------------------------------

        response.setId(
                payment.getId());

        response.setAmount(
                payment.getAmount());

        response.setPaymentMethod(
                payment.getPaymentMethod());

        response.setGateway(
                payment.getGateway());

        response.setTransactionReference(
                payment.getTransactionReference());

        response.setStatus(
                payment.getStatus());

        // ---------------------------------------------------------
        // Commission
        // ---------------------------------------------------------

        response.setCommissionRate(
                payment.getCommissionRate());

        response.setCommissionAmount(
                payment.getCommissionAmount());

        response.setNetAmount(
                payment.getNetAmount());

        // ---------------------------------------------------------
        // Failure
        // ---------------------------------------------------------

        response.setFailureReason(
                payment.getFailureReason());

        // ---------------------------------------------------------
        // Refund
        // ---------------------------------------------------------

        response.setRefundAmount(
                payment.getRefundAmount());

        response.setRefundReason(
                payment.getRefundReason());

        // ---------------------------------------------------------
        // Timestamps
        // ---------------------------------------------------------

        response.setCreatedAt(
                payment.getCreatedAt());

        response.setPaidAt(
                payment.getPaidAt());

        response.setRefundedAt(
                payment.getRefundedAt());

        // ---------------------------------------------------------
        // Order
        // ---------------------------------------------------------

        if (payment.getOrder() != null) {

            response.setOrderId(
                    payment.getOrder().getId());
        }

        // ---------------------------------------------------------
        // Customer
        // ---------------------------------------------------------

        if (payment.getUser() != null) {

            User user =
                    payment.getUser();

            response.setCustomerId(
                    user.getId());

            response.setCustomerName(
                    user.getName());

            response.setCustomerEmail(
                    user.getEmail());
        }

        return response;
    }

    // =========================================================
    // KPI DTO
    // =========================================================

    public static class PaymentKpiData {

        private Long totalPayments;

        private Long successfulPayments;

        private Long refundedPayments;

        private Long failedPayments;

        private Double totalAmount;

        private Double totalRefundAmount;

        private Double averageTransactionValue;

        private Double failureRate;

        private Double totalCommission;

        public PaymentKpiData(
                Long totalPayments,
                Long successfulPayments,
                Long refundedPayments,
                Long failedPayments,
                Double totalAmount,
                Double totalRefundAmount,
                Double averageTransactionValue,
                Double failureRate,
                Double totalCommission) {

            this.totalPayments =
                    totalPayments;

            this.successfulPayments =
                    successfulPayments;

            this.refundedPayments =
                    refundedPayments;

            this.failedPayments =
                    failedPayments;

            this.totalAmount =
                    totalAmount;

            this.totalRefundAmount =
                    totalRefundAmount;

            this.averageTransactionValue =
                    averageTransactionValue;

            this.failureRate =
                    failureRate;

            this.totalCommission =
                    totalCommission;
        }

        public Long getTotalPayments() {
            return totalPayments;
        }

        public Long getSuccessfulPayments() {
            return successfulPayments;
        }

        public Long getRefundedPayments() {
            return refundedPayments;
        }

        public Long getFailedPayments() {
            return failedPayments;
        }

        public Double getTotalAmount() {
            return totalAmount;
        }

        public Double getTotalRefundAmount() {
            return totalRefundAmount;
        }

        public Double getAverageTransactionValue() {
            return averageTransactionValue;
        }

        public Double getFailureRate() {
            return failureRate;
        }

        public Double getTotalCommission() {
            return totalCommission;
        }
    }
}