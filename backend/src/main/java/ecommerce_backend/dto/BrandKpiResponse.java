package ecommerce_backend.dto;

public class BrandKpiResponse {

    private long totalBrands;
    private long activeBrands;
    private long totalSeries;
    private long linkedProducts;

    public BrandKpiResponse() {
    }

    public BrandKpiResponse(long totalBrands, long activeBrands,
                            long totalSeries, long linkedProducts) {
        this.totalBrands = totalBrands;
        this.activeBrands = activeBrands;
        this.totalSeries = totalSeries;
        this.linkedProducts = linkedProducts;
    }

    public long getTotalBrands() {
        return totalBrands;
    }

    public void setTotalBrands(long totalBrands) {
        this.totalBrands = totalBrands;
    }

    public long getActiveBrands() {
        return activeBrands;
    }

    public void setActiveBrands(long activeBrands) {
        this.activeBrands = activeBrands;
    }

    public long getTotalSeries() {
        return totalSeries;
    }

    public void setTotalSeries(long totalSeries) {
        this.totalSeries = totalSeries;
    }

    public long getLinkedProducts() {
        return linkedProducts;
    }

    public void setLinkedProducts(long linkedProducts) {
        this.linkedProducts = linkedProducts;
    }
}