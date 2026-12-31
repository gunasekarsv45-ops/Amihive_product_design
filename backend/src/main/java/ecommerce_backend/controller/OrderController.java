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

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.OrderRequest;
import ecommerce_backend.dto.OrderResponse;
import ecommerce_backend.dto.ReturnRequest;
import ecommerce_backend.dto.ReturnResponse;
import ecommerce_backend.dto.TrackingResponse;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.UserRepository;
import ecommerce_backend.service.OrderService;
import ecommerce_backend.service.ReturnService;
import ecommerce_backend.service.TrackingService;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;
    private final ReturnService returnService;
    private final TrackingService trackingService;
    private final UserRepository userRepository;

    public OrderController(
            OrderService orderService,
            ReturnService returnService,
            TrackingService trackingService,
            UserRepository userRepository) {

        this.orderService = orderService;
        this.returnService = returnService;
        this.trackingService = trackingService;
        this.userRepository = userRepository;
    }

    // =========================================================
    // 1. PLACE ORDER
    // =========================================================

    @PostMapping
    public ResponseEntity<?> placeOrder(
            @RequestBody OrderRequest request,
            Authentication authentication) {

        User user =
                getAuthenticatedUser(authentication);

        if (user == null) {
            return unauthorizedResponse();
        }

        OrderResponse order =
                orderService.placeOrder(
                        user.getId(),
                        request
                );

        hideInternalNote(order);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Order placed successfully",
                        order,
                        null
                )
        );
    }

    // =========================================================
    // 2. GET LOGGED-IN USER'S ORDERS (newest first)
    // =========================================================

    @GetMapping
    public ResponseEntity<?> getOrders(
            Authentication authentication) {

        User user =
                getAuthenticatedUser(authentication);

        if (user == null) {
            return unauthorizedResponse();
        }

        List<OrderResponse> orders =
                orderService.getOrdersByUser(
                        user.getId()
                );

        orders.forEach(OrderController::hideInternalNote);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Orders fetched successfully",
                        orders,
                        null
                )
        );
    }

    // =========================================================
    // 3. GET ONE ORDER
    // =========================================================

    @GetMapping("/{orderId}")
    public ResponseEntity<?> getOrder(
            @PathVariable Long orderId,
            Authentication authentication) {

        User user =
                getAuthenticatedUser(authentication);

        if (user == null) {
            return unauthorizedResponse();
        }

        OrderResponse order =
                orderService.getOrderById(
                        orderId,
                        user.getId()
                );

        hideInternalNote(order);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Order fetched successfully",
                        order,
                        null
                )
        );
    }

    // =========================================================
    // 4. GET ORDER TRACKING
    // =========================================================

    @GetMapping("/{orderId}/tracking")
    public ResponseEntity<?> getOrderTracking(
            @PathVariable Long orderId,
            Authentication authentication) {

        User user =
                getAuthenticatedUser(authentication);

        if (user == null) {
            return unauthorizedResponse();
        }

        TrackingResponse tracking =
                trackingService.getOrderTracking(
                        orderId,
                        user.getId()
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Order tracking fetched successfully",
                        tracking,
                        null
                )
        );
    }

    // =========================================================
    // 5. CANCEL ORDER
    // =========================================================

    @PutMapping("/{orderId}/cancel")
    public ResponseEntity<?> cancelOrder(
            @PathVariable Long orderId,
            Authentication authentication) {

        User user =
                getAuthenticatedUser(authentication);

        if (user == null) {
            return unauthorizedResponse();
        }

        OrderResponse order =
                orderService.cancelOrder(
                        orderId,
                        user.getId()
                );

        hideInternalNote(order);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Order cancelled successfully",
                        order,
                        null
                )
        );
    }

    // =========================================================
    // 6. REQUEST A RETURN
    //
    // Goes through the same workflow as POST /api/returns
    // (DELIVERED orders only, one request per order, admin
    // approval). Body is optional: { "reason": "..." }
    // =========================================================

    @PutMapping("/{orderId}/return")
    public ResponseEntity<?> returnOrder(
            @PathVariable Long orderId,
            @RequestBody(required = false) ReturnRequest body,
            Authentication authentication) {

        User user =
                getAuthenticatedUser(authentication);

        if (user == null) {
            return unauthorizedResponse();
        }

        ReturnRequest request = new ReturnRequest();

        request.setOrderId(orderId);

        String reason =
                body != null
                        && body.getReason() != null
                        && !body.getReason().isBlank()
                        ? body.getReason().trim()
                        : "Return requested by customer";

        request.setReason(reason);

        ReturnResponse response =
                returnService.createReturn(
                        request,
                        user
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Return request submitted successfully",
                        response,
                        null
                )
        );
    }

    // =========================================================
    // HELPERS
    // =========================================================

    // internalNote is an admin-only field; customers must never see it
    private static void hideInternalNote(OrderResponse order) {

        if (order != null) {
            order.setInternalNote(null);
        }
    }

    private User getAuthenticatedUser(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            return null;
        }

        String email =
                authentication.getName();

        return userRepository
                .findByEmail(email)
                .orElse(null);
    }

    // =========================================================
    // UNAUTHORIZED
    // =========================================================

    private ResponseEntity<ApiResponse<Void>>
            unauthorizedResponse() {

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
}