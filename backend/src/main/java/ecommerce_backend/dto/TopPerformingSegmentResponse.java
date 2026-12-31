package ecommerce_backend.dto;

public class TopPerformingSegmentResponse {

    private Integer rank;
    private Long segmentId;
    private String segmentName;
    private Long customerCount;
    private Double openRate;
    private Double revenue;
    private Double growthPercentage;
    private Long campaignsSent;

    public TopPerformingSegmentResponse() {
    }

    public TopPerformingSegmentResponse(
            Integer rank,
            Long segmentId,
            String segmentName,
            Long customerCount,
            Double openRate,
            Double revenue,
            Double growthPercentage,
            Long campaignsSent) {

        this.rank = rank;
        this.segmentId = segmentId;
        this.segmentName = segmentName;
        this.customerCount = customerCount;
        this.openRate = openRate;
        this.revenue = revenue;
        this.growthPercentage = growthPercentage;
        this.campaignsSent = campaignsSent;
    }

    public Integer getRank() {
        return rank;
    }

    public void setRank(Integer rank) {
        this.rank = rank;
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