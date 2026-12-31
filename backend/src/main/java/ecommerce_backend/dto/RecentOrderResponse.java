package ecommerce_backend.dto;

import java.time.LocalDateTime;

public class RecentOrderResponse {

    private Long orderId;
    private String customerName;
    private String customerEmail;
    private Double amount;
    private String status;
    private LocalDateTime orderDate;

    public RecentOrderResponse() {
    }

    public RecentOrderResponse(
            Long orderId,
            String customerName,
            String customerEmail,
            Double amount,
            String status,
            LocalDateTime orderDate) {

        this.orderId = orderId;
        this.customerName = customerName;
        this.customerEmail = customerEmail;
        this.amount = amount;
        this.status = status;
        this.orderDate = orderDate;
    }

    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public void setCustomerEmail(String customerEmail) {
        this.customerEmail = customerEmail;
    }

    public Double getAmount() {
        return amount;
    }

    public void setAmount(Double amount) {
        this.amount = amount;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getOrderDate() {
        return orderDate;
    }

    public void setOrderDate(LocalDateTime orderDate) {
        this.orderDate = orderDate;
    }
}