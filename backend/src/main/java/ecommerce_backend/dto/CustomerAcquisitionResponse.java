package ecommerce_backend.dto;

public class CustomerAcquisitionResponse {

    private Long newCustomers;
    private Long returningCustomers;

    public CustomerAcquisitionResponse() {
    }

    public CustomerAcquisitionResponse(
            Long newCustomers,
            Long returningCustomers) {

        this.newCustomers = newCustomers;
        this.returningCustomers = returningCustomers;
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
}