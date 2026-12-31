package ecommerce_backend.dto;

import java.time.LocalDateTime;

import ecommerce_backend.entity.SupportTicket;

public class SupportTicketResponse {

    private Long id;
    private String ticketNumber;
    private String subject;
    private String description;
    private String status;
    private String priority;
    private String category;
    private String orderReference;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private Long assignedToId;
    private String assignedToName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public SupportTicketResponse() {
    }

    public SupportTicketResponse(SupportTicket ticket) {

        this.id = ticket.getId();

        this.ticketNumber =
                (ticket.getTicketNumber() != null
                        && !ticket.getTicketNumber().isBlank())
                        ? ticket.getTicketNumber()
                        : "AMI-" + String.format("%05d", ticket.getId());

        this.subject = ticket.getSubject();
        this.description = ticket.getDescription();
        this.status = ticket.getStatus();
        this.priority = ticket.getPriority();
        this.category = ticket.getCategory();
        this.orderReference = ticket.getOrderReference();

        if (ticket.getCustomer() != null) {
            this.customerId = ticket.getCustomer().getId();
            this.customerName = ticket.getCustomer().getName();
            this.customerEmail = ticket.getCustomer().getEmail();
        } else {
            // Guest ticket submitted from the Help page
            this.customerName = ticket.getContactName();
            this.customerEmail = ticket.getContactEmail();
        }

        if (ticket.getAssignedTo() != null) {
            this.assignedToId = ticket.getAssignedTo().getId();
            this.assignedToName = ticket.getAssignedTo().getName();
        }

        this.createdAt = ticket.getCreatedAt();
        this.updatedAt = ticket.getUpdatedAt();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTicketNumber() { return ticketNumber; }
    public void setTicketNumber(String ticketNumber) { this.ticketNumber = ticketNumber; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getOrderReference() { return orderReference; }
    public void setOrderReference(String orderReference) { this.orderReference = orderReference; }

    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }

    public Long getAssignedToId() { return assignedToId; }
    public void setAssignedToId(Long assignedToId) { this.assignedToId = assignedToId; }

    public String getAssignedToName() { return assignedToName; }
    public void setAssignedToName(String assignedToName) { this.assignedToName = assignedToName; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}