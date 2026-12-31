package ecommerce_backend.dto;

public class CustomerLocationResponse {

    private String country;
    private Long count;
    private Double percentage;

    public CustomerLocationResponse() {
    }

    public CustomerLocationResponse(String country, Long count, Double percentage) {
        this.country = country;
        this.count = count;
        this.percentage = percentage;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public Long getCount() {
        return count;
    }

    public void setCount(Long count) {
        this.count = count;
    }

    public Double getPercentage() {
        return percentage;
    }

    public void setPercentage(Double percentage) {
        this.percentage = percentage;
    }
}