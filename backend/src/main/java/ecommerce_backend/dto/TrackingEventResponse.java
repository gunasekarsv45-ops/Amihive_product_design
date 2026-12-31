package ecommerce_backend.dto;

import java.time.LocalDateTime;

public class TrackingEventResponse {

    private String status;
    private String label;
    private String description;
    private boolean completed;
    private LocalDateTime timestamp;

    public TrackingEventResponse() {
    }

    public TrackingEventResponse(
            String status,
            String label,
            String description,
            boolean completed,
            LocalDateTime timestamp) {

        this.status = status;
        this.label = label;
        this.description = description;
        this.completed = completed;
        this.timestamp = timestamp;
    }

    public String getStatus() {
        return status;
    }

    public String getLabel() {
        return label;
    }

    public String getDescription() {
        return description;
    }

    public boolean isCompleted() {
        return completed;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }
}