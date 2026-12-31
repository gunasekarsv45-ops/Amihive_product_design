package ecommerce_backend.dto;

public class SegmentAnalyticsResponse {

    private Long segmentId;
    private String segmentName;
    private Long customerCount;
    private Double share;
    private Double revenue;
    private Double openRate;
    private Double growthPercentage;
    private Long campaignsSent;

    public SegmentAnalyticsResponse() {
    }

    public SegmentAnalyticsResponse(
            Long segmentId,
            String segmentName,
            Long customerCount,
            Double share,
            Double revenue,
            Double openRate,
            Double growthPercentage,
            Long campaignsSent) {

        this.segmentId = segmentId;
        this.segmentName = segmentName;
        this.customerCount = customerCount;
        this.share = share;
        this.revenue = revenue;
        this.openRate = openRate;
        this.growthPercentage = growthPercentage;
        this.campaignsSent = campaignsSent;
    }

    public Long getSegmentId() {
        return segmentId;
    }

    public void setSegmentId(Long segmentId) {
        this.segmentId = segmentId;
    }

    public String getSegmentName() {
        return segmentName;
    }

    public void setSegmentName(String segmentName) {
        this.segmentName = segmentName;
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

    public Double getRevenue() {
        return revenue;
    }

    public void setRevenue(Double revenue) {
        this.revenue = revenue;
    }

    public Double getOpenRate() {
        return openRate;
    }

    public void setOpenRate(Double openRate) {
        this.openRate = openRate;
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