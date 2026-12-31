package ecommerce_backend.dto;

import java.time.LocalDateTime;

public class ProfileDtos {

    private ProfileDtos() {
    }

    public record ProfileResponse(
            Long id,
            String name,
            String email,
            String mobile,
            String country,
            String role,
            LocalDateTime memberSince,
            long orderCount,
            double totalSpent,
            long wishlistCount,
            long addressCount,
            long points,
            long couponCount,
            String firstName,
            String lastName,
            String gender) {
    }

    // Send either "name" OR "firstName"/"lastName". All fields optional:
    // null = leave unchanged. Blank mobile/gender = clear it.
    public record UpdateProfileRequest(
            String name,
            String firstName,
            String lastName,
            String mobile,
            String gender) {
    }

    public record ChangePasswordRequest(
            String currentPassword,
            String newPassword) {
    }
}