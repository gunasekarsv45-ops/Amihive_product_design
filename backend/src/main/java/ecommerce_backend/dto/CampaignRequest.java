package ecommerce_backend.dto;

public class CampaignRequest {

    private String name;
    private Long segmentId;

    public CampaignRequest() {
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Long getSegmentId() {
        return segmentId;
    }

    public void setSegmentId(Long segmentId) {
        this.segmentId = segmentId;
    }
}