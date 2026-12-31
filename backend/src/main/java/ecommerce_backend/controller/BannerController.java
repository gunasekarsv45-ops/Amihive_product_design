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
import ecommerce_backend.dto.BannerKpiResponse;
import ecommerce_backend.dto.BannerRequest;
import ecommerce_backend.dto.BannerResponse;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.BannerService;

@RestController
@RequestMapping("/api/admin/banners")
public class BannerController {

    private final BannerService bannerService;
    private final AdminAuthorizationService adminAuthorizationService;

    public BannerController(
            BannerService bannerService,
            AdminAuthorizationService adminAuthorizationService) {

        this.bannerService = bannerService;
        this.adminAuthorizationService = adminAuthorizationService;
    }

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

        if (!adminAuthorizationService.isAdmin(authentication)) {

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

    @PostMapping
    public ResponseEntity<?> createBanner(
            @RequestBody BannerRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        BannerResponse created = bannerService.createBanner(request);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Banner created successfully",
                        created,
                        null
                )
        );
    }

    // GET ALL BANNERS (optionally filter by status, placement, device, or search keyword)
    @GetMapping
    public ResponseEntity<?> getAllBanners(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String placement,
            @RequestParam(required = false) String device,
            @RequestParam(required = false) String keyword,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        List<BannerResponse> banners;

        if (keyword != null && !keyword.isBlank()) {
            banners = bannerService.searchBanners(keyword.trim());
        } else if (status != null && !status.isBlank()) {
            banners = bannerService.getBannersByStatus(status.trim());
        } else if (placement != null && !placement.isBlank()) {
            banners = bannerService.getBannersByPlacement(placement.trim());
        } else if (device != null && !device.isBlank()) {
            banners = bannerService.getBannersByDevice(device.trim());
        } else {
            banners = bannerService.getAllBanners();
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Banners retrieved successfully",
                        banners,
                        null
                )
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getBannerById(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        Optional<BannerResponse> banner = bannerService.getBannerById(id);

        if (banner.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Banner not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Banner retrieved successfully",
                        banner.get(),
                        null
                )
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateBanner(
            @PathVariable Long id,
            @RequestBody BannerRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        Optional<BannerResponse> updated = bannerService.updateBanner(id, request);

        if (updated.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Banner not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Banner updated successfully",
                        updated.get(),
                        null
                )
        );
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateBannerStatus(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, String> requestBody,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        String status = requestBody.get("status");

        if (status == null || status.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Status value is required",
                                    null,
                                    "BAD_REQUEST"
                            )
                    );
        }

        Optional<BannerResponse> updated = bannerService.updateBannerStatus(id, status.trim());

        if (updated.isEmpty()) {
            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Banner not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Banner status updated successfully",
                        updated.get(),
                        null
                )
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteBanner(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        boolean deleted = bannerService.deleteBanner(id);

        if (!deleted) {
            return ResponseEntity.status(404)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Banner not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Banner deleted successfully",
                        null,
                        null
                )
        );
    }

    // NEW: KPI SUMMARY
    @GetMapping("/kpis")
    public ResponseEntity<?> getBannerKpis(
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth = checkAdmin(authentication);
        if (auth != null) {
            return auth;
        }

        BannerKpiResponse kpis = bannerService.getBannerKpis();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Banner KPIs retrieved successfully",
                        kpis,
                        null
                )
        );
    }
}