package ecommerce_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.AddressRequest;
import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.entity.Address;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.AddressRepository;
import ecommerce_backend.repository.UserRepository;
import ecommerce_backend.service.AddressService;

@RestController
@RequestMapping("/api/addresses")
@CrossOrigin(origins = {
        "http://127.0.0.1:5173",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://localhost:3000"
})
public class AddressController {

    private final AddressService addressService;
    private final UserRepository userRepository;
    private final AddressRepository addressRepository;

    public AddressController(
            AddressService addressService,
            UserRepository userRepository,
            AddressRepository addressRepository) {

        this.addressService = addressService;
        this.userRepository = userRepository;
        this.addressRepository = addressRepository;
    }

    // =========================================================
    // CURRENT USER (no user id needed)
    // =========================================================

    // GET /api/addresses/me  (default address first)
    @GetMapping("/me")
    public ResponseEntity<?> getMyAddresses(Authentication authentication) {

        Long userId = currentUserId(authentication);

        if (userId == null) {
            return error(401, "User not authenticated", "UNAUTHORIZED");
        }

        return ok("Addresses retrieved successfully",
                addressService.getAddressesByUser(userId));
    }

    // POST /api/addresses
    @PostMapping
    public ResponseEntity<?> addMyAddress(
            @RequestBody AddressRequest request,
            Authentication authentication) {

        Long userId = currentUserId(authentication);

        if (userId == null) {
            return error(401, "User not authenticated", "UNAUTHORIZED");
        }

        return ok("Address added successfully",
                addressService.addAddress(userId, request.toEntity()));
    }

    // =========================================================
    // BY USER ID (kept for the existing frontend calls)
    // =========================================================

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getAddresses(
            @PathVariable Long userId,
            Authentication authentication) {

        if (!isSameUser(userId, authentication)) {
            return error(403,
                    "You can only access your own addresses", "FORBIDDEN");
        }

        return ok("Addresses retrieved successfully",
                addressService.getAddressesByUser(userId));
    }

    @PostMapping("/user/{userId}")
    public ResponseEntity<?> addAddress(
            @PathVariable Long userId,
            @RequestBody AddressRequest request,
            Authentication authentication) {

        if (!isSameUser(userId, authentication)) {
            return error(403,
                    "You can only add an address to your own account",
                    "FORBIDDEN");
        }

        return ok("Address added successfully",
                addressService.addAddress(userId, request.toEntity()));
    }

    // =========================================================
    // UPDATE / DEFAULT / DELETE (ownership checked)
    // =========================================================

    @PutMapping("/{addressId}")
    public ResponseEntity<?> updateAddress(
            @PathVariable Long addressId,
            @RequestBody AddressRequest request,
            Authentication authentication) {

        Long userId = currentUserId(authentication);

        if (userId == null) {
            return error(401, "User not authenticated", "UNAUTHORIZED");
        }

        ResponseEntity<?> problem = checkOwner(
                addressId, userId, "You can only update your own address");

        if (problem != null) {
            return problem;
        }

        return ok("Address updated successfully",
                addressService.updateAddress(addressId, request.toEntity()));
    }

    @PutMapping("/{addressId}/default")
    public ResponseEntity<?> setDefaultAddress(
            @PathVariable Long addressId,
            Authentication authentication) {

        Long userId = currentUserId(authentication);

        if (userId == null) {
            return error(401, "User not authenticated", "UNAUTHORIZED");
        }

        ResponseEntity<?> problem = checkOwner(
                addressId, userId, "You can only change your own address");

        if (problem != null) {
            return problem;
        }

        return ok("Default address updated successfully",
                addressService.setDefaultAddress(userId, addressId));
    }

    @DeleteMapping("/{addressId}")
    public ResponseEntity<?> deleteAddress(
            @PathVariable Long addressId,
            Authentication authentication) {

        Long userId = currentUserId(authentication);

        if (userId == null) {
            return error(401, "User not authenticated", "UNAUTHORIZED");
        }

        ResponseEntity<?> problem = checkOwner(
                addressId, userId, "You can only delete your own address");

        if (problem != null) {
            return problem;
        }

        addressService.deleteAddress(addressId);

        return ok("Address deleted successfully", null);
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private Long currentUserId(Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()) {
            return null;
        }

        User user = userRepository
                .findByEmail(authentication.getName())
                .orElse(null);

        return user != null ? user.getId() : null;
    }

    private boolean isSameUser(
            Long requestedUserId,
            Authentication authentication) {

        Long authenticatedUserId = currentUserId(authentication);

        return authenticatedUserId != null
                && authenticatedUserId.equals(requestedUserId);
    }

    // null = ok, otherwise the 404 / 403 response to return
    private ResponseEntity<?> checkOwner(
            Long addressId,
            Long userId,
            String forbiddenMessage) {

        Address existing = addressRepository.findById(addressId).orElse(null);

        if (existing == null) {
            return error(404, "Address not found", "NOT_FOUND");
        }

        if (existing.getUser() == null
                || !existing.getUser().getId().equals(userId)) {
            return error(403, forbiddenMessage, "FORBIDDEN");
        }

        return null;
    }

    private static <T> ResponseEntity<ApiResponse<T>> ok(
            String message, T data) {

        return ResponseEntity.ok(
                new ApiResponse<>(true, message, data, null));
    }

    private static ResponseEntity<ApiResponse<Object>> error(
            int status, String message, String code) {

        return ResponseEntity.status(status)
                .body(new ApiResponse<>(false, message, null, code));
    }
}