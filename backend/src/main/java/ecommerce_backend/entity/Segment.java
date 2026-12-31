package ecommerce_backend.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "segments")
public class Segment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String description;

    private String type = "CUSTOM";

    private String status = "ACTIVE";

    private String criteria;

    // Admin-entered estimate.
    // No rule engine currently exists to calculate custom membership
    // from free-text criteria.
    private Long estimatedCustomers = 0L;

    // One of:
    // vip, new, spenders, discount, repeat, inactive, birthday, corporate
    private String icon = "vip";

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // =========================================================
    // SEGMENT ANALYTICS
    // =========================================================

    // Percentage of campaigns/messages opened for this segment.
    private Double openRate = 0.0;

    // Revenue attributed to this segment.
    private Double revenue = 0.0;

    // Growth percentage for this segment.
    private Double growthPercentage = 0.0;

    // Number of campaigns/messages sent to this segment.
    //
    // Currently stored because there is no Campaign entity/module.
    // Later this can be calculated from real campaign records.
    private Long campaignsSent = 0L;

    public Segment() {
    }

    // =========================================================
    // GETTERS / SETTERS
    // =========================================================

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

    public Long getEstimatedCustomers() {
        return estimatedCustomers;
    }

    public void setEstimatedCustomers(Long estimatedCustomers) {
        this.estimatedCustomers = estimatedCustomers;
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

    // =========================================================
    // ANALYTICS GETTERS / SETTERS
    // =========================================================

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