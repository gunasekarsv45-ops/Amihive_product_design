package ecommerce_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.StoreSettingsRequest;
import ecommerce_backend.dto.StoreSettingsResponse;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.StoreSettingsService;

@RestController
@RequestMapping("/api/admin/settings")
public class StoreSettingsController {

    private final StoreSettingsService storeSettingsService;
    private final AdminAuthorizationService adminAuthorizationService;

    public StoreSettingsController(
            StoreSettingsService storeSettingsService,
            AdminAuthorizationService adminAuthorizationService) {

        this.storeSettingsService = storeSettingsService;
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
    public ResponseEntity<?> getSettings(
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        StoreSettingsResponse settings =
                storeSettingsService.getSettings();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Store settings retrieved successfully",
                        settings,
                        null
                )
        );
    }

    @PutMapping
    public ResponseEntity<?> updateSettings(
            @RequestBody StoreSettingsRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        try {

            StoreSettingsResponse updated =
                    storeSettingsService.updateSettings(
                            request,
                            authentication.getName()
                    );

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Store settings updated successfully",
                            updated,
                            null
                    )
            );

        } catch (ResponseStatusException ex) {

            return ResponseEntity.status(ex.getStatusCode())
                    .body(
                            new ApiResponse<>(
                                    false,
                                    ex.getReason(),
                                    null,
                                    "VALIDATION_ERROR"
                            )
                    );
        }
    }
}