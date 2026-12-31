package ecommerce_backend.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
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
import ecommerce_backend.dto.CampaignRequest;
import ecommerce_backend.dto.CampaignResponse;
import ecommerce_backend.dto.SegmentActivityResponse;
import ecommerce_backend.dto.SegmentKpiResponse;
import ecommerce_backend.dto.SegmentOverviewResponse;
import ecommerce_backend.dto.SegmentRequest;
import ecommerce_backend.dto.SegmentResponse;
import ecommerce_backend.dto.TopPerformingSegmentResponse;
import ecommerce_backend.service.AdminAuthorizationService;
import ecommerce_backend.service.SegmentActivityService;
import ecommerce_backend.service.SegmentCampaignService;
import ecommerce_backend.service.SegmentKpiTrendService;
import ecommerce_backend.service.SegmentService;

@RestController
@RequestMapping("/api/admin/segments")
public class SegmentController {

    private final SegmentService segmentService;
    private final AdminAuthorizationService adminAuthorizationService;
    private final SegmentActivityService activityService;
    private final SegmentCampaignService campaignService;
    private final SegmentKpiTrendService segmentKpiTrendService;

    public SegmentController(
            SegmentService segmentService,
            AdminAuthorizationService adminAuthorizationService,
            SegmentActivityService activityService,
            SegmentCampaignService campaignService,
            SegmentKpiTrendService segmentKpiTrendService) {

        this.segmentService = segmentService;
        this.adminAuthorizationService = adminAuthorizationService;
        this.activityService = activityService;
        this.campaignService = campaignService;
        this.segmentKpiTrendService = segmentKpiTrendService;
    }

    private ResponseEntity<ApiResponse<Void>> checkAdmin(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            return ResponseEntity.status(401)
                    .body(new ApiResponse<>(
                            false,
                            "User not authenticated",
                            null,
                            "UNAUTHORIZED"
                    ));
        }

        if (!adminAuthorizationService.isAdmin(authentication)) {

            return ResponseEntity.status(403)
                    .body(new ApiResponse<>(
                            false,
                            "Admin access required",
                            null,
                            "FORBIDDEN"
                    ));
        }

        return null;
    }

    private String actor(Authentication authentication) {
        return authentication != null
                ? authentication.getName()
                : "ADMIN";
    }

    // =========================================================
    // GET ALL / SEARCH / FILTER
    // =========================================================

    @GetMapping
    public ResponseEntity<?> getAllSegments(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        List<SegmentResponse> result =
                segmentService.getAllSegmentsWithShare(type);

        if (keyword != null &&
                !keyword.isBlank()) {

            String search =
                    keyword.trim().toLowerCase();

            result = result.stream()
                    .filter(s ->
                            (s.getName() != null &&
                                    s.getName()
                                            .toLowerCase()
                                            .contains(search))
                            ||
                            (s.getDescription() != null &&
                                    s.getDescription()
                                            .toLowerCase()
                                            .contains(search)))
                    .toList();
        }

        if (status != null &&
                !status.isBlank() &&
                !"ALL".equalsIgnoreCase(status)) {

            result = result.stream()
                    .filter(s ->
                            status.equalsIgnoreCase(
                                    s.getStatus()))
                    .toList();
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Segments retrieved successfully",
                        result,
                        null
                )
        );
    }

    // =========================================================
    // PAGINATION
    // =========================================================

    @GetMapping("/paged")
    public ResponseEntity<?> getPagedSegments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        List<SegmentResponse> data =
                segmentService.getPaginatedSegments(
                        keyword,
                        type,
                        status,
                        page,
                        size
                );

        long total =
                segmentService.getFilteredSegmentCount(
                        keyword,
                        type,
                        status
                );

        Map<String, Object> result =
                new HashMap<>();

        result.put("content", data);
        result.put("page", page);
        result.put("size", size);
        result.put("totalElements", total);
        result.put(
                "totalPages",
                size > 0
                        ? (int) Math.ceil(
                                total / (double) size)
                        : 0
        );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Paged segments retrieved successfully",
                        result,
                        null
                )
        );
    }

    // =========================================================
    // GET SINGLE
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> getSegmentById(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        Optional<SegmentResponse> segment =
                segmentService.getCustomSegmentById(id);

        if (segment.isEmpty()) {

            return ResponseEntity.status(404)
                    .body(new ApiResponse<>(
                            false,
                            "Segment not found",
                            null,
                            "NOT_FOUND"
                    ));
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Segment retrieved successfully",
                        segment.get(),
                        null
                )
        );
    }

    // =========================================================
    // CREATE
    // =========================================================

    @PostMapping
    public ResponseEntity<?> createSegment(
            @RequestBody SegmentRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        SegmentResponse created =
                segmentService.createSegment(
                        request,
                        actor(authentication)
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Segment created successfully",
                        created,
                        null
                )
        );
    }

    // =========================================================
    // UPDATE
    // =========================================================

    @PutMapping("/{id}")
    public ResponseEntity<?> updateSegment(
            @PathVariable Long id,
            @RequestBody SegmentRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        Optional<SegmentResponse> updated =
                segmentService.updateSegment(
                        id,
                        request,
                        actor(authentication)
                );

        if (updated.isEmpty()) {

            return ResponseEntity.status(404)
                    .body(new ApiResponse<>(
                            false,
                            "Segment not found",
                            null,
                            "NOT_FOUND"
                    ));
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Segment updated successfully",
                        updated.get(),
                        null
                )
        );
    }

    // =========================================================
    // STATUS
    // =========================================================

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateSegmentStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        String status = body.get("status");

        if (status == null ||
                status.isBlank()) {

            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>(
                            false,
                            "Status value is required",
                            null,
                            "BAD_REQUEST"
                    ));
        }

        Optional<SegmentResponse> updated =
                segmentService.updateSegmentStatus(
                        id,
                        status,
                        actor(authentication)
                );

        if (updated.isEmpty()) {

            return ResponseEntity.status(404)
                    .body(new ApiResponse<>(
                            false,
                            "Segment not found",
                            null,
                            "NOT_FOUND"
                    ));
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Segment status updated successfully",
                        updated.get(),
                        null
                )
        );
    }

    // =========================================================
    // DELETE
    // =========================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteSegment(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        boolean deleted =
                segmentService.deleteSegment(
                        id,
                        actor(authentication)
                );

        if (!deleted) {

            return ResponseEntity.status(404)
                    .body(new ApiResponse<>(
                            false,
                            "Segment not found",
                            null,
                            "NOT_FOUND"
                    ));
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Segment deleted successfully",
                        null,
                        null
                )
        );
    }

    // =========================================================
    // KPI (with 7-day trend percentages)
    // =========================================================

    @GetMapping("/kpis")
    public ResponseEntity<?> getSegmentKpis(
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        SegmentKpiResponse kpis =
                segmentService.getSegmentKpis();

        kpis = segmentKpiTrendService.applyTrends(kpis);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Segment KPIs retrieved successfully",
                        kpis,
                        null
                )
        );
    }

    // =========================================================
    // OVERVIEW
    // =========================================================

    @GetMapping("/analytics/overview")
    public ResponseEntity<?> getOverview(
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        SegmentOverviewResponse result =
                segmentService.getOverview();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Segment overview retrieved successfully",
                        result,
                        null
                )
        );
    }

    // =========================================================
    // TOP PERFORMING
    // =========================================================

    @GetMapping("/analytics/top-performing")
    public ResponseEntity<?> getTopPerforming(
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        List<TopPerformingSegmentResponse> result =
                segmentService.getTopPerformingSegments();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Top performing segments retrieved successfully",
                        result,
                        null
                )
        );
    }

    // =========================================================
    // ACTIVITY
    // =========================================================

    @GetMapping("/activities")
    public ResponseEntity<?> getActivities(
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        List<SegmentActivityResponse> result =
                activityService.getRecentActivities();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Segment activity retrieved successfully",
                        result,
                        null
                )
        );
    }

    @GetMapping("/{id}/activities")
    public ResponseEntity<?> getSegmentActivities(
            @PathVariable Long id,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        List<SegmentActivityResponse> result =
                activityService.getSegmentActivities(id);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Segment activity retrieved successfully",
                        result,
                        null
                )
        );
    }

    // =========================================================
    // CAMPAIGNS
    // =========================================================

    @PostMapping("/campaigns")
    public ResponseEntity<?> createCampaign(
            @RequestBody CampaignRequest request,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        CampaignResponse result =
                campaignService.createCampaign(
                        request,
                        actor(authentication)
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Campaign created successfully",
                        result,
                        null
                )
        );
    }

    @GetMapping("/campaigns")
    public ResponseEntity<?> getCampaigns(
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        List<CampaignResponse> result =
                campaignService.getAllCampaigns();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Campaigns retrieved successfully",
                        result,
                        null
                )
        );
    }

    @PutMapping("/campaigns/{campaignId}/send")
    public ResponseEntity<?> sendCampaign(
            @PathVariable Long campaignId,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        CampaignResponse result =
                campaignService.sendCampaign(
                        campaignId,
                        actor(authentication)
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Campaign sent successfully",
                        result,
                        null
                )
        );
    }

    @PutMapping("/campaigns/{campaignId}/open")
    public ResponseEntity<?> recordOpen(
            @PathVariable Long campaignId,
            Authentication authentication) {

        ResponseEntity<ApiResponse<Void>> auth =
                checkAdmin(authentication);

        if (auth != null) {
            return auth;
        }

        CampaignResponse result =
                campaignService.recordOpen(campaignId);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Campaign open recorded successfully",
                        result,
                        null
                )
        );
    }
}