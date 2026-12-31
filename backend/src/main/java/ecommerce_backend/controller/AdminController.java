package ecommerce_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.AdminService;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;
    private final AdminAuthorizationService adminAuthorizationService;

    public AdminController(
            AdminService adminService,
            AdminAuthorizationService adminAuthorizationService) {

        this.adminService = adminService;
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

            return ResponseEntity
                    .status(401)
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

            return ResponseEntity
                    .status(403)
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
    // DASHBOARD
    // =========================================================

    /*
     * GET /api/admin/dashboard
     *
     * Retrieves admin dashboard statistics.
     */
    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboard(
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        ApiResponse<?> response =
                new ApiResponse<>(
                        true,
                        "Dashboard statistics retrieved successfully",
                        adminService.getDashboardStatistics(),
                        null
                );

        return ResponseEntity.ok(response);
    }

    // =========================================================
    // ORDERS - GET TOTAL COUNT
    // =========================================================

    /*
     * GET /api/admin/orders/count
     *
     * Retrieves total order count.
     */
    @GetMapping("/orders/count")
    public ResponseEntity<?> getOrderCount(
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        long count =
                adminService.getOrderCount();

        ApiResponse<Long> response =
                new ApiResponse<>(
                        true,
                        "Total order count retrieved successfully",
                        count,
                        null
                );

        return ResponseEntity.ok(response);
    }
}