package ecommerce_backend.dto;

public class SegmentKpiResponse {

    private Long totalSegments;
    private Long activeSegments;
    private Long totalCustomers;
    private Double avgSegmentSize;
    private Long campaignsSent;

    // =========================================================
    // TREND (compared with 7 days ago)
    // null = trend not available for that metric
    // =========================================================

    private KpiTrend totalSegmentsTrend;
    private KpiTrend activeSegmentsTrend;
    private KpiTrend totalCustomersTrend;
    private KpiTrend avgSegmentSizeTrend;
    private KpiTrend campaignsSentTrend;

    private String comparisonLabel = "vs last 7 days";

    public SegmentKpiResponse() {
    }

    public SegmentKpiResponse(
            Long totalSegments,
            Long activeSegments,
            Long totalCustomers,
            Double avgSegmentSize,
            Long campaignsSent) {

        this.totalSegments = totalSegments;
        this.activeSegments = activeSegments;
        this.totalCustomers = totalCustomers;
        this.avgSegmentSize = avgSegmentSize;
        this.campaignsSent = campaignsSent;
    }

    public Long getTotalSegments() {
        return totalSegments;
    }

    public void setTotalSegments(Long totalSegments) {
        this.totalSegments = totalSegments;
    }

    public Long getActiveSegments() {
        return activeSegments;
    }

    public void setActiveSegments(Long activeSegments) {
        this.activeSegments = activeSegments;
    }

    public Long getTotalCustomers() {
        return totalCustomers;
    }

    public void setTotalCustomers(Long totalCustomers) {
        this.totalCustomers = totalCustomers;
    }

    public Double getAvgSegmentSize() {
        return avgSegmentSize;
    }

    public void setAvgSegmentSize(Double avgSegmentSize) {
        this.avgSegmentSize = avgSegmentSize;
    }

    public Long getCampaignsSent() {
        return campaignsSent;
    }

    public void setCampaignsSent(Long campaignsSent) {
        this.campaignsSent = campaignsSent;
    }

    public KpiTrend getTotalSegmentsTrend() {
        return totalSegmentsTrend;
    }

    public void setTotalSegmentsTrend(KpiTrend totalSegmentsTrend) {
        this.totalSegmentsTrend = totalSegmentsTrend;
    }

    public KpiTrend getActiveSegmentsTrend() {
        return activeSegmentsTrend;
    }

    public void setActiveSegmentsTrend(KpiTrend activeSegmentsTrend) {
        this.activeSegmentsTrend = activeSegmentsTrend;
    }

    public KpiTrend getTotalCustomersTrend() {
        return totalCustomersTrend;
    }

    public void setTotalCustomersTrend(KpiTrend totalCustomersTrend) {
        this.totalCustomersTrend = totalCustomersTrend;
    }

    public KpiTrend getAvgSegmentSizeTrend() {
        return avgSegmentSizeTrend;
    }

    public void setAvgSegmentSizeTrend(KpiTrend avgSegmentSizeTrend) {
        this.avgSegmentSizeTrend = avgSegmentSizeTrend;
    }

    public KpiTrend getCampaignsSentTrend() {
        return campaignsSentTrend;
    }

    public void setCampaignsSentTrend(KpiTrend campaignsSentTrend) {
        this.campaignsSentTrend = campaignsSentTrend;
    }

    public String getComparisonLabel() {
        return comparisonLabel;
    }

    public void setComparisonLabel(String comparisonLabel) {
        this.comparisonLabel = comparisonLabel;
    }
}