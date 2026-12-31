package ecommerce_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.VendorPoDtos.CreateRequest;
import ecommerce_backend.dto.VendorPoDtos.ReceiveRequest;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.VendorPurchaseOrderService;

@RestController
@RequestMapping("/api/admin/purchase-orders")
public class VendorPurchaseOrderController {

    private final VendorPurchaseOrderService poService;
    private final AdminAuthorizationService adminAuthorizationService;

    public VendorPurchaseOrderController(
            VendorPurchaseOrderService poService,
            AdminAuthorizationService adminAuthorizationService) {

        this.poService = poService;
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

    // POST /api/admin/purchase-orders
    @PostMapping
    public ResponseEntity<?> create(@RequestBody CreateRequest request, Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return ResponseEntity.status(201).body(new ApiResponse<>(true, "Purchase order created",
                poService.create(request), null));
    }

    // GET /api/admin/purchase-orders?vendorId=&status=
    @GetMapping
    public ResponseEntity<?> list(
            @RequestParam(required = false) Long vendorId,
            @RequestParam(required = false) String status,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return ResponseEntity.ok(new ApiResponse<>(true, "Purchase orders retrieved successfully",
                poService.list(vendorId, status), null));
    }

    // GET /api/admin/purchase-orders/{id}
    @GetMapping("/{id}")
    public ResponseEntity<?> get(@PathVariable Long id, Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return ResponseEntity.ok(new ApiResponse<>(true, "Purchase order retrieved successfully",
                poService.get(id), null));
    }

    // POST /api/admin/purchase-orders/{id}/send-mail
    @PostMapping("/{id}/send-mail")
    public ResponseEntity<?> sendMail(@PathVariable Long id, Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return ResponseEntity.ok(new ApiResponse<>(true, "Purchase order mailed to vendor",
                poService.sendMail(id), null));
    }

    // POST /api/admin/purchase-orders/{id}/receive
    @PostMapping("/{id}/receive")
    public ResponseEntity<?> receive(
            @PathVariable Long id,
            @RequestBody ReceiveRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return ResponseEntity.ok(new ApiResponse<>(true, "Stock received and bill generated",
                poService.receive(id, request), null));
    }

    // POST /api/admin/purchase-orders/{id}/cancel
    @PostMapping("/{id}/cancel")
    public ResponseEntity<?> cancel(@PathVariable Long id, Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return ResponseEntity.ok(new ApiResponse<>(true, "Purchase order cancelled",
                poService.cancel(id), null));
    }
}