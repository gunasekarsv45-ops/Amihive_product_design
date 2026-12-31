package ecommerce_backend.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ecommerce_backend.dto.AnalyticsOverviewResponse;
import ecommerce_backend.dto.CategorySalesResponse;
import ecommerce_backend.dto.CustomerAcquisitionResponse;
import ecommerce_backend.dto.CustomerMetricsResponse;
import ecommerce_backend.dto.RecentOrderResponse;
import ecommerce_backend.dto.RevenueDataResponse;
import ecommerce_backend.dto.TopProductResponse;
import ecommerce_backend.dto.TrafficResponse;
import ecommerce_backend.repository.AnalyticsRepository;

@Service
@Transactional(readOnly = true)
public class AnalyticsService {

    private final AnalyticsRepository analyticsRepository;

    /*
     * These statuses are excluded from revenue/sales analytics.
     */
    private static final List<String> EXCLUDED_ORDER_STATUSES = List.of(
            "CANCELLED",
            "CANCELED",
            "FAILED",
            "PENDING",
            "REFUNDED",
            "RETURNED"
    );

    public AnalyticsService(
            AnalyticsRepository analyticsRepository) {

        this.analyticsRepository = analyticsRepository;
    }

    // =========================================================
    // OVERVIEW
    // =========================================================

    public AnalyticsOverviewResponse getOverview(
            LocalDate startDate,
            LocalDate endDate) {

        DateRange current =
                createRange(startDate, endDate);

        DateRange previous =
                createPreviousRange(startDate, endDate);

        Double revenue =
                analyticsRepository.getRevenue(
                        current.start,
                        current.end,
                        EXCLUDED_ORDER_STATUSES);

        Long orders =
                analyticsRepository.getOrderCount(
                        current.start,
                        current.end,
                        EXCLUDED_ORDER_STATUSES);

        Long customers =
                analyticsRepository.getCustomerCount(
                        current.start,
                        current.end,
                        EXCLUDED_ORDER_STATUSES);

        Double averageOrderValue =
                orders == 0
                        ? 0.0
                        : revenue / orders;

        /*
         * Visitor/session tracking is not available yet.
         * Therefore conversion rate cannot be calculated
         * honestly.
         */
        Double conversionRate = 0.0;

        Double previousRevenue =
                analyticsRepository.getRevenue(
                        previous.start,
                        previous.end,
                        EXCLUDED_ORDER_STATUSES);

        Long previousOrders =
                analyticsRepository.getOrderCount(
                        previous.start,
                        previous.end,
                        EXCLUDED_ORDER_STATUSES);

        Long previousCustomers =
                analyticsRepository.getCustomerCount(
                        previous.start,
                        previous.end,
                        EXCLUDED_ORDER_STATUSES);

        Double previousAov =
                previousOrders == 0
                        ? 0.0
                        : previousRevenue / previousOrders;

        return new AnalyticsOverviewResponse(
                round(revenue),
                orders,
                customers,
                round(averageOrderValue),
                conversionRate,

                calculatePercentageChange(
                        previousRevenue,
                        revenue),

                calculatePercentageChange(
                        previousOrders.doubleValue(),
                        orders.doubleValue()),

                calculatePercentageChange(
                        previousCustomers.doubleValue(),
                        customers.doubleValue()),

                calculatePercentageChange(
                        previousAov,
                        averageOrderValue)
        );
    }

    // =========================================================
    // REVENUE
    // =========================================================

    public List<RevenueDataResponse> getRevenue(
            LocalDate startDate,
            LocalDate endDate) {

        DateRange range =
                createRange(startDate, endDate);

        List<Object[]> rows =
                analyticsRepository.getRevenueByDate(
                        range.start,
                        range.end,
                        EXCLUDED_ORDER_STATUSES);

        Map<LocalDate, RevenueDataResponse> revenueMap =
                new HashMap<>();

        for (Object[] row : rows) {

            LocalDate date;

            if (row[0] instanceof java.sql.Date) {

                date =
                        ((java.sql.Date) row[0])
                                .toLocalDate();

            } else {

                date =
                        LocalDate.parse(
                                row[0].toString());
            }

            Double revenue =
                    row[1] == null
                            ? 0.0
                            : ((Number) row[1])
                                    .doubleValue();

            Long orders =
                    row[2] == null
                            ? 0L
                            : ((Number) row[2])
                                    .longValue();

            revenueMap.put(
                    date,
                    new RevenueDataResponse(
                            date.toString(),
                            round(revenue),
                            orders
                    )
            );
        }

        List<RevenueDataResponse> response =
                new ArrayList<>();

        LocalDate currentDate =
                range.start.toLocalDate();

        LocalDate lastDate =
                range.end
                        .toLocalDate()
                        .minusDays(1);

        while (!currentDate.isAfter(lastDate)) {

            RevenueDataResponse data =
                    revenueMap.get(currentDate);

            if (data == null) {

                data =
                        new RevenueDataResponse(
                                currentDate.toString(),
                                0.0,
                                0L
                        );
            }

            response.add(data);

            currentDate =
                    currentDate.plusDays(1);
        }

        return response;
    }

    // =========================================================
    // SALES BY CATEGORY
    // =========================================================

    public List<CategorySalesResponse> getSalesByCategory(
            LocalDate startDate,
            LocalDate endDate) {

        DateRange range =
                createRange(startDate, endDate);

        List<Object[]> rows =
                analyticsRepository.getSalesByCategory(
                        range.start,
                        range.end,
                        EXCLUDED_ORDER_STATUSES);

        double totalRevenue = 0.0;

        for (Object[] row : rows) {

            if (row[1] != null) {

                totalRevenue +=
                        ((Number) row[1])
                                .doubleValue();
            }
        }

        List<CategorySalesResponse> response =
                new ArrayList<>();

        for (Object[] row : rows) {

            String category =
                    row[0] == null
                            ? "Uncategorized"
                            : String.valueOf(row[0]);

            Double revenue =
                    row[1] == null
                            ? 0.0
                            : ((Number) row[1])
                                    .doubleValue();

            double percentage =
                    totalRevenue == 0
                            ? 0.0
                            : (revenue / totalRevenue) * 100;

            response.add(
                    new CategorySalesResponse(
                            category,
                            round(revenue),
                            round(percentage)
                    )
            );
        }

        return response;
    }

    // =========================================================
    // TRAFFIC
    // =========================================================

    public TrafficResponse getTraffic(
            LocalDate startDate,
            LocalDate endDate) {

        /*
         * Backend currently does not store:
         *
         * - visitors
         * - sessions
         * - traffic sources
         * - page views
         *
         * Do not return fake analytics values.
         */
        return new TrafficResponse(
                0L,
                0L,
                0L,
                0L,
                0L,
                0L
        );
    }

    // =========================================================
    // CUSTOMER METRICS
    // =========================================================

    public CustomerMetricsResponse getCustomerMetrics(
            LocalDate startDate,
            LocalDate endDate) {

        DateRange range =
                createRange(
                        startDate,
                        endDate);

        Long newCustomers =
                analyticsRepository.getNewCustomerCount(
                        range.start,
                        range.end);

        Long returningCustomers =
                analyticsRepository.getReturningCustomerCount(
                        range.start,
                        range.end,
                        EXCLUDED_ORDER_STATUSES);

        Double customerLifetimeValue =
                analyticsRepository.getCustomerLifetimeValue(
                        EXCLUDED_ORDER_STATUSES);

        Long refunds =
                analyticsRepository.getReturnCount(
                        range.start,
                        range.end);

        /*
         * CartItem currently has no reliable created/updated
         * timestamp. Therefore abandoned carts cannot be
         * calculated correctly.
         */
        Long abandonedCarts = 0L;

        return new CustomerMetricsResponse(
                newCustomers,
                returningCustomers,
                round(customerLifetimeValue),
                refunds,
                abandonedCarts
        );
    }

    // =========================================================
    // TOP PRODUCTS
    // =========================================================

    public List<TopProductResponse> getTopProducts(
            LocalDate startDate,
            LocalDate endDate) {

        DateRange range =
                createRange(
                        startDate,
                        endDate);

        List<Object[]> rows =
                analyticsRepository.getTopProducts(
                        range.start,
                        range.end,
                        EXCLUDED_ORDER_STATUSES);

        List<TopProductResponse> response =
                new ArrayList<>();

        for (Object[] row : rows) {

            Long productId =
                    ((Number) row[0])
                            .longValue();

            String productName =
                    String.valueOf(row[1]);

            Long unitsSold =
                    ((Number) row[2])
                            .longValue();

            Double revenue =
                    row[3] == null
                            ? 0.0
                            : ((Number) row[3])
                                    .doubleValue();

            response.add(
                    new TopProductResponse(
                            productId,
                            productName,
                            unitsSold,
                            round(revenue)
                    )
            );
        }

        return response;
    }

    // =========================================================
    // CUSTOMER ACQUISITION
    // =========================================================

    public CustomerAcquisitionResponse getCustomerAcquisition(
            LocalDate startDate,
            LocalDate endDate) {

        DateRange range =
                createRange(
                        startDate,
                        endDate);

        Long newCustomers =
                analyticsRepository.getNewCustomerCount(
                        range.start,
                        range.end);

        Long returningCustomers =
                analyticsRepository.getReturningCustomerCount(
                        range.start,
                        range.end,
                        EXCLUDED_ORDER_STATUSES);

        return new CustomerAcquisitionResponse(
                newCustomers,
                returningCustomers
        );
    }

    // =========================================================
    // RECENT ORDERS
    // =========================================================

    public List<RecentOrderResponse> getRecentOrders(
            LocalDate startDate,
            LocalDate endDate) {

        DateRange range =
                createRange(
                        startDate,
                        endDate);

        /*
         * Recent orders should display all order statuses,
         * including PENDING and PROCESSING.
         */
        List<Object[]> rows =
                analyticsRepository.getRecentOrders(
                        range.start,
                        range.end);

        List<RecentOrderResponse> response =
                new ArrayList<>();

        for (Object[] row : rows) {

            Long orderId =
                    ((Number) row[0])
                            .longValue();

            String customerName =
                    row[1] == null
                            ? null
                            : String.valueOf(row[1]);

            String customerEmail =
                    row[2] == null
                            ? null
                            : String.valueOf(row[2]);

            Double amount =
                    row[3] == null
                            ? 0.0
                            : ((Number) row[3])
                                    .doubleValue();

            String status =
                    row[4] == null
                            ? null
                            : String.valueOf(row[4]);

            LocalDateTime orderDate =
                    (LocalDateTime) row[5];

            response.add(
                    new RecentOrderResponse(
                            orderId,
                            customerName,
                            customerEmail,
                            round(amount),
                            status,
                            orderDate
                    )
            );
        }

        return response;
    }

    // =========================================================
    // DATE RANGE
    // =========================================================

    private DateRange createRange(
            LocalDate startDate,
            LocalDate endDate) {

        if (startDate == null) {

            startDate =
                    LocalDate.now().minusDays(6);
        }

        if (endDate == null) {

            endDate =
                    LocalDate.now();
        }

        if (endDate.isBefore(startDate)) {

            throw new IllegalArgumentException(
                    "End date cannot be before start date");
        }

        LocalDateTime start =
                startDate.atStartOfDay();

        LocalDateTime end =
                endDate
                        .plusDays(1)
                        .atStartOfDay();

        return new DateRange(
                start,
                end
        );
    }

    // =========================================================
    // PREVIOUS DATE RANGE
    // =========================================================

    private DateRange createPreviousRange(
            LocalDate startDate,
            LocalDate endDate) {

        if (startDate == null) {

            startDate =
                    LocalDate.now().minusDays(6);
        }

        if (endDate == null) {

            endDate =
                    LocalDate.now();
        }

        long days =
                ChronoUnit.DAYS.between(
                        startDate,
                        endDate) + 1;

        LocalDate previousEnd =
                startDate.minusDays(1);

        LocalDate previousStart =
                previousEnd.minusDays(
                        days - 1);

        return new DateRange(
                previousStart.atStartOfDay(),
                previousEnd
                        .plusDays(1)
                        .atStartOfDay()
        );
    }

    // =========================================================
    // PERCENTAGE CHANGE
    // =========================================================

    private Double calculatePercentageChange(
            Double previous,
            Double current) {

        if (previous == null || previous == 0.0) {

            if (current != null && current > 0) {
                return 100.0;
            }

            return 0.0;
        }

        return round(
                ((current - previous) / previous) * 100
        );
    }

    // =========================================================
    // ROUNDING
    // =========================================================

    private Double round(Double value) {

        if (value == null) {
            return 0.0;
        }

        return BigDecimal
                .valueOf(value)
                .setScale(
                        2,
                        RoundingMode.HALF_UP)
                .doubleValue();
    }

    // =========================================================
    // INTERNAL DATE RANGE
    // =========================================================

    private static class DateRange {

        private final LocalDateTime start;
        private final LocalDateTime end;

        private DateRange(
                LocalDateTime start,
                LocalDateTime end) {

            this.start = start;
            this.end = end;
        }
    }
}