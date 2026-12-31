package ecommerce_backend.dto;

import java.util.List;

public class SegmentOverviewResponse {

    private Long totalSegments;
    private Long customerBase;
    private Double averageShare;
    private List<SegmentAnalyticsResponse> segments;

    public SegmentOverviewResponse() {
    }

    public SegmentOverviewResponse(
            Long totalSegments,
            Long customerBase,
            Double averageShare,
            List<SegmentAnalyticsResponse> segments) {

        this.totalSegments = totalSegments;
        this.customerBase = customerBase;
        this.averageShare = averageShare;
        this.segments = segments;
    }

    public Long getTotalSegments() {
        return totalSegments;
    }

    public void setTotalSegments(Long totalSegments) {
        this.totalSegments = totalSegments;
    }

    public Long getCustomerBase() {
        return customerBase;
    }

    public void setCustomerBase(Long customerBase) {
        this.customerBase = customerBase;
    }

    public Double getAverageShare() {
        return averageShare;
    }

    public void setAverageShare(Double averageShare) {
        this.averageShare = averageShare;
    }

    public List<SegmentAnalyticsResponse> getSegments() {
        return segments;
    }

    public void setSegments(List<SegmentAnalyticsResponse> segments) {
        this.segments = segments;
    }
}