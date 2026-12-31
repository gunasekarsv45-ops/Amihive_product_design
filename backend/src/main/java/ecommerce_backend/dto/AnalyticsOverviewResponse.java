package ecommerce_backend.dto;

public class AnalyticsOverviewResponse {

    private Double totalRevenue;
    private Long totalOrders;
    private Long totalCustomers;
    private Double averageOrderValue;
    private Double conversionRate;

    private Double revenueChange;
    private Double ordersChange;
    private Double customersChange;
    private Double averageOrderValueChange;

    public AnalyticsOverviewResponse() {
    }

    public AnalyticsOverviewResponse(
            Double totalRevenue,
            Long totalOrders,
            Long totalCustomers,
            Double averageOrderValue,
            Double conversionRate,
            Double revenueChange,
            Double ordersChange,
            Double customersChange,
            Double averageOrderValueChange) {

        this.totalRevenue = totalRevenue;
        this.totalOrders = totalOrders;
        this.totalCustomers = totalCustomers;
        this.averageOrderValue = averageOrderValue;
        this.conversionRate = conversionRate;
        this.revenueChange = revenueChange;
        this.ordersChange = ordersChange;
        this.customersChange = customersChange;
        this.averageOrderValueChange = averageOrderValueChange;
    }

    public Double getTotalRevenue() {
        return totalRevenue;
    }

    public void setTotalRevenue(Double totalRevenue) {
        this.totalRevenue = totalRevenue;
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

    public Double getAverageOrderValue() {
        return averageOrderValue;
    }

    public void setAverageOrderValue(Double averageOrderValue) {
        this.averageOrderValue = averageOrderValue;
    }

    public Double getConversionRate() {
        return conversionRate;
    }

    public void setConversionRate(Double conversionRate) {
        this.conversionRate = conversionRate;
    }

    public Double getRevenueChange() {
        return revenueChange;
    }

    public void setRevenueChange(Double revenueChange) {
        this.revenueChange = revenueChange;
    }

    public Double getOrdersChange() {
        return ordersChange;
    }

    public void setOrdersChange(Double ordersChange) {
        this.ordersChange = ordersChange;
    }

    public Double getCustomersChange() {
        return customersChange;
    }

    public void setCustomersChange(Double customersChange) {
        this.customersChange = customersChange;
    }

    public Double getAverageOrderValueChange() {
        return averageOrderValueChange;
    }

    public void setAverageOrderValueChange(Double averageOrderValueChange) {
        this.averageOrderValueChange = averageOrderValueChange;
    }
}