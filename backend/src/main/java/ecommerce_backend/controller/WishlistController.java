package ecommerce_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.CartDtos.CartResponse;
import ecommerce_backend.dto.WishlistItemResponse;
import ecommerce_backend.entity.User;
import ecommerce_backend.entity.Wishlist;
import ecommerce_backend.repository.UserRepository;
import ecommerce_backend.service.WishlistService;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;
    private final UserRepository userRepository;

    public WishlistController(
            WishlistService wishlistService,
            UserRepository userRepository) {

        this.wishlistService = wishlistService;
        this.userRepository = userRepository;
    }

    // GET /api/wishlist  -> wishlist page items (newest first)
    @GetMapping
    public ResponseEntity<ApiResponse<List<WishlistItemResponse>>> getWishlist(
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        if (user == null) {
            return unauthorized();
        }

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Wishlist fetched successfully",
                wishlistService.getWishlistItems(user.getId()),
                null
        ));
    }

    // GET /api/wishlist/ids  -> product ids only (heart state)
    @GetMapping("/ids")
    public ResponseEntity<ApiResponse<List<Long>>> getWishlistIds(
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        if (user == null) {
            return unauthorized();
        }

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Wishlist ids fetched successfully",
                wishlistService.getWishlistProductIds(user.getId()),
                null
        ));
    }

    // GET /api/wishlist/count  -> header badge
    @GetMapping("/count")
    public ResponseEntity<ApiResponse<Long>> getWishlistCount(
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        if (user == null) {
            return unauthorized();
        }

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Wishlist count fetched successfully",
                wishlistService.getWishlistCount(user.getId()),
                null
        ));
    }

    // POST /api/wishlist/{productId}  -> idempotent add
    @PostMapping("/{productId}")
    public ResponseEntity<ApiResponse<WishlistItemResponse>> addToWishlist(
            @PathVariable Long productId,
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        if (user == null) {
            return unauthorized();
        }

        Wishlist wishlist =
                wishlistService.addToWishlist(user.getId(), productId);

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Product added to wishlist",
                wishlistService.toItem(wishlist),
                null
        ));
    }

    // POST /api/wishlist/{productId}/move-to-cart  -> atomic move, returns full cart
    @PostMapping("/{productId}/move-to-cart")
    public ResponseEntity<ApiResponse<CartResponse>> moveToCart(
            @PathVariable Long productId,
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        if (user == null) {
            return unauthorized();
        }

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Product moved to cart",
                wishlistService.moveToCart(user.getId(), productId),
                null
        ));
    }

    // DELETE /api/wishlist/{productId}  -> idempotent remove
    @DeleteMapping("/{productId}")
    public ResponseEntity<ApiResponse<Object>> removeFromWishlist(
            @PathVariable Long productId,
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        if (user == null) {
            return unauthorized();
        }

        wishlistService.removeFromWishlist(user.getId(), productId);

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Product removed from wishlist",
                null,
                null
        ));
    }

    // DELETE /api/wishlist  -> clear everything
    @DeleteMapping
    public ResponseEntity<ApiResponse<Object>> clearWishlist(
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);

        if (user == null) {
            return unauthorized();
        }

        wishlistService.clearWishlist(user.getId());

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Wishlist cleared",
                null,
                null
        ));
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private User getAuthenticatedUser(Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()) {
            return null;
        }

        return userRepository.findByEmail(authentication.getName())
                .orElse(null);
    }

    private <T> ResponseEntity<ApiResponse<T>> unauthorized() {

        return ResponseEntity.status(401).body(new ApiResponse<>(
                false,
                "User not authenticated",
                null,
                "UNAUTHORIZED"
        ));
    }
}