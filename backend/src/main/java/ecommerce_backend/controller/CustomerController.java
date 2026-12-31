package ecommerce_backend.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.CustomerKpiResponse;
import ecommerce_backend.dto.CustomerLocationResponse;
import ecommerce_backend.dto.CustomerRequest;
import ecommerce_backend.dto.CustomerResponse;
import ecommerce_backend.dto.CustomerSegmentCountResponse;
import ecommerce_backend.dto.RecentSignupResponse;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.CustomerKpiTrendService;
import ecommerce_backend.service.UserService;

@RestController
@RequestMapping("/api/admin/customers")
public class CustomerController {

    private final UserService userService;
    private final AdminAuthorizationService adminAuthorizationService;
    private final CustomerKpiTrendService customerKpiTrendService;

    public CustomerController(
            UserService userService,
            AdminAuthorizationService adminAuthorizationService,
            CustomerKpiTrendService customerKpiTrendService) {

        this.userService = userService;
        this.adminAuthorizationService = adminAuthorizationService;
        this.customerKpiTrendService = customerKpiTrendService;
    }

    // =========================================================
    // ADMIN AUTHORIZATION
    // =========================================================

    private ResponseEntity<ApiResponse<Void>> checkAdmin(Authentication authentication) {

        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401)
                    .body(new ApiResponse<>(false, "User not authenticated", null, "UNAUTHORIZED"));
        }

        if (!adminAuthorizationService.isAdmin(authentication)) {
            return ResponseEntity.status(403)
                    .body(new ApiResponse<>(false, "Admin access required", null, "FORBIDDEN"));
        }

        return null;
    }

    // =========================================================
    // GET ALL CUSTOMERS (optionally search via ?keyword=)
    // =========================================================

    @GetMapping
    public ResponseEntity<?> getAllCustomers(
            @RequestParam(required = false) String keyword,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        List<CustomerResponse> customers;

        if (keyword != null && !keyword.isBlank()) {
            customers = userService.searchCustomers(keyword.trim());
        } else {
            customers = userService.getAllCustomers();
        }

        return ResponseEntity.ok(
                new ApiResponse<>(true, "Customers retrieved successfully", customers, null));
    }

    // =========================================================
    // GET SINGLE CUSTOMER BY ID
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> getCustomerById(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        Optional<CustomerResponse> customer = userService.getCustomerById(id);

        if (customer.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(new ApiResponse<>(false, "Customer not found", null, "NOT_FOUND"));
        }

        return ResponseEntity.ok(
                new ApiResponse<>(true, "Customer retrieved successfully", customer.get(), null));
    }

    // =========================================================
    // CREATE CUSTOMER
    // =========================================================

    @PostMapping
    public ResponseEntity<?> createCustomer(
            @RequestBody CustomerRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        CustomerResponse created = userService.createCustomer(request);

        return ResponseEntity.status(201)
                .body(new ApiResponse<>(true, "Customer created successfully", created, null));
    }

    // =========================================================
    // UPDATE CUSTOMER
    // =========================================================

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCustomer(
            @PathVariable Long id,
            @RequestBody CustomerRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        Optional<CustomerResponse> updated = userService.updateCustomer(id, request);

        if (updated.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(new ApiResponse<>(false, "Customer not found", null, "NOT_FOUND"));
        }

        return ResponseEntity.ok(
                new ApiResponse<>(true, "Customer updated successfully", updated.get(), null));
    }

    // =========================================================
    // DELETE CUSTOMER (soft delete)
    // =========================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCustomer(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        boolean deleted = userService.deleteCustomer(id);

        if (!deleted) {
            return ResponseEntity.status(404)
                    .body(new ApiResponse<>(false, "Customer not found", null, "NOT_FOUND"));
        }

        return ResponseEntity.ok(
                new ApiResponse<>(true, "Customer deleted successfully", null, null));
    }

    // =========================================================
    // BLOCK / UNBLOCK
    // =========================================================

    @PutMapping("/{id}/block")
    public ResponseEntity<?> blockCustomer(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        Optional<CustomerResponse> blocked = userService.blockCustomer(id);

        if (blocked.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(new ApiResponse<>(false, "Customer not found", null, "NOT_FOUND"));
        }

        return ResponseEntity.ok(
                new ApiResponse<>(true, "Customer set to inactive", blocked.get(), null));
    }

    @PutMapping("/{id}/unblock")
    public ResponseEntity<?> unblockCustomer(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        Optional<CustomerResponse> unblocked = userService.unblockCustomer(id);

        if (unblocked.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(new ApiResponse<>(false, "Customer not found", null, "NOT_FOUND"));
        }

        return ResponseEntity.ok(
                new ApiResponse<>(true, "Customer set to active", unblocked.get(), null));
    }

    // =========================================================
    // SEGMENT COUNTS
    // =========================================================

    @GetMapping("/segments")
    public ResponseEntity<?> getSegmentCounts(Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        List<CustomerSegmentCountResponse> segments = userService.getSegmentCounts();

        return ResponseEntity.ok(
                new ApiResponse<>(true, "Segment counts retrieved successfully", segments, null));
    }

    // =========================================================
    // RECENT SIGNUPS
    // =========================================================

    @GetMapping("/recent-signups")
    public ResponseEntity<?> getRecentSignups(
            @RequestParam(defaultValue = "10") int limit,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        List<RecentSignupResponse> signups = userService.getRecentSignups(limit);

        return ResponseEntity.ok(
                new ApiResponse<>(true, "Recent signups retrieved successfully", signups, null));
    }

    // =========================================================
    // CUSTOMERS BY LOCATION
    // =========================================================

    @GetMapping("/by-location")
    public ResponseEntity<?> getCustomersByLocation(Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        List<CustomerLocationResponse> locations = userService.getCustomersByLocation();

        return ResponseEntity.ok(
                new ApiResponse<>(true, "Customer locations retrieved successfully", locations, null));
    }

    // =========================================================
    // KPI SUMMARY (with 7-day trend percentages)
    // =========================================================

    @GetMapping("/kpis")
    public ResponseEntity<?> getCustomerKpis(Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        CustomerKpiResponse kpis = userService.getCustomerKpis();

        kpis = customerKpiTrendService.applyTrends(kpis);

        return ResponseEntity.ok(
                new ApiResponse<>(true, "Customer KPIs retrieved successfully", kpis, null));
    }
}