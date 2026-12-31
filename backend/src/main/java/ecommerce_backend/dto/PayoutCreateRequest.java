package ecommerce_backend.dto;

import java.time.LocalDateTime;

public class PayoutCreateRequest {

    private Long orderId;
    private String recipientName;
    private Double amount;
    private LocalDateTime payoutDate;
    private String notes;

    public PayoutCreateRequest() {
    }

    // Status is never taken from the client; new payouts start as PENDING
    public PayoutRequest toRequest() {

        PayoutRequest request = new PayoutRequest();

        request.setOrderId(orderId);
        request.setRecipientName(recipientName);
        request.setAmount(amount);
        request.setPayoutDate(payoutDate);
        request.setStatus("PENDING");
        request.setNotes(notes);

        return request;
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

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}