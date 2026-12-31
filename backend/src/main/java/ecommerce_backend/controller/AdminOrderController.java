package ecommerce_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.AdminOrderRequest;
import ecommerce_backend.dto.AdminOrderStatusRequest;
import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.OrderResponse;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.OrderService;

@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

    private final OrderService orderService;

    private final AdminAuthorizationService
            adminAuthorizationService;

    public AdminOrderController(
            OrderService orderService,
            AdminAuthorizationService adminAuthorizationService) {

        this.orderService = orderService;
        this.adminAuthorizationService =
                adminAuthorizationService;
    }

    // =========================================================
    // ADMIN AUTHORIZATION
    // =========================================================

    private ResponseEntity<ApiResponse<Void>> checkAdmin(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            return ResponseEntity.status(401)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "User not authenticated",
                                    null,
                                    "UNAUTHORIZED"
                            )
                    );
        }

        if (!adminAuthorizationService
                .isAdmin(authentication)) {

            return ResponseEntity.status(403)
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
    // GET ALL ORDERS
    // =========================================================

    @GetMapping
    public ResponseEntity<?> getAllOrders(
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        List<OrderResponse> orders =
                orderService.getAllOrders();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Orders retrieved successfully",
                        orders,
                        null
                )
        );
    }

    // =========================================================
    // GET ONE ORDER
    // =========================================================

    @GetMapping("/{orderId}")
    public ResponseEntity<?> getOrderById(
            @PathVariable Long orderId,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        OrderResponse order =
                orderService.getOrderByIdForAdmin(
                        orderId
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Order retrieved successfully",
                        order,
                        null
                )
        );
    }

    // =========================================================
    // CREATE ORDER FROM ADMIN
    // =========================================================

    @PostMapping
    public ResponseEntity<?> createOrder(
            @RequestBody AdminOrderRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        OrderResponse order =
                orderService.createAdminOrder(
                        request
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Order created successfully",
                        order,
                        null
                )
        );
    }

    // =========================================================
    // UPDATE ORDER STATUS
    // =========================================================

    @PutMapping("/{orderId}/status")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestBody AdminOrderStatusRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        OrderResponse updatedOrder =
                orderService.updateOrderStatusForAdmin(
                        orderId,
                        request
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Order status updated successfully",
                        updatedOrder,
                        null
                )
        );
    }
}