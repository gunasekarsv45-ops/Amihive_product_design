package ecommerce_backend.dto;

public class CustomerSegmentCountResponse {

    private String segment;
    private Long count;

    public CustomerSegmentCountResponse() {
    }

    public CustomerSegmentCountResponse(String segment, Long count) {
        this.segment = segment;
        this.count = count;
    }

    public String getSegment() {
        return segment;
    }

    public void setSegment(String segment) {
        this.segment = segment;
    }

    public Long getCount() {
        return count;
    }

    public void setCount(Long count) {
        this.count = count;
    }
}