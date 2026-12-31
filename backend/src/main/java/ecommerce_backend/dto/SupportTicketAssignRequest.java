package ecommerce_backend.dto;

public class SupportTicketAssignRequest {

    private Long assignedToId;

    public SupportTicketAssignRequest() {
    }

    public Long getAssignedToId() {
        return assignedToId;
    }

    public void setAssignedToId(Long assignedToId) {
        this.assignedToId = assignedToId;
    }
}