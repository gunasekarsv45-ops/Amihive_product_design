package ecommerce_backend.dto;

import java.time.LocalDateTime;

public class IntegrationResponse {

    private Long id;
    private String name;
    private String category;
    private String description;
    private String status;
    private String webhookUrl;
    private String syncFrequency;
    private LocalDateTime lastSyncAt;
    private LocalDateTime connectedAt;

    public IntegrationResponse() {
    }

    public IntegrationResponse(Long id, String name, String category, String description,
                                String status, String webhookUrl, String syncFrequency,
                                LocalDateTime lastSyncAt, LocalDateTime connectedAt) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.description = description;
        this.status = status;
        this.webhookUrl = webhookUrl;
        this.syncFrequency = syncFrequency;
        this.lastSyncAt = lastSyncAt;
        this.connectedAt = connectedAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getWebhookUrl() {
        return webhookUrl;
    }

    public void setWebhookUrl(String webhookUrl) {
        this.webhookUrl = webhookUrl;
    }

    public String getSyncFrequency() {
        return syncFrequency;
    }

    public void setSyncFrequency(String syncFrequency) {
        this.syncFrequency = syncFrequency;
    }

    public LocalDateTime getLastSyncAt() {
        return lastSyncAt;
    }

    public void setLastSyncAt(LocalDateTime lastSyncAt) {
        this.lastSyncAt = lastSyncAt;
    }

    public LocalDateTime getConnectedAt() {
        return connectedAt;
    }

    public void setConnectedAt(LocalDateTime connectedAt) {
        this.connectedAt = connectedAt;
    }
}