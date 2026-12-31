package ecommerce_backend.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.AdminUserRequest;
import ecommerce_backend.dto.AdminUserResponse;
import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.AdminUserService;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

    private final AdminUserService adminUserService;
    private final AdminAuthorizationService adminAuthorizationService;

    public AdminUserController(
            AdminUserService adminUserService,
            AdminAuthorizationService adminAuthorizationService) {

        this.adminUserService = adminUserService;
        this.adminAuthorizationService = adminAuthorizationService;
    }

    // =========================================================
    // ADMIN AUTHORIZATION (same pattern as other admin controllers)
    // =========================================================

    private ResponseEntity<ApiResponse<Void>> checkAdmin(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            return ResponseEntity.status(401)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "User not authenticated",
                                    null,
                                    "UNAUTHORIZED"
                            )
                    );
        }

        if (!adminAuthorizationService.isAdmin(authentication)) {

            return ResponseEntity.status(403)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Admin access required",
                                    null,
                                    "FORBIDDEN"
                            )
                    );
        }

        return null;
    }

    // =========================================================
    // GET ALL STAFF USERS
    // =========================================================

    @GetMapping
    public ResponseEntity<?> getAllStaffUsers(
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        List<AdminUserResponse> staff = adminUserService.getAllStaffUsers();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Staff users retrieved successfully",
                        staff,
                        null
                )
        );
    }

    // =========================================================
    // GET SINGLE STAFF USER BY ID
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> getStaffUserById(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        Optional<AdminUserResponse> staff = adminUserService.getStaffUserById(id);

        if (staff.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Staff user not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Staff user retrieved successfully",
                        staff.get(),
                        null
                )
        );
    }

    // =========================================================
    // CREATE STAFF USER
    // =========================================================

    @PostMapping
    public ResponseEntity<?> createStaffUser(
            @RequestBody AdminUserRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        AdminUserResponse created = adminUserService.createStaffUser(request);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Staff user created successfully",
                        created,
                        null
                )
        );
    }

    // =========================================================
    // UPDATE STAFF USER DETAILS
    // =========================================================

    @PutMapping("/{id}")
    public ResponseEntity<?> updateStaffUser(
            @PathVariable Long id,
            @RequestBody AdminUserRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        Optional<AdminUserResponse> updated = adminUserService.updateStaffUser(id, request);

        if (updated.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Staff user not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Staff user updated successfully",
                        updated.get(),
                        null
                )
        );
    }

    // =========================================================
    // UPDATE STAFF ROLE
    // =========================================================

    @PutMapping("/{id}/role")
    public ResponseEntity<?> updateStaffRole(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, String> requestBody,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        String newRole = requestBody.get("role");

        if (newRole == null || newRole.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Role value is required",
                                    null,
                                    "BAD_REQUEST"
                            )
                    );
        }

        Optional<AdminUserResponse> updated = adminUserService.updateStaffRole(id, newRole);

        if (updated.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Staff user not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Staff role updated successfully",
                        updated.get(),
                        null
                )
        );
    }

    // =========================================================
    // DEMOTE STAFF TO REGULAR USER (remove admin access)
    // =========================================================

    @PutMapping("/{id}/demote")
    public ResponseEntity<?> demoteToUser(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        Optional<AdminUserResponse> demoted = adminUserService.demoteToUser(id);

        if (demoted.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Staff user not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Staff access removed successfully",
                        demoted.get(),
                        null
                )
        );
    }
}