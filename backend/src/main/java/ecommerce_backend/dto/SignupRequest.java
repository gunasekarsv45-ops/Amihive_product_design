package ecommerce_backend.dto;

public record SignupRequest(
        String name,
        String email,
        String mobile,
        String password) {
}