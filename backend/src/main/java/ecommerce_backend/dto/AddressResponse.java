package ecommerce_backend.dto;

public class AddressResponse {

    private Long id;
    private String fullName;
    private String mobile;
    private String address;
    private String addressLine2;
    private String city;
    private String state;
    private String pincode;
    private String addressType;
    private Boolean defaultAddress;

    public AddressResponse() {
    }

    // Old constructor kept so any existing caller still compiles
    public AddressResponse(Long id, String fullName, String mobile,
                            String address, String city,
                            String state, String pincode) {
        this(id, fullName, mobile, address, null,
                city, state, pincode, "HOME", false);
    }

    public AddressResponse(Long id, String fullName, String mobile,
                            String address, String addressLine2,
                            String city, String state, String pincode,
                            String addressType, Boolean defaultAddress) {
        this.id = id;
        this.fullName = fullName;
        this.mobile = mobile;
        this.address = address;
        this.addressLine2 = addressLine2;
        this.city = city;
        this.state = state;
        this.pincode = pincode;
        this.addressType = addressType;
        this.defaultAddress = defaultAddress;
    }

    public Long getId() {
        return id;
    }

    public String getFullName() {
        return fullName;
    }

    public String getMobile() {
        return mobile;
    }

    public String getAddress() {
        return address;
    }

    public String getAddressLine2() {
        return addressLine2;
    }

    public String getCity() {
        return city;
    }

    public String getState() {
        return state;
    }

    public String getPincode() {
        return pincode;
    }

    public String getAddressType() {
        return addressType;
    }

    public Boolean getDefaultAddress() {
        return defaultAddress;
    }
}