package ecommerce_backend.dto;

public class CheckoutRequest {

    // Use an already saved address
    private Long addressId;

    // OR a brand-new address typed on the checkout page.
    // If present, it is saved to the user's addresses and used for delivery.
    private NewAddress newAddress;

    private String paymentMethod;
    private String couponCode;

    public CheckoutRequest() {
    }

    public Long getAddressId() {
        return addressId;
    }

    public void setAddressId(Long addressId) {
        this.addressId = addressId;
    }

    public NewAddress getNewAddress() {
        return newAddress;
    }

    public void setNewAddress(NewAddress newAddress) {
        this.newAddress = newAddress;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getCouponCode() {
        return couponCode;
    }

    public void setCouponCode(String couponCode) {
        this.couponCode = couponCode;
    }

    // Same field names as the Manage Address (POST /api/addresses) body
    public static class NewAddress {

        private String fullName;
        private String mobile;
        private String address;
        private String addressLine2;
        private String city;
        private String state;
        private String pincode;
        private String addressType;

        public NewAddress() {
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
    }
}