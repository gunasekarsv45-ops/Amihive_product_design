package ecommerce_backend.dto;

public class TopProductResponse {

    private Long productId;
    private String productName;
    private Long unitsSold;
    private Double revenue;

    public TopProductResponse() {
    }

    public TopProductResponse(
            Long productId,
            String productName,
            Long unitsSold,
            Double revenue) {

        this.productId = productId;
        this.productName = productName;
        this.unitsSold = unitsSold;
        this.revenue = revenue;
    }

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
    }

    public Long getUnitsSold() {
        return unitsSold;
    }

    public void setUnitsSold(Long unitsSold) {
        this.unitsSold = unitsSold;
    }

    public Double getRevenue() {
        return revenue;
    }

    public void setRevenue(Double revenue) {
        this.revenue = revenue;
    }
}