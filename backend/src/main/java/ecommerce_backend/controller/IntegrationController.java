package ecommerce_backend.controller;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.IntegrationRequest;
import ecommerce_backend.dto.IntegrationResponse;
import ecommerce_backend.dto.IntegrationSummaryResponse;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.IntegrationService;

@RestController
@RequestMapping("/api/admin/integrations")
public class IntegrationController {

    private final IntegrationService integrationService;
    private final AdminAuthorizationService adminAuthorizationService;

    public IntegrationController(
            IntegrationService integrationService,
            AdminAuthorizationService adminAuthorizationService) {

        this.integrationService = integrationService;
        this.adminAuthorizationService =
                adminAuthorizationService;
    }

    // =========================================================
    // ADMIN AUTHORIZATION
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

        if (!adminAuthorizationService.isAdmin(
                authentication)) {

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
    // CREATE
    // =========================================================

    @PostMapping
    public ResponseEntity<?> createIntegration(
            @RequestBody IntegrationRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        IntegrationResponse created =
                integrationService.createIntegration(request);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Integration created successfully",
                        created,
                        null
                )
        );
    }

    // =========================================================
    // GET ALL / SEARCH / FILTER
    // =========================================================

    @GetMapping
    public ResponseEntity<?> getAllIntegrations(
            @RequestParam(required = false)
            String status,

            @RequestParam(required = false)
            String keyword,

            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        List<IntegrationResponse> integrations;

        boolean hasKeyword =
                keyword != null &&
                !keyword.isBlank();

        boolean hasStatus =
                status != null &&
                !status.isBlank();

        /*
         * Both filters supplied.
         */
        if (hasKeyword && hasStatus) {

            integrations =
                    integrationService.searchIntegrations(
                            keyword.trim(),
                            status.trim()
                    );
        }

        /*
         * Keyword only.
         */
        else if (hasKeyword) {

            integrations =
                    integrationService.searchIntegrations(
                            keyword.trim()
                    );
        }

        /*
         * Status only.
         */
        else if (hasStatus) {

            integrations =
                    integrationService.getIntegrationsByStatus(
                            status.trim()
                    );
        }

        /*
         * No filters.
         */
        else {

            integrations =
                    integrationService.getAllIntegrations();
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Integrations retrieved successfully",
                        integrations,
                        null
                )
        );
    }

    // =========================================================
    // SUMMARY
    // =========================================================

    @GetMapping("/summary")
    public ResponseEntity<?> getSummary(
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        IntegrationSummaryResponse summary =
                integrationService.getSummary();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Integration summary retrieved successfully",
                        summary,
                        null
                )
        );
    }

    // =========================================================
    // GET BY ID
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> getIntegrationById(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        Optional<IntegrationResponse> integration =
                integrationService.getIntegrationById(id);

        if (integration.isEmpty()) {

            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Integration not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Integration retrieved successfully",
                        integration.get(),
                        null
                )
        );
    }

    // =========================================================
    // UPDATE
    // =========================================================

    @PutMapping("/{id}")
    public ResponseEntity<?> updateIntegration(
            @PathVariable Long id,
            @RequestBody IntegrationRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        Optional<IntegrationResponse> updated =
                integrationService.updateIntegration(
                        id,
                        request
                );

        if (updated.isEmpty()) {

            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Integration not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Integration updated successfully",
                        updated.get(),
                        null
                )
        );
    }

    // =========================================================
    // UPDATE STATUS
    // =========================================================

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateIntegrationStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> requestBody,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        String status =
                requestBody.get("status");

        if (status == null ||
                status.isBlank()) {

            return ResponseEntity.badRequest()
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Status value is required",
                                    null,
                                    "BAD_REQUEST"
                            )
                    );
        }

        Optional<IntegrationResponse> updated =
                integrationService.updateIntegrationStatus(
                        id,
                        status
                );

        if (updated.isEmpty()) {

            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Integration not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Integration status updated successfully",
                        updated.get(),
                        null
                )
        );
    }

    // =========================================================
    // DELETE
    // =========================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteIntegration(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        boolean deleted =
                integrationService.deleteIntegration(id);

        if (!deleted) {

            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Integration not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Integration deleted successfully",
                        null,
                        null
                )
        );
    }
}