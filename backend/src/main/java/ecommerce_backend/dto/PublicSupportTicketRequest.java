package ecommerce_backend.dto;

import com.fasterxml.jackson.annotation.JsonAlias;

public class PublicSupportTicketRequest {

    @JsonAlias({"name"})
    private String fullName;

    private String email;

    @JsonAlias({"topic", "topicCategory"})
    private String category;

    @JsonAlias({"orderManifestId", "orderReference"})
    private String orderId;

    @JsonAlias({"query", "description"})
    private String message;

    public PublicSupportTicketRequest() {
    }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getOrderId() { return orderId; }
    public void setOrderId(String orderId) { this.orderId = orderId; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}