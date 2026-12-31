package ecommerce_backend.dto;

public class IntegrationSummaryResponse {

    private Long total;
    private Long active;
    private Long inactive;
    private Long failed;

    public IntegrationSummaryResponse() {
    }

    public IntegrationSummaryResponse(Long total, Long active, Long inactive, Long failed) {
        this.total = total;
        this.active = active;
        this.inactive = inactive;
        this.failed = failed;
    }

    public Long getTotal() {
        return total;
    }

    public void setTotal(Long total) {
        this.total = total;
    }

    public Long getActive() {
        return active;
    }

    public void setActive(Long active) {
        this.active = active;
    }

    public Long getInactive() {
        return inactive;
    }

    public void setInactive(Long inactive) {
        this.inactive = inactive;
    }

    public Long getFailed() {
        return failed;
    }

    public void setFailed(Long failed) {
        this.failed = failed;
    }
}