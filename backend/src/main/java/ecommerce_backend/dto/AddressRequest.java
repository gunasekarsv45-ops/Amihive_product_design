package ecommerce_backend.dto;

import ecommerce_backend.entity.Address;

public class AddressRequest {

    private String fullName;
    private String mobile;
    private String address;
    private String addressLine2;
    private String city;
    private String state;
    private String pincode;

    // HOME | WORK | OTHER
    private String addressType;

    private Boolean defaultAddress;

    public AddressRequest() {
    }

    public Address toEntity() {

        Address entity = new Address();

        entity.setFullName(fullName);
        entity.setMobile(mobile);
        entity.setAddress(address);
        entity.setAddressLine2(addressLine2);
        entity.setCity(city);
        entity.setState(state);
        entity.setPincode(pincode);
        entity.setAddressType(addressType);
        entity.setDefaultAddress(defaultAddress);

        return entity;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getMobile() {
        return mobile;
    }

    public void setMobile(String mobile) {
        this.mobile = mobile;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getAddressLine2() {
        return addressLine2;
    }

    public void setAddressLine2(String addressLine2) {
        this.addressLine2 = addressLine2;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public String getPincode() {
        return pincode;
    }

    public void setPincode(String pincode) {
        this.pincode = pincode;
    }

    public String getAddressType() {
        return addressType;
    }

    public void setAddressType(String addressType) {
        this.addressType = addressType;
    }

    public Boolean getDefaultAddress() {
        return defaultAddress;
    }

    public void setDefaultAddress(Boolean defaultAddress) {
        this.defaultAddress = defaultAddress;
    }
}