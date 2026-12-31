package ecommerce_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.CheckoutRequest;
import ecommerce_backend.dto.CheckoutResponse;
import ecommerce_backend.service.CheckoutService;

@RestController
@RequestMapping("/api/checkout")
public class CheckoutController {

    private final CheckoutService checkoutService;

    public CheckoutController(
            CheckoutService checkoutService) {

        this.checkoutService = checkoutService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CheckoutResponse>> checkout(
            @AuthenticationPrincipal String email,
            @RequestBody CheckoutRequest request) {

        CheckoutResponse response =
                checkoutService.checkout(
                        email,
                        request);

        ApiResponse<CheckoutResponse> apiResponse =
                new ApiResponse<>(
                        true,
                        "Checkout completed successfully",
                        response,
                        null
                );

        return ResponseEntity.ok(apiResponse);
    }
}