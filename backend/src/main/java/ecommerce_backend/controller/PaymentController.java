package ecommerce_backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.PaymentRequest;
import ecommerce_backend.dto.PaymentResponse;
import ecommerce_backend.dto.PaymentStatusRequest;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.PaymentService;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;
    private final AdminAuthorizationService adminAuthorizationService;

    public PaymentController(
            PaymentService paymentService,
            AdminAuthorizationService adminAuthorizationService) {

        this.paymentService = paymentService;
        this.adminAuthorizationService = adminAuthorizationService;
    }

    // =========================================================
    // CREATE PAYMENT
    // =========================================================

    @PostMapping
    public ResponseEntity<ApiResponse<PaymentResponse>> createPayment(
            @AuthenticationPrincipal String email,
            @RequestBody PaymentRequest request) {

        try {

            PaymentResponse response =
                    paymentService.createPayment(email, request);

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Payment initiated successfully",
                            response,
                            null
                    )
            );

        } catch (RuntimeException e) {

            return error(e.getMessage());
        }
    }

    // =========================================================
    // GET CUSTOMER PAYMENT
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PaymentResponse>> getPayment(
            @AuthenticationPrincipal String email,
            @PathVariable Long id) {

        try {

            PaymentResponse response =
                    paymentService.getPayment(id, email);

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Payment retrieved successfully",
                            response,
                            null
                    )
            );

        } catch (RuntimeException e) {

            return error(e.getMessage());
        }
    }

    // =========================================================
    // CONFIRM PAYMENT (ADMIN ONLY)
    // Customers must never set their own payment status.
    // =========================================================

    @PostMapping("/{id}/confirm")
    public ResponseEntity<ApiResponse<PaymentResponse>> confirmPayment(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody PaymentStatusRequest request) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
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

            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Admin access required",
                                    null,
                                    "FORBIDDEN"
                            )
                    );
        }

        try {

            PaymentResponse response =
                    paymentService.updatePaymentStatus(
                            id,
                            request
                    );

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Payment status updated successfully",
                            response,
                            null
                    )
            );

        } catch (RuntimeException e) {

            return error(e.getMessage());
        }
    }

    // =========================================================
    // ERROR
    // =========================================================

    private ResponseEntity<ApiResponse<PaymentResponse>> error(
            String message) {

        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(
                        new ApiResponse<>(
                                false,
                                message,
                                null,
                                "PAYMENT_ERROR"
                        )
                );
    }
}