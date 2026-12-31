package ecommerce_backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.BundleDtos.AddLinkRequest;
import ecommerce_backend.dto.BundleDtos.AdminBundleView;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.BundleService;

/**
 * Admin side of Frequently Bought Together.
 * /api/admin/** already requires ADMIN or STAFF in SecurityConfig;
 * the access check below follows the same pattern as ReviewController.
 */
@RestController
@RequestMapping("/api/admin/bundles")
public class AdminBundleController {

    private final BundleService bundleService;
    private final AdminAuthorizationService adminAuthorizationService;

    public AdminBundleController(
            BundleService bundleService,
            AdminAuthorizationService adminAuthorizationService) {

        this.bundleService = bundleService;
        this.adminAuthorizationService = adminAuthorizationService;
    }

    // GET /api/admin/bundles/products/{productId}
    @GetMapping("/products/{productId}")
    public ResponseEntity<ApiResponse<AdminBundleView>> view(
            @PathVariable Long productId,
            Authentication authentication) {

        requireAdmin(authentication);

        return ok(HttpStatus.OK, "Bundle items fetched successfully",
                bundleService.adminView(productId));
    }

    // POST /api/admin/bundles/products/{productId}   { "relatedProductId": 3 }
    @PostMapping("/products/{productId}")
    public ResponseEntity<ApiResponse<AdminBundleView>> add(
            @PathVariable Long productId,
            @RequestBody AddLinkRequest body,
            Authentication authentication) {

        requireAdmin(authentication);

        return ok(HttpStatus.CREATED, "Product added to the bundle",
                bundleService.adminAdd(productId,
                        body == null ? null : body.relatedProductId()));
    }

    // DELETE /api/admin/bundles/products/{productId}/{relatedProductId}
    @DeleteMapping("/products/{productId}/{relatedProductId}")
    public ResponseEntity<ApiResponse<AdminBundleView>> remove(
            @PathVariable Long productId,
            @PathVariable Long relatedProductId,
            Authentication authentication) {

        requireAdmin(authentication);

        return ok(HttpStatus.OK, "Product removed from the bundle",
                bundleService.adminRemove(productId, relatedProductId));
    }

    private void requireAdmin(Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()
                || !adminAuthorizationService.isAdmin(authentication)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Admin access required");
        }
    }

    private <T> ResponseEntity<ApiResponse<T>> ok(HttpStatus status, String message, T data) {
        return ResponseEntity.status(status).body(new ApiResponse<>(true, message, data, null));
    }
}