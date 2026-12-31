package ecommerce_backend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class BannerResponse {

    private Long id;
    private String title;
    private String imageUrl;
    private String placement;
    private LocalDate startDate;
    private LocalDate endDate;
    private String status;
    private String linkUrl;
    private String device;
    private String campaign;

    // Customer home page text + display fields
    private String subtitle;
    private String ctaText;
    private Integer sortOrder;
    private Boolean showCountdown;
    private LocalDateTime countdownEndsAt;

    public BannerResponse() {
    }

    // Original constructor kept so any existing caller still compiles
    public BannerResponse(Long id, String title, String imageUrl, String placement,
                           LocalDate startDate, LocalDate endDate, String status, String linkUrl,
                           String device, String campaign) {
        this.id = id;
        this.title = title;
        this.imageUrl = imageUrl;
        this.placement = placement;
        this.startDate = startDate;
        this.endDate = endDate;
        this.status = status;
        this.linkUrl = linkUrl;
        this.device = device;
        this.campaign = campaign;
    }

    public BannerResponse(Long id, String title, String imageUrl, String placement,
                           LocalDate startDate, LocalDate endDate, String status, String linkUrl,
                           String device, String campaign, String subtitle, String ctaText,
                           Integer sortOrder, Boolean showCountdown, LocalDateTime countdownEndsAt) {
        this(id, title, imageUrl, placement, startDate, endDate, status, linkUrl, device, campaign);
        this.subtitle = subtitle;
        this.ctaText = ctaText;
        this.sortOrder = sortOrder;
        this.showCountdown = showCountdown;
        this.countdownEndsAt = countdownEndsAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public String getPlacement() {
        return placement;
    }

    public void setPlacement(String placement) {
        this.placement = placement;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getLinkUrl() {
        return linkUrl;
    }

    public void setLinkUrl(String linkUrl) {
        this.linkUrl = linkUrl;
    }

    public String getDevice() {
        return device;
    }

    public void setDevice(String device) {
        this.device = device;
    }

    public String getCampaign() {
        return campaign;
    }

    public void setCampaign(String campaign) {
        this.campaign = campaign;
    }

    public String getSubtitle() {
        return subtitle;
    }

    public void setSubtitle(String subtitle) {
        this.subtitle = subtitle;
    }

    public String getCtaText() {
        return ctaText;
    }

    public void setCtaText(String ctaText) {
        this.ctaText = ctaText;
    }

    public Integer getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(Integer sortOrder) {
        this.sortOrder = sortOrder;
    }

    public Boolean getShowCountdown() {
        return showCountdown;
    }

    public void setShowCountdown(Boolean showCountdown) {
        this.showCountdown = showCountdown;
    }

    public LocalDateTime getCountdownEndsAt() {
        return countdownEndsAt;
    }

    public void setCountdownEndsAt(LocalDateTime countdownEndsAt) {
        this.countdownEndsAt = countdownEndsAt;
    }
}