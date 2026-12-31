package ecommerce_backend.dto;

public class StoreHealthResponse {

    private String overallStatus; // "EXCELLENT", "GOOD", "DEGRADED", "DOWN"
    private Boolean databaseConnected;

    private Long totalProducts;
    private Long totalOrders;
    private Long totalCustomers;
    private Long totalStaff;
    private Long lowStockProducts;
    private Long outOfStockProducts;
    private Long pendingOrders;
    private Long pendingReturns;
    private Long pendingReviews;

    private String checkedAt;

    public StoreHealthResponse() {
    }

    public StoreHealthResponse(String overallStatus, Boolean databaseConnected,
                                Long totalProducts, Long totalOrders, Long totalCustomers,
                                Long totalStaff, Long lowStockProducts, Long outOfStockProducts,
                                Long pendingOrders, Long pendingReturns, Long pendingReviews,
                                String checkedAt) {
        this.overallStatus = overallStatus;
        this.databaseConnected = databaseConnected;
        this.totalProducts = totalProducts;
        this.totalOrders = totalOrders;
        this.totalCustomers = totalCustomers;
        this.totalStaff = totalStaff;
        this.lowStockProducts = lowStockProducts;
        this.outOfStockProducts = outOfStockProducts;
        this.pendingOrders = pendingOrders;
        this.pendingReturns = pendingReturns;
        this.pendingReviews = pendingReviews;
        this.checkedAt = checkedAt;
    }

    public String getOverallStatus() {
        return overallStatus;
    }

    public void setOverallStatus(String overallStatus) {
        this.overallStatus = overallStatus;
    }

    public Boolean getDatabaseConnected() {
        return databaseConnected;
    }

    public void setDatabaseConnected(Boolean databaseConnected) {
        this.databaseConnected = databaseConnected;
    }

    public Long getTotalProducts() {
        return totalProducts;
    }

    public void setTotalProducts(Long totalProducts) {
        this.totalProducts = totalProducts;
    }

    public Long getTotalOrders() {
        return totalOrders;
    }

    public void setTotalOrders(Long totalOrders) {
        this.totalOrders = totalOrders;
    }

    public Long getTotalCustomers() {
        return totalCustomers;
    }

    public void setTotalCustomers(Long totalCustomers) {
        this.totalCustomers = totalCustomers;
    }

    public Long getTotalStaff() {
        return totalStaff;
    }

    public void setTotalStaff(Long totalStaff) {
        this.totalStaff = totalStaff;
    }

    public Long getLowStockProducts() {
        return lowStockProducts;
    }

    public void setLowStockProducts(Long lowStockProducts) {
        this.lowStockProducts = lowStockProducts;
    }

    public Long getOutOfStockProducts() {
        return outOfStockProducts;
    }

    public void setOutOfStockProducts(Long outOfStockProducts) {
        this.outOfStockProducts = outOfStockProducts;
    }

    public Long getPendingOrders() {
        return pendingOrders;
    }

    public void setPendingOrders(Long pendingOrders) {
        this.pendingOrders = pendingOrders;
    }

    public Long getPendingReturns() {
        return pendingReturns;
    }

    public void setPendingReturns(Long pendingReturns) {
        this.pendingReturns = pendingReturns;
    }

    public Long getPendingReviews() {
        return pendingReviews;
    }

    public void setPendingReviews(Long pendingReviews) {
        this.pendingReviews = pendingReviews;
    }

    public String getCheckedAt() {
        return checkedAt;
    }

    public void setCheckedAt(String checkedAt) {
        this.checkedAt = checkedAt;
    }
}