package ecommerce_backend.controller;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.PaymentRefundRequest;
import ecommerce_backend.dto.PaymentResponse;
import ecommerce_backend.dto.PaymentStatusRequest;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.PaymentService;

@RestController
@RequestMapping("/api/admin/payments")
public class AdminPaymentController {

    private final PaymentService paymentService;
    private final AdminAuthorizationService adminAuthorizationService;

    public AdminPaymentController(
            PaymentService paymentService,
            AdminAuthorizationService adminAuthorizationService) {

        this.paymentService = paymentService;
        this.adminAuthorizationService =
                adminAuthorizationService;
    }

    // =========================================================
    // GET ALL PAYMENTS
    // =========================================================

    @GetMapping
    public ResponseEntity<?> getPayments(
            Authentication authentication,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String method,
            @RequestParam(required = false) String gateway,
            @RequestParam(required = false) String fromDate,
            @RequestParam(required = false) String toDate) {

        ResponseEntity<?> authError =
                checkAdmin(authentication);

        if (authError != null) {
            return authError;
        }

        try {

            LocalDateTime fromDateTime = null;
            LocalDateTime toDateTime = null;

            if (fromDate != null &&
                    !fromDate.trim().isEmpty()) {

                fromDateTime =
                        LocalDate.parse(fromDate)
                                .atStartOfDay();
            }

            if (toDate != null &&
                    !toDate.trim().isEmpty()) {

                toDateTime =
                        LocalDate.parse(toDate)
                                .atTime(LocalTime.MAX);
            }

            List<PaymentResponse> payments =
                    paymentService.getAllPayments(
                            status,
                            method,
                            gateway,
                            fromDateTime,
                            toDateTime
                    );

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Payments retrieved successfully",
                            payments,
                            null
                    )
            );

        } catch (RuntimeException e) {

            return errorResponse(e.getMessage());
        }
    }

    // =========================================================
    // GET PAYMENT BY ID
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> getPayment(
            Authentication authentication,
            @PathVariable Long id) {

        ResponseEntity<?> authError =
                checkAdmin(authentication);

        if (authError != null) {
            return authError;
        }

        try {

            PaymentResponse response =
                    paymentService.getPaymentById(id);

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Payment retrieved successfully",
                            response,
                            null
                    )
            );

        } catch (RuntimeException e) {

            return errorResponse(e.getMessage());
        }
    }

    // =========================================================
    // KPIs
    // =========================================================

    @GetMapping("/kpis")
    public ResponseEntity<?> getKpis(
            Authentication authentication) {

        ResponseEntity<?> authError =
                checkAdmin(authentication);

        if (authError != null) {
            return authError;
        }

        try {

            PaymentService.PaymentKpiData data =
                    paymentService.getKpiData();

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Payment KPIs retrieved successfully",
                            data,
                            null
                    )
            );

        } catch (RuntimeException e) {

            return errorResponse(e.getMessage());
        }
    }

    // =========================================================
    // UPDATE STATUS
    // =========================================================

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody PaymentStatusRequest request) {

        ResponseEntity<?> authError =
                checkAdmin(authentication);

        if (authError != null) {
            return authError;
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

            return errorResponse(e.getMessage());
        }
    }

    // =========================================================
    // REFUND
    // =========================================================

    @PostMapping("/{id}/refund")
    public ResponseEntity<?> refund(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody PaymentRefundRequest request) {

        ResponseEntity<?> authError =
                checkAdmin(authentication);

        if (authError != null) {
            return authError;
        }

        try {

            PaymentResponse response =
                    paymentService.refundPayment(
                            id,
                            request
                    );

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Payment refunded successfully",
                            response,
                            null
                    )
            );

        } catch (RuntimeException e) {

            return errorResponse(e.getMessage());
        }
    }

    // =========================================================
    // ADMIN AUTH
    // =========================================================

    private ResponseEntity<?> checkAdmin(
            Authentication authentication) {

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

        return null;
    }

    // =========================================================
    // ERROR
    // =========================================================

    private ResponseEntity<?> errorResponse(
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