package ecommerce_backend.dto;

import java.time.LocalDateTime;

import ecommerce_backend.entity.SupportReply;

public class SupportReplyResponse {

    private Long id;

    private Long ticketId;

    private Long senderId;

    private String senderName;

    private String senderEmail;

    private String senderType;

    private String message;

    private LocalDateTime createdAt;

    public SupportReplyResponse() {
    }

    public SupportReplyResponse(SupportReply reply) {

        this.id = reply.getId();

        if (reply.getTicket() != null) {
            this.ticketId = reply.getTicket().getId();
        }

        if (reply.getSender() != null) {
            this.senderId = reply.getSender().getId();
            this.senderName = reply.getSender().getName();
            this.senderEmail = reply.getSender().getEmail();
        }

        this.senderType = reply.getSenderType();
        this.message = reply.getMessage();
        this.createdAt = reply.getCreatedAt();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getTicketId() {
        return ticketId;
    }

    public void setTicketId(Long ticketId) {
        this.ticketId = ticketId;
    }

    public Long getSenderId() {
        return senderId;
    }

    public void setSenderId(Long senderId) {
        this.senderId = senderId;
    }

    public String getSenderName() {
        return senderName;
    }

    public void setSenderName(String senderName) {
        this.senderName = senderName;
    }

    public String getSenderEmail() {
        return senderEmail;
    }

    public void setSenderEmail(String senderEmail) {
        this.senderEmail = senderEmail;
    }

    public String getSenderType() {
        return senderType;
    }

    public void setSenderType(String senderType) {
        this.senderType = senderType;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}