package ecommerce_backend.controller;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.ReturnRequest;
import ecommerce_backend.dto.ReturnResponse;
import ecommerce_backend.entity.Order;
import ecommerce_backend.entity.Return;
import ecommerce_backend.repository.OrderRepository;
import ecommerce_backend.repository.ReturnRepository;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.ReturnService;

@RestController
@RequestMapping("/api/admin/returns")
public class AdminReturnController {

    private final ReturnService returnService;
    private final AdminAuthorizationService adminAuthorizationService;
    private final OrderRepository orderRepository;
    private final ReturnRepository returnRepository;

    public AdminReturnController(
            ReturnService returnService,
            AdminAuthorizationService adminAuthorizationService,
            OrderRepository orderRepository,
            ReturnRepository returnRepository) {

        this.returnService = returnService;
        this.adminAuthorizationService = adminAuthorizationService;
        this.orderRepository = orderRepository;
        this.returnRepository = returnRepository;
    }

    private ResponseEntity<ApiResponse<Void>> checkAdmin(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "User not authenticated",
                                    null,
                                    "UNAUTHORIZED"
                            )
                    );
        }

        if (!adminAuthorizationService.isAdmin(authentication)) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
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

    @GetMapping
    public ResponseEntity<?> getReturns(
            @RequestParam(required = false) String status,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        List<ReturnResponse> returns;

        if (status != null && !status.isBlank()) {
            returns =
                    returnService.getReturnsByStatus(status);
        } else {
            returns =
                    returnService.getAllReturns();
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Returns retrieved successfully",
                        returns,
                        null
                )
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getReturnById(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        ReturnResponse response =
                returnService.getReturnByIdForAdmin(id);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Return retrieved successfully",
                        response,
                        null
                )
        );
    }

    @PostMapping
    public ResponseEntity<?> createReturn(
            @RequestBody ReturnRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        // Validate request
        if (request == null ||
                request.getOrderId() == null) {

            return ResponseEntity.status(
                    HttpStatus.BAD_REQUEST
            ).body(
                    new ApiResponse<>(
                            false,
                            "Order ID is required",
                            null,
                            "BAD_REQUEST"
                    )
            );
        }

        if (request.getReason() == null ||
                request.getReason().trim().isEmpty()) {

            return ResponseEntity.status(
                    HttpStatus.BAD_REQUEST
            ).body(
                    new ApiResponse<>(
                            false,
                            "Return reason is required",
                            null,
                            "BAD_REQUEST"
                    )
            );
        }

        // Find order
        Order order =
                orderRepository.findById(
                        request.getOrderId()
                ).orElse(null);

        if (order == null) {

            return ResponseEntity.status(
                    HttpStatus.NOT_FOUND
            ).body(
                    new ApiResponse<>(
                            false,
                            "Order not found",
                            null,
                            "NOT_FOUND"
                    )
            );
        }

        /*
         * Only delivered orders can be returned.
         *
         * This keeps the admin return creation flow
         * consistent with the customer return flow.
         */
        if (!"DELIVERED".equalsIgnoreCase(order.getStatus())) {

            return ResponseEntity.status(
                    HttpStatus.BAD_REQUEST
            ).body(
                    new ApiResponse<>(
                            false,
                            "Only delivered orders can be returned",
                            null,
                            "BAD_REQUEST"
                    )
            );
        }

        // Prevent duplicate return for the same order
        if (returnRepository.existsByOrder(order)) {

            return ResponseEntity.status(
                    HttpStatus.CONFLICT
            ).body(
                    new ApiResponse<>(
                            false,
                            "Return request already exists for this order",
                            null,
                            "CONFLICT"
                    )
            );
        }

        // Create return
        Return returnRequest = new Return();

        returnRequest.setOrder(order);

        returnRequest.setReason(
                request.getReason().trim()
        );

        returnRequest.setStatus("PENDING");

        returnRequest.setRequestedDate(
                LocalDateTime.now()
        );

        Return savedReturn =
                returnRepository.save(returnRequest);

        ReturnResponse response =
                returnService.getReturnByIdForAdmin(
                        savedReturn.getId()
                );

        return ResponseEntity.status(
                HttpStatus.CREATED
        ).body(
                new ApiResponse<>(
                        true,
                        "Return created successfully",
                        response,
                        null
                )
        );
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateReturnStatus(
            @PathVariable Long id,
            @RequestBody ReturnStatusRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        if (request == null ||
                request.getStatus() == null ||
                request.getStatus().trim().isEmpty()) {

            return ResponseEntity.status(
                    HttpStatus.BAD_REQUEST
            ).body(
                    new ApiResponse<>(
                            false,
                            "Status is required",
                            null,
                            "BAD_REQUEST"
                    )
            );
        }

        ReturnResponse response =
                returnService.updateReturnStatus(
                        id,
                        request.getStatus(),
                        request.getAdminComment()
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Return status updated successfully",
                        response,
                        null
                )
        );
    }

    public static class ReturnStatusRequest {

        private String status;
        private String adminComment;

        public ReturnStatusRequest() {
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }

        public String getAdminComment() {
            return adminComment;
        }

        public void setAdminComment(String adminComment) {
            this.adminComment = adminComment;
        }
    }
}

