package ecommerce_backend.dto;

import java.time.LocalDateTime;

public class PayoutResponse {

    private Long id;
    private Long orderId;
    private String recipientName;
    private Double amount;
    private LocalDateTime payoutDate;
    private String status;
    private String notes;

    public PayoutResponse() {
    }

    public PayoutResponse(Long id, Long orderId, String recipientName, Double amount,
                           LocalDateTime payoutDate, String status, String notes) {
        this.id = id;
        this.orderId = orderId;
        this.recipientName = recipientName;
        this.amount = amount;
        this.payoutDate = payoutDate;
        this.status = status;
        this.notes = notes;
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

    public String getRecipientName() {
        return recipientName;
    }

    public void setRecipientName(String recipientName) {
        this.recipientName = recipientName;
    }

    public Double getAmount() {
        return amount;
    }

    public void setAmount(Double amount) {
        this.amount = amount;
    }

    public LocalDateTime getPayoutDate() {
        return payoutDate;
    }

    public void setPayoutDate(LocalDateTime payoutDate) {
        this.payoutDate = payoutDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}