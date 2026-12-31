package ecommerce_backend.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.AnalyticsOverviewResponse;
import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.CategorySalesResponse;
import ecommerce_backend.dto.CustomerAcquisitionResponse;
import ecommerce_backend.dto.CustomerMetricsResponse;
import ecommerce_backend.dto.RecentOrderResponse;
import ecommerce_backend.dto.RevenueDataResponse;
import ecommerce_backend.dto.TopProductResponse;
import ecommerce_backend.dto.TrafficResponse;
import ecommerce_backend.service.AnalyticsService;

@RestController
@RequestMapping("/api/admin/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    // =========================================================
    // OVERVIEW
    // =========================================================

    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<AnalyticsOverviewResponse>> getOverview(

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        AnalyticsOverviewResponse data =
                analyticsService.getOverview(startDate, endDate);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Analytics overview retrieved successfully",
                        data,
                        null
                )
        );
    }

    // =========================================================
    // REVENUE
    // =========================================================

    @GetMapping("/revenue")
    public ResponseEntity<ApiResponse<List<RevenueDataResponse>>> getRevenue(

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        List<RevenueDataResponse> data =
                analyticsService.getRevenue(startDate, endDate);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Revenue analytics retrieved successfully",
                        data,
                        null
                )
        );
    }

    // =========================================================
    // SALES BY CATEGORY
    // =========================================================

    @GetMapping("/sales-by-category")
    public ResponseEntity<ApiResponse<List<CategorySalesResponse>>>
            getSalesByCategory(

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        List<CategorySalesResponse> data =
                analyticsService.getSalesByCategory(
                        startDate,
                        endDate);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Category sales analytics retrieved successfully",
                        data,
                        null
                )
        );
    }

    // =========================================================
    // TRAFFIC
    // =========================================================

    @GetMapping("/traffic")
    public ResponseEntity<ApiResponse<TrafficResponse>> getTraffic(

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        TrafficResponse data =
                analyticsService.getTraffic(
                        startDate,
                        endDate);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Traffic analytics retrieved successfully",
                        data,
                        null
                )
        );
    }

    // =========================================================
    // CUSTOMER METRICS
    // =========================================================

    @GetMapping("/customer-metrics")
    public ResponseEntity<ApiResponse<CustomerMetricsResponse>>
            getCustomerMetrics(

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        CustomerMetricsResponse data =
                analyticsService.getCustomerMetrics(
                        startDate,
                        endDate);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Customer metrics retrieved successfully",
                        data,
                        null
                )
        );
    }

    // =========================================================
    // TOP PRODUCTS
    // =========================================================

    @GetMapping("/top-products")
    public ResponseEntity<ApiResponse<List<TopProductResponse>>>
            getTopProducts(

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        List<TopProductResponse> data =
                analyticsService.getTopProducts(
                        startDate,
                        endDate);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Top selling products retrieved successfully",
                        data,
                        null
                )
        );
    }

    // =========================================================
    // CUSTOMER ACQUISITION
    // =========================================================

    @GetMapping("/customer-acquisition")
    public ResponseEntity<ApiResponse<CustomerAcquisitionResponse>>
            getCustomerAcquisition(

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        CustomerAcquisitionResponse data =
                analyticsService.getCustomerAcquisition(
                        startDate,
                        endDate);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Customer acquisition analytics retrieved successfully",
                        data,
                        null
                )
        );
    }

    // =========================================================
    // RECENT ORDERS
    // =========================================================

    @GetMapping("/recent-orders")
    public ResponseEntity<ApiResponse<List<RecentOrderResponse>>>
            getRecentOrders(

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        List<RecentOrderResponse> data =
                analyticsService.getRecentOrders(
                        startDate,
                        endDate);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Recent orders retrieved successfully",
                        data,
                        null
                )
        );
    }
}