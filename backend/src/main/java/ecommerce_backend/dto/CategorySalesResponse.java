package ecommerce_backend.dto;

public class CategorySalesResponse {

    private String category;
    private Double revenue;
    private Double percentage;

    public CategorySalesResponse() {
    }

    public CategorySalesResponse(
            String category,
            Double revenue,
            Double percentage) {

        this.category = category;
        this.revenue = revenue;
        this.percentage = percentage;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public Double getRevenue() {
        return revenue;
    }

    public void setRevenue(Double revenue) {
        this.revenue = revenue;
    }

    public Double getPercentage() {
        return percentage;
    }

    public void setPercentage(Double percentage) {
        this.percentage = percentage;
    }
}