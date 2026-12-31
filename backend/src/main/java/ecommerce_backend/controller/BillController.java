package ecommerce_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.BillDtos.PaymentStatusRequest;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.BillService;

@RestController
@RequestMapping("/api/admin/bills")
public class BillController {

    private final BillService billService;
    private final AdminAuthorizationService adminAuthorizationService;

    public BillController(
            BillService billService,
            AdminAuthorizationService adminAuthorizationService) {

        this.billService = billService;
        this.adminAuthorizationService = adminAuthorizationService;
    }

    private ResponseEntity<ApiResponse<Void>> checkAdmin(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            return ResponseEntity.status(401)
                    .body(new ApiResponse<>(false, "User not authenticated", null, "UNAUTHORIZED"));
        }

        if (!adminAuthorizationService.isAdmin(authentication)) {

            return ResponseEntity.status(403)
                    .body(new ApiResponse<>(false, "Admin access required", null, "FORBIDDEN"));
        }

        return null;
    }

    // GET /api/admin/bills?vendorId=&purchaseOrderId=&paymentStatus=
    @GetMapping
    public ResponseEntity<?> list(
            @RequestParam(required = false) Long vendorId,
            @RequestParam(required = false) Long purchaseOrderId,
            @RequestParam(required = false) String paymentStatus,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return ResponseEntity.ok(new ApiResponse<>(true, "Bills retrieved successfully",
                billService.list(vendorId, purchaseOrderId, paymentStatus), null));
    }

    // GET /api/admin/bills/{id}
    @GetMapping("/{id}")
    public ResponseEntity<?> get(@PathVariable Long id, Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return ResponseEntity.ok(new ApiResponse<>(true, "Bill retrieved successfully",
                billService.get(id), null));
    }

    // PATCH /api/admin/bills/{id}/payment-status
    @PatchMapping("/{id}/payment-status")
    public ResponseEntity<?> updatePaymentStatus(
            @PathVariable Long id,
            @RequestBody PaymentStatusRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return ResponseEntity.ok(new ApiResponse<>(true, "Bill payment status updated",
                billService.updatePaymentStatus(id, request), null));
    }

    // POST /api/admin/bills/{id}/send-mail
    @PostMapping("/{id}/send-mail")
    public ResponseEntity<?> sendMail(@PathVariable Long id, Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return ResponseEntity.ok(new ApiResponse<>(true, "Bill mailed to vendor",
                billService.sendMail(id), null));
    }
}