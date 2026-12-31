package ecommerce_backend.dto;

import java.time.LocalDate;

public class PurchaseOrderRequest {
    private Integer quantity;
    private LocalDate expectedArrival;

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public LocalDate getExpectedArrival() { return expectedArrival; }
    public void setExpectedArrival(LocalDate expectedArrival) { this.expectedArrival = expectedArrival; }
}