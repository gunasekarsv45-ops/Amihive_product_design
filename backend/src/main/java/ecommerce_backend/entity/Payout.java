package ecommerce_backend.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "payouts")
public class Payout {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Optional link to the order this payout relates to (nullable — not every payout needs one)
    private Long orderId;

    // Who is receiving this payout (store/merchant name, since this is a single-vendor project)
    private String recipientName;

    private Double amount;

    private LocalDateTime payoutDate;

    // "PENDING", "PROCESSING", "COMPLETED", "FAILED"
    private String status = "PENDING";

    private String notes;

    public Payout() {
    }

    public Payout(Long orderId, String recipientName, Double amount,
                  LocalDateTime payoutDate, String status, String notes) {
        this.orderId = orderId;
        this.recipientName = recipientName;
        this.amount = amount;
        this.payoutDate = payoutDate;
        this.status = status != null ? status : "PENDING";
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