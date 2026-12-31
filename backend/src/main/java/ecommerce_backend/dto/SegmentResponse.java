package ecommerce_backend.dto;

import java.time.LocalDateTime;

public class SegmentResponse {

    private Long id;
    private String name;
    private String description;
    private String type;
    private String status;
    private String criteria;

    private Long customerCount;
    private Double share;

    private String icon;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private Double openRate;
    private Double revenue;
    private Double growthPercentage;
    private Long campaignsSent;

    public SegmentResponse() {
    }

    public SegmentResponse(
            Long id,
            String name,
            String description,
            String type,
            String status,
            String criteria,
            Long customerCount,
            Double share,
            String icon,
            LocalDateTime createdAt,
            LocalDateTime updatedAt) {

        this.id = id;
        this.name = name;
        this.description = description;
        this.type = type;
        this.status = status;
        this.criteria = criteria;
        this.customerCount = customerCount;
        this.share = share;
        this.icon = icon;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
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

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getCriteria() {
        return criteria;
    }

    public void setCriteria(String criteria) {
        this.criteria = criteria;
    }

    public Long getCustomerCount() {
        return customerCount;
    }

    public void setCustomerCount(Long customerCount) {
        this.customerCount = customerCount;
    }

    public Double getShare() {
        return share;
    }

    public void setShare(Double share) {
        this.share = share;
    }

    public String getIcon() {
        return icon;
    }

    public void setIcon(String icon) {
        this.icon = icon;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public Double getOpenRate() {
        return openRate;
    }

    public void setOpenRate(Double openRate) {
        this.openRate = openRate;
    }

    public Double getRevenue() {
        return revenue;
    }

    public void setRevenue(Double revenue) {
        this.revenue = revenue;
    }

    public Double getGrowthPercentage() {
        return growthPercentage;
    }

    public void setGrowthPercentage(Double growthPercentage) {
        this.growthPercentage = growthPercentage;
    }

    public Long getCampaignsSent() {
        return campaignsSent;
    }

    public void setCampaignsSent(Long campaignsSent) {
        this.campaignsSent = campaignsSent;
    }
}