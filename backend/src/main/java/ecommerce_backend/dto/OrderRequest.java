package ecommerce_backend.dto;

public class OrderRequest {

    private Long addressId;

    public OrderRequest() {
    }

    public Long getAddressId() {
        return addressId;
    }

    public void setAddressId(Long addressId) {
        this.addressId = addressId;
    }
}