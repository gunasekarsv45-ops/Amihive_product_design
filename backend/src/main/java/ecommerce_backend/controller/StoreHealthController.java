package ecommerce_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.StoreHealthResponse;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.StoreHealthService;

@RestController
@RequestMapping("/api/admin/store-health")
public class StoreHealthController {

    private final StoreHealthService storeHealthService;
    private final AdminAuthorizationService adminAuthorizationService;

    public StoreHealthController(
            StoreHealthService storeHealthService,
            AdminAuthorizationService adminAuthorizationService) {

        this.storeHealthService = storeHealthService;
        this.adminAuthorizationService = adminAuthorizationService;
    }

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

    @GetMapping
    public ResponseEntity<?> getStoreHealth(
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        StoreHealthResponse health = storeHealthService.getStoreHealth();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Store health retrieved successfully",
                        health,
                        null
                )
        );
    }
}