package ecommerce_backend.dto;

import java.time.LocalDateTime;

public class StockMovementResponse {
    private Long id;
    private Integer quantityChange;
    private String reason;
    private String notes;
    private LocalDateTime createdAt;

    public StockMovementResponse() {}

    public StockMovementResponse(Long id, Integer quantityChange, String reason,
                                  String notes, LocalDateTime createdAt) {
        this.id = id;
        this.quantityChange = quantityChange;
        this.reason = reason;
        this.notes = notes;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Integer getQuantityChange() { return quantityChange; }
    public void setQuantityChange(Integer quantityChange) { this.quantityChange = quantityChange; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}