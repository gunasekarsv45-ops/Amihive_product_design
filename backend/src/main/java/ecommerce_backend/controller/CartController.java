package ecommerce_backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.CartDtos.AddToCartRequest;
import ecommerce_backend.dto.CartDtos.CartResponse;
import ecommerce_backend.dto.CartDtos.CouponRequest;
import ecommerce_backend.dto.CartDtos.UpdateQuantityRequest;
import ecommerce_backend.dto.SearchDtos.ProductSummary;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.UserRepository;
import ecommerce_backend.service.CartService;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;
    private final UserRepository userRepository;

    public CartController(
            CartService cartService,
            UserRepository userRepository) {

        this.cartService = cartService;
        this.userRepository = userRepository;
    }

    // GET /api/cart?coupon=CODE   -> full cart with totals
    @GetMapping
    public ResponseEntity<ApiResponse<CartResponse>> getCart(
            @AuthenticationPrincipal String email,
            @RequestParam(required = false) String coupon) {

        User user = getAuthenticatedUser(email);

        return ok("Cart fetched successfully",
                cartService.getCart(user.getId(), coupon));
    }

    // GET /api/cart/count   -> header badge
    @GetMapping("/count")
    public ResponseEntity<ApiResponse<Map<String, Integer>>> getCount(
            @AuthenticationPrincipal String email) {

        User user = getAuthenticatedUser(email);

        return ok("Cart count fetched",
                Map.of("count", cartService.getItemCount(user.getId())));
    }

    // GET /api/cart/recommendations?limit=6   -> accessories rail
    @GetMapping("/recommendations")
    public ResponseEntity<ApiResponse<List<ProductSummary>>> recommendations(
            @AuthenticationPrincipal String email,
            @RequestParam(required = false) Integer limit) {

        User user = getAuthenticatedUser(email);

        return ok("Recommendations fetched",
                cartService.recommendations(user.getId(), limit));
    }

    // POST /api/cart/add   { "productId": 1, "quantity": 1 }
    @PostMapping("/add")
    public ResponseEntity<ApiResponse<CartResponse>> addToCart(
            @RequestBody AddToCartRequest body,
            @AuthenticationPrincipal String email,
            @RequestParam(required = false) String coupon) {

        User user = getAuthenticatedUser(email);

        if (body == null || body.productId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "productId is required");
        }

        cartService.addToCart(user.getId(), body.productId(), body.quantity());

        return ok("Product added to cart",
                cartService.getCart(user.getId(), coupon));
    }

    // PUT /api/cart/{cartItemId}   { "quantity": 3 }   (0 removes the item)
    @PutMapping("/{cartItemId}")
    public ResponseEntity<ApiResponse<CartResponse>> updateQuantity(
            @PathVariable Long cartItemId,
            @RequestBody UpdateQuantityRequest body,
            @AuthenticationPrincipal String email,
            @RequestParam(required = false) String coupon) {

        User user = getAuthenticatedUser(email);

        if (body == null || body.quantity() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "quantity is required");
        }

        cartService.updateQuantity(cartItemId, user.getId(), body.quantity());

        return ok("Cart updated successfully",
                cartService.getCart(user.getId(), coupon));
    }

    // DELETE /api/cart/clear
    @DeleteMapping("/clear")
    public ResponseEntity<ApiResponse<CartResponse>> clearCart(
            @AuthenticationPrincipal String email) {

        User user = getAuthenticatedUser(email);

        cartService.clearCart(user.getId());

        return ok("Cart cleared successfully",
                cartService.getCart(user.getId(), null));
    }

    // DELETE /api/cart/{cartItemId}
    @DeleteMapping("/{cartItemId}")
    public ResponseEntity<ApiResponse<CartResponse>> removeFromCart(
            @PathVariable Long cartItemId,
            @AuthenticationPrincipal String email,
            @RequestParam(required = false) String coupon) {

        User user = getAuthenticatedUser(email);

        cartService.removeFromCart(cartItemId, user.getId());

        return ok("Item removed successfully",
                cartService.getCart(user.getId(), coupon));
    }

    // POST /api/cart/coupon/apply   { "code": "WELCOME10" }
    @PostMapping("/coupon/apply")
    public ResponseEntity<?> applyCoupon(
            @RequestBody CouponRequest body,
            @AuthenticationPrincipal String email) {

        User user = getAuthenticatedUser(email);

        if (body == null || body.code() == null || body.code().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Coupon code is required");
        }

        CartResponse cart = cartService.getCart(user.getId(), body.code());

        if (!cart.couponApplied()) {
            return ResponseEntity.badRequest().body(
                    new ApiResponse<>(false, cart.couponMessage(), null, "INVALID_COUPON"));
        }

        return ok(cart.couponMessage(), cart);
    }

    private <T> ResponseEntity<ApiResponse<T>> ok(String message, T data) {
        return ResponseEntity.ok(new ApiResponse<>(true, message, data, null));
    }

    private User getAuthenticatedUser(String email) {

        if (email == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "User not found"));
    }
}