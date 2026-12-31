package ecommerce_backend.dto;

import java.time.LocalDateTime;

public class PublicSupportTicketResponse {

    private Long id;
    private String ticketNumber;
    private String status;
    private String category;
    private LocalDateTime createdAt;

    public PublicSupportTicketResponse() {
    }

    public PublicSupportTicketResponse(
            Long id,
            String ticketNumber,
            String status,
            String category,
            LocalDateTime createdAt) {

        this.id = id;
        this.ticketNumber = ticketNumber;
        this.status = status;
        this.category = category;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTicketNumber() { return ticketNumber; }
    public void setTicketNumber(String ticketNumber) { this.ticketNumber = ticketNumber; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}