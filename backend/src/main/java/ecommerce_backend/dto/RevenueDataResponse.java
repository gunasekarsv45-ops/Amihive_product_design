package ecommerce_backend.dto;

public class RevenueDataResponse {

    private String date;
    private Double revenue;
    private Long orders;

    public RevenueDataResponse() {
    }

    public RevenueDataResponse(
            String date,
            Double revenue,
            Long orders) {

        this.date = date;
        this.revenue = revenue;
        this.orders = orders;
    }

    public String getDate() {
        return date;
    }

    public void setDate(String date) {
        this.date = date;
    }

    public Double getRevenue() {
        return revenue;
    }

    public void setRevenue(Double revenue) {
        this.revenue = revenue;
    }

    public Long getOrders() {
        return orders;
    }

    public void setOrders(Long orders) {
        this.orders = orders;
    }
}