package ecommerce_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.BundleDtos.BundleAddRequest;
import ecommerce_backend.dto.BundleDtos.BundleAddResponse;
import ecommerce_backend.dto.BundleDtos.BundleResponse;
import ecommerce_backend.service.BundleService;

/**
 * Customer side of Frequently Bought Together.
 * GET bundle is public. Add to cart needs a login.
 * Kept under /api/bundles because non-GET calls under /api/products/**
 * are admin only in SecurityConfig.
 */
@RestController
@RequestMapping("/api/bundles")
public class BundleController {

    private final BundleService bundleService;

    public BundleController(BundleService bundleService) {
        this.bundleService = bundleService;
    }

    // GET /api/bundles/products/{productId}   (public)
    @GetMapping("/products/{productId}")
    public ResponseEntity<ApiResponse<BundleResponse>> getBundle(
            @PathVariable Long productId) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Bundle fetched successfully",
                bundleService.getBundle(productId),
                null));
    }

    // POST /api/bundles/add-to-cart   { "productIds": [1, 3, 8] }
    @PostMapping("/add-to-cart")
    public ResponseEntity<ApiResponse<BundleAddResponse>> addToCart(
            @RequestBody BundleAddRequest body,
            @AuthenticationPrincipal String email) {

        BundleAddResponse result = bundleService.addToCart(email, body);

        StringBuilder msg = new StringBuilder();

        if (!result.added().isEmpty()) {
            msg.append(result.added().size()).append(" item(s) added to cart");
        } else {
            msg.append("Items are already in your cart");
        }

        if (!result.added().isEmpty() && !result.alreadyInCart().isEmpty()) {
            msg.append(", ").append(result.alreadyInCart().size())
               .append(" already in cart");
        }

        if (!result.unavailable().isEmpty()) {
            msg.append(", ").append(result.unavailable().size())
               .append(" unavailable");
        }

        return ResponseEntity.ok(new ApiResponse<>(
                true, msg.toString(), result, null));
    }
}