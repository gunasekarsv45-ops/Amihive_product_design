package ecommerce_backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.NotifyMeDtos.DemandSummary;
import ecommerce_backend.dto.NotifyMeDtos.ProcessResult;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.StockNotificationService;

/**
 * Admin side of Notify Me.
 * /api/admin/** already requires ADMIN or STAFF in SecurityConfig;
 * the access check below follows the same pattern as ReviewController.
 */
@RestController
@RequestMapping("/api/admin/notify-me")
public class AdminNotifyMeController {

    private final StockNotificationService service;
    private final AdminAuthorizationService adminAuthorizationService;

    public AdminNotifyMeController(
            StockNotificationService service,
            AdminAuthorizationService adminAuthorizationService) {

        this.service = service;
        this.adminAuthorizationService = adminAuthorizationService;
    }

    // GET /api/admin/notify-me/summary   -> how many customers wait for which product
    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<DemandSummary>> summary(
            Authentication authentication) {

        requireAdmin(authentication);

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Notify Me summary fetched successfully",
                service.adminSummary(),
                null));
    }

    // POST /api/admin/notify-me/process   -> send alerts now (the job also runs every minute)
    @PostMapping("/process")
    public ResponseEntity<ApiResponse<ProcessResult>> process(
            Authentication authentication) {

        requireAdmin(authentication);

        int notified = service.processRestocks();

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                notified + " customer(s) notified",
                new ProcessResult(notified),
                null));
    }

    private void requireAdmin(Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()
                || !adminAuthorizationService.isAdmin(authentication)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Admin access required");
        }
    }
}