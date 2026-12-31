package ecommerce_backend.dto;

import java.time.LocalDateTime;

public class CampaignResponse {

    private Long id;
    private String name;
    private Long segmentId;
    private String segmentName;
    private String status;
    private Long sentCount;
    private Long openedCount;
    private Double openRate;
    private Double generatedRevenue;
    private LocalDateTime createdAt;
    private LocalDateTime sentAt;

    public CampaignResponse() {
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public Long getSegmentId() {
        return segmentId;
    }

    public String getSegmentName() {
        return segmentName;
    }

    public String getStatus() {
        return status;
    }

    public Long getSentCount() {
        return sentCount;
    }

    public Long getOpenedCount() {
        return openedCount;
    }

    public Double getOpenRate() {
        return openRate;
    }

    public Double getGeneratedRevenue() {
        return generatedRevenue;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getSentAt() {
        return sentAt;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setSegmentId(Long segmentId) {
        this.segmentId = segmentId;
    }

    public void setSegmentName(String segmentName) {
        this.segmentName = segmentName;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setSentCount(Long sentCount) {
        this.sentCount = sentCount;
    }

    public void setOpenedCount(Long openedCount) {
        this.openedCount = openedCount;
    }

    public void setOpenRate(Double openRate) {
        this.openRate = openRate;
    }

    public void setGeneratedRevenue(Double generatedRevenue) {
        this.generatedRevenue = generatedRevenue;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public void setSentAt(LocalDateTime sentAt) {
        this.sentAt = sentAt;
    }
}