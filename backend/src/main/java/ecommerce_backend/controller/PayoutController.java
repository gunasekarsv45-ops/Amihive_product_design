package ecommerce_backend.controller;

import java.util.List;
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
import ecommerce_backend.dto.PayoutCreateRequest;
import ecommerce_backend.dto.PayoutRequest;
import ecommerce_backend.dto.PayoutResponse;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.PayoutService;

@RestController
@RequestMapping("/api/admin/payouts")
public class PayoutController {

    private final PayoutService payoutService;
    private final AdminAuthorizationService adminAuthorizationService;

    public PayoutController(
            PayoutService payoutService,
            AdminAuthorizationService adminAuthorizationService) {

        this.payoutService = payoutService;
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
    // CREATE PAYOUT (status is always PENDING at creation)
    // =========================================================

    @PostMapping
    public ResponseEntity<?> createPayout(
            @RequestBody PayoutCreateRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        PayoutResponse created =
                payoutService.createPayout(request.toRequest());

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Payout created successfully",
                        created,
                        null
                )
        );
    }

    // =========================================================
    // GET ALL PAYOUTS (optionally filter by ?status= or ?orderId=)
    // =========================================================

    @GetMapping
    public ResponseEntity<?> getAllPayouts(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long orderId,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        List<PayoutResponse> payouts;

        if (status != null && !status.isBlank()) {
            payouts = payoutService.getPayoutsByStatus(status.trim());
        } else if (orderId != null) {
            payouts = payoutService.getPayoutsByOrderId(orderId);
        } else {
            payouts = payoutService.getAllPayouts();
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Payouts retrieved successfully",
                        payouts,
                        null
                )
        );
    }

    // =========================================================
    // GET SINGLE PAYOUT BY ID
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> getPayoutById(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        Optional<PayoutResponse> payout = payoutService.getPayoutById(id);

        if (payout.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Payout not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Payout retrieved successfully",
                        payout.get(),
                        null
                )
        );
    }

    // =========================================================
    // UPDATE PAYOUT STATUS ONLY
    // =========================================================

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updatePayoutStatus(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, String> requestBody,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        String status = requestBody.get("status");

        if (status == null || status.isBlank()) {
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

        Optional<PayoutResponse> updated = payoutService.updatePayoutStatus(id, status);

        if (updated.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Payout not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Payout status updated successfully",
                        updated.get(),
                        null
                )
        );
    }

    // =========================================================
    // UPDATE FULL PAYOUT DETAILS
    // =========================================================

    @PutMapping("/{id}")
    public ResponseEntity<?> updatePayout(
            @PathVariable Long id,
            @RequestBody PayoutRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        Optional<PayoutResponse> updated = payoutService.updatePayout(id, request);

        if (updated.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Payout not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Payout updated successfully",
                        updated.get(),
                        null
                )
        );
    }

    // =========================================================
    // DELETE PAYOUT
    // =========================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePayout(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        boolean deleted = payoutService.deletePayout(id);

        if (!deleted) {
            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Payout not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Payout deleted successfully",
                        null,
                        null
                )
        );
    }
}