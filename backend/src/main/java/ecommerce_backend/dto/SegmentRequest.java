package ecommerce_backend.dto;

public class SegmentRequest {

    private String name;
    private String description;
    private String criteria;
    private String status;
    private Long estimatedCustomers;
    private String icon;

    public SegmentRequest() {
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCriteria() {
        return criteria;
    }

    public void setCriteria(String criteria) {
        this.criteria = criteria;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Long getEstimatedCustomers() {
        return estimatedCustomers;
    }

    public void setEstimatedCustomers(Long estimatedCustomers) {
        this.estimatedCustomers = estimatedCustomers;
    }

    public String getIcon() {
        return icon;
    }

    public void setIcon(String icon) {
        this.icon = icon;
    }
}