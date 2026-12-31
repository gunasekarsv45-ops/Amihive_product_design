package ecommerce_backend.dto;

import java.time.LocalDateTime;

public class SegmentActivityResponse {

    private Long id;
    private Long segmentId;
    private String segmentName;
    private String action;
    private String description;
    private String performedBy;
    private LocalDateTime createdAt;

    public SegmentActivityResponse() {
    }

    public SegmentActivityResponse(
            Long id,
            Long segmentId,
            String segmentName,
            String action,
            String description,
            String performedBy,
            LocalDateTime createdAt) {

        this.id = id;
        this.segmentId = segmentId;
        this.segmentName = segmentName;
        this.action = action;
        this.description = description;
        this.performedBy = performedBy;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public Long getSegmentId() {
        return segmentId;
    }

    public String getSegmentName() {
        return segmentName;
    }

    public String getAction() {
        return action;
    }

    public String getDescription() {
        return description;
    }

    public String getPerformedBy() {
        return performedBy;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setSegmentId(Long segmentId) {
        this.segmentId = segmentId;
    }

    public void setSegmentName(String segmentName) {
        this.segmentName = segmentName;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setPerformedBy(String performedBy) {
        this.performedBy = performedBy;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}