package ecommerce_backend.dto;

public class SegmentAnalyticsRequest {

    private Double openRate;
    private Double revenue;
    private Double growthPercentage;
    private Long campaignsSent;

    public SegmentAnalyticsRequest() {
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