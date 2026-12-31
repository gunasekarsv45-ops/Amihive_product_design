package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import ecommerce_backend.dto.KpiTrend;
import ecommerce_backend.dto.SegmentKpiResponse;
import ecommerce_backend.entity.Segment;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.OrderRepository;
import ecommerce_backend.repository.SegmentRepository;
import ecommerce_backend.repository.UserRepository;

/**
 * Adds "vs last 7 days" trend values to the segment KPI response.
 *
 * Current values already calculated by SegmentService are NOT changed.
 * Every trend compares the metric's value NOW with its value 7 days ago.
 */
@Service
public class SegmentKpiTrendService {

    private static final String COMPARISON_LABEL = "vs last 7 days";

    // New / Repeat / Inactive system segments always exist
    private static final long SYSTEM_SEGMENT_COUNT = 3L;

    private final SegmentRepository segmentRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    public SegmentKpiTrendService(
            SegmentRepository segmentRepository,
            UserRepository userRepository,
            OrderRepository orderRepository) {

        this.segmentRepository = segmentRepository;
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
    }

    public SegmentKpiResponse applyTrends(SegmentKpiResponse kpis) {

        if (kpis == null) {
            return null;
        }

        LocalDateTime cutoff = LocalDateTime.now().minusDays(7);

        // ---------------- customers 7 days ago ----------------

        List<User> customersNow =
                userRepository.findByRole("USER")
                        .stream()
                        .filter(u -> !Boolean.TRUE.equals(u.getIsDeleted()))
                        .collect(Collectors.toList());

        long customersBefore =
                customersNow.stream()
                        .filter(u -> u.getCreatedAt() == null
                                || !u.getCreatedAt().isAfter(cutoff))
                        .count();

        // ---------------- segments 7 days ago ----------------
        // System segments always exist. Custom segments counted only if
        // they were created on or before the cutoff.
        // Status history is not stored, so the current status is used.

        List<Segment> customBefore =
                segmentRepository.findAll()
                        .stream()
                        .filter(s -> s.getCreatedAt() == null
                                || !s.getCreatedAt().isAfter(cutoff))
                        .collect(Collectors.toList());

        long totalSegmentsBefore =
                SYSTEM_SEGMENT_COUNT + customBefore.size();

        long activeSegmentsBefore =
                SYSTEM_SEGMENT_COUNT
                        + customBefore.stream()
                                .filter(s -> "ACTIVE".equalsIgnoreCase(s.getStatus()))
                                .count();

        // Every customer falls in exactly one system segment, so the
        // system segments together hold all customers of that day.
        long estimatedCustomersBefore =
                customBefore.stream()
                        .mapToLong(s -> s.getEstimatedCustomers() != null
                                ? s.getEstimatedCustomers()
                                : 0L)
                        .sum();

        double avgSegmentSizeBefore =
                totalSegmentsBefore > 0
                        ? (customersBefore + estimatedCustomersBefore)
                                / (double) totalSegmentsBefore
                        : 0.0;

        // ---------------- current values (from SegmentService) ----------------

        double totalSegmentsNow = valueOf(kpis.getTotalSegments());
        double activeSegmentsNow = valueOf(kpis.getActiveSegments());
        double totalCustomersNow = valueOf(kpis.getTotalCustomers());
        double avgSegmentSizeNow =
                kpis.getAvgSegmentSize() != null
                        ? kpis.getAvgSegmentSize()
                        : 0.0;

        // ---------------- apply ----------------

        kpis.setTotalSegmentsTrend(
                KpiTrend.of(totalSegmentsNow, totalSegmentsBefore));

        kpis.setActiveSegmentsTrend(
                KpiTrend.of(activeSegmentsNow, activeSegmentsBefore));

        kpis.setTotalCustomersTrend(
                KpiTrend.of(totalCustomersNow, customersBefore));

        kpis.setAvgSegmentSizeTrend(
                KpiTrend.of(avgSegmentSizeNow, avgSegmentSizeBefore));

        // Campaign send-date history is not available here -> no trend.
        kpis.setCampaignsSentTrend(null);

        kpis.setComparisonLabel(COMPARISON_LABEL);

        return kpis;
    }

    private double valueOf(Long value) {
        return value != null ? value : 0.0;
    }
}