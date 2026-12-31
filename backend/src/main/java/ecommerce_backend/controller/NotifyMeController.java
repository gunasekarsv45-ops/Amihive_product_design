package ecommerce_backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.NotifyMeDtos.MyAlert;
import ecommerce_backend.dto.NotifyMeDtos.NotifyStatus;
import ecommerce_backend.dto.NotifyMeDtos.SubscribeResult;
import ecommerce_backend.service.StockNotificationService;

/**
 * Customer side of Notify Me (Back in Stock). Login required.
 * Kept under /api/notify-me because non-GET calls under /api/products/**
 * are admin only in SecurityConfig.
 */
@RestController
@RequestMapping("/api/notify-me")
public class NotifyMeController {

    private final StockNotificationService service;

    public NotifyMeController(StockNotificationService service) {
        this.service = service;
    }

    // POST /api/notify-me/products/{productId}
    @PostMapping("/products/{productId}")
    public ResponseEntity<ApiResponse<NotifyStatus>> subscribe(
            @PathVariable Long productId,
            @AuthenticationPrincipal String email) {

        SubscribeResult result = service.subscribe(email, productId);

        if (result.created()) {
            return ResponseEntity.status(HttpStatus.CREATED).body(new ApiResponse<>(
                    true,
                    "We will notify you when this product is back in stock.",
                    result.status(),
                    null));
        }

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "You are already on the list for this product.",
                result.status(),
                null));
    }

    // DELETE /api/notify-me/products/{productId}
    @DeleteMapping("/products/{productId}")
    public ResponseEntity<ApiResponse<NotifyStatus>> unsubscribe(
            @PathVariable Long productId,
            @AuthenticationPrincipal String email) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Notify Me turned off for this product.",
                service.unsubscribe(email, productId),
                null));
    }

    // GET /api/notify-me/products/{productId}/status
    @GetMapping("/products/{productId}/status")
    public ResponseEntity<ApiResponse<NotifyStatus>> status(
            @PathVariable Long productId,
            @AuthenticationPrincipal String email) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Notify Me status fetched successfully",
                service.status(email, productId),
                null));
    }

    // GET /api/notify-me/my
    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<MyAlert>>> myAlerts(
            @AuthenticationPrincipal String email) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Your alerts fetched successfully",
                service.myAlerts(email),
                null));
    }
}