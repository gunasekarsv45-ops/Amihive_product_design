package ecommerce_backend.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "segment_campaigns")
public class SegmentCampaign {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "segment_id", nullable = false)
    private Segment segment;

    private String name;

    private String status = "DRAFT";

    private Long sentCount = 0L;

    private Long openedCount = 0L;

    private Double generatedRevenue = 0.0;

    private LocalDateTime createdAt;

    private LocalDateTime sentAt;

    public SegmentCampaign() {
    }

    public Long getId() {
        return id;
    }

    public Segment getSegment() {
        return segment;
    }

    public String getName() {
        return name;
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

    public void setSegment(Segment segment) {
        this.segment = segment;
    }

    public void setName(String name) {
        this.name = name;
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