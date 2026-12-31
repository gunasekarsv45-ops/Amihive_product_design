package ecommerce_backend.dto;

import java.time.LocalDateTime;
import java.util.List;

public class TrackingResponse {

    private Long orderId;
    private String status;
    private String trackingId;
    private String courier;
    private LocalDateTime estimatedDelivery;
    private int currentStep;
    private List<TrackingEventResponse> timeline;

    public TrackingResponse() {
    }

    public TrackingResponse(
            Long orderId,
            String status,
            String trackingId,
            String courier,
            LocalDateTime estimatedDelivery,
            int currentStep,
            List<TrackingEventResponse> timeline) {

        this.orderId = orderId;
        this.status = status;
        this.trackingId = trackingId;
        this.courier = courier;
        this.estimatedDelivery = estimatedDelivery;
        this.currentStep = currentStep;
        this.timeline = timeline;
    }

    public Long getOrderId() {
        return orderId;
    }

    public String getStatus() {
        return status;
    }

    public String getTrackingId() {
        return trackingId;
    }

    public String getCourier() {
        return courier;
    }

    public LocalDateTime getEstimatedDelivery() {
        return estimatedDelivery;
    }

    public int getCurrentStep() {
        return currentStep;
    }

    public List<TrackingEventResponse> getTimeline() {
        return timeline;
    }
}