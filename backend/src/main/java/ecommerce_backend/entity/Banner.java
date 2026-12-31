package ecommerce_backend.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "banners")
public class Banner {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    @Column(columnDefinition = "TEXT")
    private String imageUrl;

    private String placement;   // e.g., "Home Hero", "Home Promo"

    private LocalDate startDate;
    private LocalDate endDate;

    private String status = "DRAFT"; // "ACTIVE", "SCHEDULED", "DRAFT", "ARCHIVED"

    @Column(length = 2500)
    private String linkUrl;

    private String device = "All"; // "All", "Desktop", "Mobile"
    private String campaign;

    // Customer home page fields
    @Column(length = 500)
    private String subtitle;

    @Column(length = 60)
    private String ctaText;

    private Integer sortOrder = 0;

    private Boolean showCountdown = false;

    private LocalDateTime countdownEndsAt;

    public Banner() {
    }

    public Banner(String title, String imageUrl, String placement,
                  LocalDate startDate, LocalDate endDate, String status, String linkUrl) {
        this.title = title;
        this.imageUrl = imageUrl;
        this.placement = placement;
        this.startDate = startDate;
        this.endDate = endDate;
        this.status = status;
        this.linkUrl = linkUrl;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getPlacement() { return placement; }
    public void setPlacement(String placement) { this.placement = placement; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getLinkUrl() { return linkUrl; }
    public void setLinkUrl(String linkUrl) { this.linkUrl = linkUrl; }

    public String getDevice() { return device; }
    public void setDevice(String device) { this.device = device; }

    public String getCampaign() { return campaign; }
    public void setCampaign(String campaign) { this.campaign = campaign; }

    public String getSubtitle() { return subtitle; }
    public void setSubtitle(String subtitle) { this.subtitle = subtitle; }

    public String getCtaText() { return ctaText; }
    public void setCtaText(String ctaText) { this.ctaText = ctaText; }

    public Integer getSortOrder() { return sortOrder; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }

    public Boolean getShowCountdown() { return showCountdown; }
    public void setShowCountdown(Boolean showCountdown) { this.showCountdown = showCountdown; }

    public LocalDateTime getCountdownEndsAt() { return countdownEndsAt; }
    public void setCountdownEndsAt(LocalDateTime countdownEndsAt) { this.countdownEndsAt = countdownEndsAt; }
}