package ecommerce_backend.dto;

import java.time.LocalDateTime;

public class ReturnResponse {

    private Long id;

    private Long orderId;
    private String order;

    private String customer;
    private String email;

    private String product;
    private String variant;
    private String category;

    private String reason;

    private LocalDateTime requestedDate;
    private String requested;

    private String status;

    private Double refund;
    private String refundStatus;

    private Double orderAmount;
    private LocalDateTime orderDate;

    private String paymentMethod;
    private String paymentStatus;

    private String trackingNumber;

    private String shippingFullName;
    private String shippingMobile;
    private String shippingAddress;
    private String shippingCity;
    private String shippingState;
    private String shippingPincode;

    private LocalDateTime processedDate;
    private String adminComment;

    public ReturnResponse() {
    }

    public ReturnResponse(
            Long id,
            Long orderId,
            String order,
            String customer,
            String email,
            String product,
            String variant,
            String category,
            String reason,
            LocalDateTime requestedDate,
            String requested,
            String status,
            Double refund,
            String refundStatus,
            Double orderAmount,
            LocalDateTime orderDate,
            String paymentMethod,
            String paymentStatus,
            String trackingNumber,
            String shippingFullName,
            String shippingMobile,
            String shippingAddress,
            String shippingCity,
            String shippingState,
            String shippingPincode,
            LocalDateTime processedDate,
            String adminComment) {

        this.id = id;
        this.orderId = orderId;
        this.order = order;
        this.customer = customer;
        this.email = email;
        this.product = product;
        this.variant = variant;
        this.category = category;
        this.reason = reason;
        this.requestedDate = requestedDate;
        this.requested = requested;
        this.status = status;
        this.refund = refund;
        this.refundStatus = refundStatus;
        this.orderAmount = orderAmount;
        this.orderDate = orderDate;
        this.paymentMethod = paymentMethod;
        this.paymentStatus = paymentStatus;
        this.trackingNumber = trackingNumber;
        this.shippingFullName = shippingFullName;
        this.shippingMobile = shippingMobile;
        this.shippingAddress = shippingAddress;
        this.shippingCity = shippingCity;
        this.shippingState = shippingState;
        this.shippingPincode = shippingPincode;
        this.processedDate = processedDate;
        this.adminComment = adminComment;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }

    public String getOrder() {
        return order;
    }

    public void setOrder(String order) {
        this.order = order;
    }

    public String getCustomer() {
        return customer;
    }

    public void setCustomer(String customer) {
        this.customer = customer;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getProduct() {
        return product;
    }

    public void setProduct(String product) {
        this.product = product;
    }

    public String getVariant() {
        return variant;
    }

    public void setVariant(String variant) {
        this.variant = variant;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public LocalDateTime getRequestedDate() {
        return requestedDate;
    }

    public void setRequestedDate(LocalDateTime requestedDate) {
        this.requestedDate = requestedDate;
    }

    public String getRequested() {
        return requested;
    }

    public void setRequested(String requested) {
        this.requested = requested;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Double getRefund() {
        return refund;
    }

    public void setRefund(Double refund) {
        this.refund = refund;
    }

    public String getRefundStatus() {
        return refundStatus;
    }

    public void setRefundStatus(String refundStatus) {
        this.refundStatus = refundStatus;
    }

    public Double getOrderAmount() {
        return orderAmount;
    }

    public void setOrderAmount(Double orderAmount) {
        this.orderAmount = orderAmount;
    }

    public LocalDateTime getOrderDate() {
        return orderDate;
    }

    public void setOrderDate(LocalDateTime orderDate) {
        this.orderDate = orderDate;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public String getTrackingNumber() {
        return trackingNumber;
    }

    public void setTrackingNumber(String trackingNumber) {
        this.trackingNumber = trackingNumber;
    }

    public String getShippingFullName() {
        return shippingFullName;
    }

    public void setShippingFullName(String shippingFullName) {
        this.shippingFullName = shippingFullName;
    }

    public String getShippingMobile() {
        return shippingMobile;
    }

    public void setShippingMobile(String shippingMobile) {
        this.shippingMobile = shippingMobile;
    }

    public String getShippingAddress() {
        return shippingAddress;
    }

    public void setShippingAddress(String shippingAddress) {
        this.shippingAddress = shippingAddress;
    }

    public String getShippingCity() {
        return shippingCity;
    }

    public void setShippingCity(String shippingCity) {
        this.shippingCity = shippingCity;
    }

    public String getShippingState() {
        return shippingState;
    }

    public void setShippingState(String shippingState) {
        this.shippingState = shippingState;
    }

    public String getShippingPincode() {
        return shippingPincode;
    }

    public void setShippingPincode(String shippingPincode) {
        this.shippingPincode = shippingPincode;
    }

    public LocalDateTime getProcessedDate() {
        return processedDate;
    }

    public void setProcessedDate(LocalDateTime processedDate) {
        this.processedDate = processedDate;
    }

    public String getAdminComment() {
        return adminComment;
    }

    public void setAdminComment(String adminComment) {
        this.adminComment = adminComment;
    }
}