package ecommerce_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.VendorDtos.StatusRequest;
import ecommerce_backend.dto.VendorDtos.VendorRequest;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.VendorService;

@RestController
@RequestMapping("/api/admin/vendors")
public class VendorController {

    private final VendorService vendorService;
    private final AdminAuthorizationService adminAuthorizationService;

    public VendorController(
            VendorService vendorService,
            AdminAuthorizationService adminAuthorizationService) {

        this.vendorService = vendorService;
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

    // GET /api/admin/vendors?search=&status=&page=0&size=10
    @GetMapping
    public ResponseEntity<?> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return ResponseEntity.ok(new ApiResponse<>(true, "Vendors retrieved successfully",
                vendorService.list(search, status, page, size), null));
    }

    // GET /api/admin/vendors/{id}
    @GetMapping("/{id}")
    public ResponseEntity<?> get(@PathVariable Long id, Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return ResponseEntity.ok(new ApiResponse<>(true, "Vendor retrieved successfully",
                vendorService.get(id), null));
    }

    // POST /api/admin/vendors
    @PostMapping
    public ResponseEntity<?> create(@RequestBody VendorRequest request, Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return ResponseEntity.status(201).body(new ApiResponse<>(true, "Vendor created successfully",
                vendorService.create(request), null));
    }

    // PUT /api/admin/vendors/{id}
    @PutMapping("/{id}")
    public ResponseEntity<?> update(
            @PathVariable Long id,
            @RequestBody VendorRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return ResponseEntity.ok(new ApiResponse<>(true, "Vendor updated successfully",
                vendorService.update(id, request), null));
    }

    // PATCH /api/admin/vendors/{id}/status
    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestBody StatusRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        return ResponseEntity.ok(new ApiResponse<>(true, "Vendor status updated",
                vendorService.updateStatus(id, request), null));
    }

    // DELETE /api/admin/vendors/{id}   (409 if the vendor has purchase orders)
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id, Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) return auth;

        vendorService.delete(id);

        return ResponseEntity.ok(new ApiResponse<>(true, "Vendor deleted successfully", null, null));
    }
}