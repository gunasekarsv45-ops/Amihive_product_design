package ecommerce_backend.dto;

public class StockAdjustmentRequest {
    private Integer quantityChange; // can be negative
    private String reason;
    private String notes;

    public StockAdjustmentRequest() {}

    public Integer getQuantityChange() { return quantityChange; }
    public void setQuantityChange(Integer quantityChange) { this.quantityChange = quantityChange; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}