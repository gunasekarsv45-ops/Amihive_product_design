package ecommerce_backend.dto;

import java.time.LocalDateTime;

import ecommerce_backend.entity.Vendor;

public final class VendorDtos {

    private VendorDtos() {}

    /** Used for both POST (create) and PUT (update). */
    public record VendorRequest(
            String name,
            String contactPerson,
            String email,
            String phone,
            String address,
            String city,
            String state,
            String pincode,
            String gstNumber,
            Vendor.PaymentTerms paymentTerms,
            Vendor.Status status,
            String notes) {
    }

    public record StatusRequest(Vendor.Status status) {
    }

    public record VendorResponse(
            Long id,
            String vendorCode,
            String name,
            String contactPerson,
            String email,
            String phone,
            String address,
            String city,
            String state,
            String pincode,
            String gstNumber,
            Vendor.PaymentTerms paymentTerms,
            Vendor.Status status,
            String notes,
            LocalDateTime createdAt,
            LocalDateTime updatedAt) {

        public static VendorResponse from(Vendor v) {
            return new VendorResponse(
                    v.getId(), v.getVendorCode(), v.getName(), v.getContactPerson(),
                    v.getEmail(), v.getPhone(), v.getAddress(), v.getCity(),
                    v.getState(), v.getPincode(), v.getGstNumber(),
                    v.getPaymentTerms(), v.getStatus(), v.getNotes(),
                    v.getCreatedAt(), v.getUpdatedAt());
        }
    }
}