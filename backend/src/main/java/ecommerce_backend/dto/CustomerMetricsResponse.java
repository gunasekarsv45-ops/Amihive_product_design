package ecommerce_backend.dto;

public class CustomerMetricsResponse {

    private Long newCustomers;
    private Long returningCustomers;
    private Double customerLifetimeValue;
    private Long refunds;
    private Long abandonedCarts;

    public CustomerMetricsResponse() {
    }

    public CustomerMetricsResponse(
            Long newCustomers,
            Long returningCustomers,
            Double customerLifetimeValue,
            Long refunds,
            Long abandonedCarts) {

        this.newCustomers = newCustomers;
        this.returningCustomers = returningCustomers;
        this.customerLifetimeValue = customerLifetimeValue;
        this.refunds = refunds;
        this.abandonedCarts = abandonedCarts;
    }

    public Long getNewCustomers() {
        return newCustomers;
    }

    public void setNewCustomers(Long newCustomers) {
        this.newCustomers = newCustomers;
    }

    public Long getReturningCustomers() {
        return returningCustomers;
    }

    public void setReturningCustomers(Long returningCustomers) {
        this.returningCustomers = returningCustomers;
    }

    public Double getCustomerLifetimeValue() {
        return customerLifetimeValue;
    }

    public void setCustomerLifetimeValue(Double customerLifetimeValue) {
        this.customerLifetimeValue = customerLifetimeValue;
    }

    public Long getRefunds() {
        return refunds;
    }

    public void setRefunds(Long refunds) {
        this.refunds = refunds;
    }

    public Long getAbandonedCarts() {
        return abandonedCarts;
    }

    public void setAbandonedCarts(Long abandonedCarts) {
        this.abandonedCarts = abandonedCarts;
    }
}