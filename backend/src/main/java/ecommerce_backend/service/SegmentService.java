package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.SegmentAnalyticsResponse;
import ecommerce_backend.dto.SegmentKpiResponse;
import ecommerce_backend.dto.SegmentOverviewResponse;
import ecommerce_backend.dto.SegmentRequest;
import ecommerce_backend.dto.SegmentResponse;
import ecommerce_backend.dto.TopPerformingSegmentResponse;
import ecommerce_backend.entity.Order;
import ecommerce_backend.entity.Segment;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.OrderRepository;
import ecommerce_backend.repository.SegmentActivityRepository;
import ecommerce_backend.repository.SegmentCampaignRepository;
import ecommerce_backend.repository.SegmentRepository;
import ecommerce_backend.repository.UserRepository;

@Service
public class SegmentService {

    private final SegmentRepository segmentRepository;
    private final SegmentActivityRepository segmentActivityRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final SegmentCampaignRepository campaignRepository;
    private final SegmentActivityService activityService;

    public SegmentService(
            SegmentRepository segmentRepository,
            SegmentActivityRepository segmentActivityRepository,
            UserRepository userRepository,
            OrderRepository orderRepository,
            SegmentCampaignRepository campaignRepository,
            SegmentActivityService activityService) {

        this.segmentRepository = segmentRepository;
        this.segmentActivityRepository = segmentActivityRepository;
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.campaignRepository = campaignRepository;
        this.activityService = activityService;
    }

    // =========================================================
    // SYSTEM SEGMENTS
    // =========================================================

    public List<SegmentResponse> getSystemSegments() {

        List<User> customers = getCustomers();
        List<Order> orders = orderRepository.findAll();

        List<SegmentResponse> result = new ArrayList<>();

        long newCount = 0;
        long repeatCount = 0;
        long inactiveCount = 0;

        for (User customer : customers) {

            long orderCount = countOrders(customer, orders);

            boolean blocked =
                    Boolean.TRUE.equals(customer.getIsBlocked());

            if (blocked || orderCount == 0) {
                inactiveCount++;
            } else if (orderCount >= 2) {
                repeatCount++;
            } else {
                newCount++;
            }
        }

        result.add(createSystemSegment(
                "New Customers",
                "Customers with 0-1 orders",
                "orders < 2",
                newCount,
                "new"
        ));

        result.add(createSystemSegment(
                "Repeat Customers",
                "Customers with 2 or more orders",
                "orders >= 2",
                repeatCount,
                "repeat"
        ));

        result.add(createSystemSegment(
                "Inactive Customers",
                "Blocked or customers with zero orders",
                "blocked OR orders = 0",
                inactiveCount,
                "inactive"
        ));

        return result;
    }

    private SegmentResponse createSystemSegment(
            String name,
            String description,
            String criteria,
            long count,
            String icon) {

        SegmentResponse response = new SegmentResponse();

        LocalDateTime now = LocalDateTime.now();

        response.setId(null);
        response.setName(name);
        response.setDescription(description);
        response.setType("SYSTEM");
        response.setStatus("ACTIVE");
        response.setCriteria(criteria);
        response.setCustomerCount(count);
        response.setIcon(icon);
        response.setCreatedAt(now);
        response.setUpdatedAt(now);

        return response;
    }

    // =========================================================
    // CREATE
    // =========================================================

    public SegmentResponse createSegment(
            SegmentRequest request,
            String performedBy) {

        validateCreateRequest(request);

        Segment segment = new Segment();

        segment.setName(request.getName().trim());
        segment.setDescription(request.getDescription());
        segment.setCriteria(request.getCriteria());
        segment.setType("CUSTOM");

        segment.setStatus(
                request.getStatus() != null &&
                        !request.getStatus().isBlank()
                        ? request.getStatus().toUpperCase()
                        : "ACTIVE"
        );

        segment.setEstimatedCustomers(
                request.getEstimatedCustomers() != null
                        ? request.getEstimatedCustomers()
                        : 0L
        );

        segment.setIcon(
                request.getIcon() != null &&
                        !request.getIcon().isBlank()
                        ? request.getIcon()
                        : "vip"
        );

        LocalDateTime now = LocalDateTime.now();

        segment.setCreatedAt(now);
        segment.setUpdatedAt(now);

        Segment saved = segmentRepository.save(segment);

        activityService.log(
                saved.getId(),
                saved.getName(),
                "CREATED",
                "Segment created",
                performedBy
        );

        return mapToResponse(saved);
    }

    // =========================================================
    // GET CUSTOM
    // =========================================================

    public List<SegmentResponse> getAllCustomSegments() {

        return segmentRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public Optional<SegmentResponse> getCustomSegmentById(Long id) {

        return segmentRepository.findById(id)
                .map(this::mapToResponse);
    }

    // =========================================================
    // UPDATE
    // =========================================================

    public Optional<SegmentResponse> updateSegment(
            Long id,
            SegmentRequest request,
            String performedBy) {

        if (request == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Request body is required"
            );
        }

        if (request.getEstimatedCustomers() != null &&
                request.getEstimatedCustomers() < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Estimated customers cannot be negative"
            );
        }

        return segmentRepository.findById(id)
                .map(segment -> {

                    if ("SYSTEM".equalsIgnoreCase(
                            segment.getType())) {

                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "System segments cannot be modified"
                        );
                    }

                    if (request.getName() != null &&
                            !request.getName().isBlank()) {

                        segment.setName(
                                request.getName().trim());
                    }

                    if (request.getDescription() != null) {
                        segment.setDescription(
                                request.getDescription());
                    }

                    if (request.getCriteria() != null) {
                        segment.setCriteria(
                                request.getCriteria());
                    }

                    if (request.getStatus() != null) {

                        String status =
                                request.getStatus().toUpperCase();

                        if (!"ACTIVE".equals(status) &&
                                !"INACTIVE".equals(status)) {

                            throw new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "Status must be ACTIVE or INACTIVE"
                            );
                        }

                        segment.setStatus(status);
                    }

                    if (request.getEstimatedCustomers() != null) {
                        segment.setEstimatedCustomers(
                                request.getEstimatedCustomers());
                    }

                    if (request.getIcon() != null &&
                            !request.getIcon().isBlank()) {

                        segment.setIcon(request.getIcon());
                    }

                    segment.setUpdatedAt(
                            LocalDateTime.now());

                    Segment updated =
                            segmentRepository.save(segment);

                    activityService.log(
                            updated.getId(),
                            updated.getName(),
                            "UPDATED",
                            "Segment configuration updated",
                            performedBy
                    );

                    return mapToResponse(updated);
                });
    }

    // =========================================================
    // STATUS
    // =========================================================

    public Optional<SegmentResponse> updateSegmentStatus(
            Long id,
            String status,
            String performedBy) {

        if (status == null ||
                (!"ACTIVE".equalsIgnoreCase(status) &&
                        !"INACTIVE".equalsIgnoreCase(status))) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status must be ACTIVE or INACTIVE"
            );
        }

        return segmentRepository.findById(id)
                .map(segment -> {

                    if ("SYSTEM".equalsIgnoreCase(
                            segment.getType())) {

                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "System segment status cannot be changed"
                        );
                    }

                    segment.setStatus(
                            status.toUpperCase());

                    segment.setUpdatedAt(
                            LocalDateTime.now());

                    Segment updated =
                            segmentRepository.save(segment);

                    activityService.log(
                            updated.getId(),
                            updated.getName(),
                            "STATUS_CHANGED",
                            "Segment status changed to "
                                    + updated.getStatus(),
                            performedBy
                    );

                    return mapToResponse(updated);
                });
    }

    // =========================================================
    // DELETE
    // =========================================================

    @Transactional
    public boolean deleteSegment(
            Long id,
            String performedBy) {

        Optional<Segment> optional =
                segmentRepository.findById(id);

        if (optional.isEmpty()) {
            return false;
        }

        Segment segment = optional.get();

        if ("SYSTEM".equalsIgnoreCase(
                segment.getType())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "System segments cannot be deleted"
            );
        }

        /*
         * SegmentActivity contains a foreign key reference
         * to Segment.
         *
         * Therefore activity records must be deleted first.
         */
        segmentActivityRepository.deleteBySegmentId(id);

        /*
         * Now the segment can safely be deleted.
         */
        segmentRepository.delete(segment);

        return true;
    }

    // =========================================================
    // SEARCH
    // =========================================================

    public List<SegmentResponse> searchSegments(
            String keyword) {

        if (keyword == null ||
                keyword.isBlank()) {

            return getAllSegmentsWithShare(null);
        }

        String normalized =
                keyword.trim().toLowerCase();

        List<SegmentResponse> all =
                getAllSegmentsWithShare(null);

        return all.stream()
                .filter(s ->
                        (s.getName() != null &&
                                s.getName()
                                        .toLowerCase()
                                        .contains(normalized))
                        ||
                        (s.getDescription() != null &&
                                s.getDescription()
                                        .toLowerCase()
                                        .contains(normalized)))
                .collect(Collectors.toList());
    }

    // =========================================================
    // COMBINED
    // =========================================================

    public List<SegmentResponse> getAllSegmentsWithShare(
            String typeFilter) {

        List<SegmentResponse> combined =
                new ArrayList<>();

        boolean includeSystem =
                typeFilter == null ||
                typeFilter.isBlank() ||
                "ALL".equalsIgnoreCase(typeFilter) ||
                "SYSTEM".equalsIgnoreCase(typeFilter);

        boolean includeCustom =
                typeFilter == null ||
                typeFilter.isBlank() ||
                "ALL".equalsIgnoreCase(typeFilter) ||
                "CUSTOM".equalsIgnoreCase(typeFilter);

        if (includeSystem) {
            combined.addAll(getSystemSegments());
        }

        if (includeCustom) {
            combined.addAll(getAllCustomSegments());
        }

        long totalCustomers =
                combined.stream()
                        .mapToLong(s ->
                                s.getCustomerCount() != null
                                        ? s.getCustomerCount()
                                        : 0L)
                        .sum();

        for (SegmentResponse segment : combined) {

            long count =
                    segment.getCustomerCount() != null
                            ? segment.getCustomerCount()
                            : 0L;

            segment.setShare(
                    totalCustomers > 0
                            ? count * 100.0 /
                                    totalCustomers
                            : 0.0
            );

            applyAnalytics(segment);
        }

        return combined;
    }

    // =========================================================
    // KPI
    // =========================================================

    public SegmentKpiResponse getSegmentKpis() {

        List<SegmentResponse> all =
                getAllSegmentsWithShare(null);

        long totalSegments =
                all.size();

        long activeSegments =
                all.stream()
                        .filter(s ->
                                "ACTIVE".equalsIgnoreCase(
                                        s.getStatus()))
                        .count();

        long totalCustomers =
                getCustomers().size();

        double avgSegmentSize =
                totalSegments > 0
                        ? all.stream()
                                .mapToLong(s ->
                                        s.getCustomerCount() != null
                                                ? s.getCustomerCount()
                                                : 0L)
                                .sum()
                                / (double) totalSegments
                        : 0.0;

        long campaignsSent =
                campaignRepository
                        .countByStatus("SENT");

        return new SegmentKpiResponse(
                totalSegments,
                activeSegments,
                totalCustomers,
                avgSegmentSize,
                campaignsSent
        );
    }

    // =========================================================
    // OVERVIEW
    // =========================================================

    public SegmentOverviewResponse getOverview() {

        List<SegmentResponse> all =
                getAllSegmentsWithShare(null);

        List<SegmentAnalyticsResponse> analytics =
                all.stream()
                        .map(this::toAnalytics)
                        .collect(Collectors.toList());

        double averageShare =
                analytics.isEmpty()
                        ? 0.0
                        : analytics.stream()
                                .mapToDouble(
                                        a -> a.getShare() != null
                                                ? a.getShare()
                                                : 0.0)
                                .average()
                                .orElse(0.0);

        return new SegmentOverviewResponse(
                (long) all.size(),
                (long) getCustomers().size(),
                averageShare,
                analytics
        );
    }

    // =========================================================
    // TOP PERFORMING
    // =========================================================

    public List<TopPerformingSegmentResponse>
    getTopPerformingSegments() {

        List<SegmentResponse> all =
                getAllSegmentsWithShare(null);

        List<SegmentResponse> sorted =
                all.stream()
                        .sorted(
                                Comparator
                                        .comparing(
                                                (SegmentResponse s) ->
                                                        safeDouble(
                                                                s.getRevenue()))
                                        .reversed()
                                        .thenComparing(
                                                s -> safeDouble(
                                                        s.getGrowthPercentage()),
                                                Comparator.reverseOrder())
                                        .thenComparing(
                                                s -> safeDouble(
                                                        s.getOpenRate()),
                                                Comparator.reverseOrder())
                        )
                        .collect(Collectors.toList());

        List<TopPerformingSegmentResponse> result =
                new ArrayList<>();

        int rank = 1;

        for (SegmentResponse segment : sorted) {

            result.add(
                    new TopPerformingSegmentResponse(
                            rank++,
                            segment.getId(),
                            segment.getName(),
                            segment.getCustomerCount(),
                            safeDouble(
                                    segment.getOpenRate()),
                            safeDouble(
                                    segment.getRevenue()),
                            safeDouble(
                                    segment.getGrowthPercentage()),
                            segment.getCampaignsSent() != null
                                    ? segment.getCampaignsSent()
                                    : 0L
                    )
            );
        }

        return result;
    }

    // =========================================================
    // ANALYTICS
    // =========================================================

    private void applyAnalytics(
            SegmentResponse response) {

        Long customerCount =
                response.getCustomerCount() != null
                        ? response.getCustomerCount()
                        : 0L;

        double revenue =
                calculateRevenue(response);

        double previousRevenue =
                calculatePreviousPeriodRevenue(response);

        double growth =
                calculateGrowth(
                        previousRevenue,
                        revenue
                );

        long campaigns = 0;

        if (response.getId() != null) {

            campaigns =
                    campaignRepository
                            .findBySegmentId(
                                    response.getId())
                            .stream()
                            .filter(c ->
                                    "SENT".equalsIgnoreCase(
                                            c.getStatus()))
                            .count();
        }

        long sent = 0;
        long opened = 0;

        if (response.getId() != null) {

            var campaignsList =
                    campaignRepository
                            .findBySegmentId(
                                    response.getId());

            for (var campaign : campaignsList) {

                if ("SENT".equalsIgnoreCase(
                        campaign.getStatus())) {

                    sent += campaign.getSentCount() != null
                            ? campaign.getSentCount()
                            : 0;

                    opened += campaign.getOpenedCount() != null
                            ? campaign.getOpenedCount()
                            : 0;
                }
            }
        }

        double openRate =
                sent > 0
                        ? opened * 100.0 / sent
                        : 0.0;

        response.setRevenue(revenue);
        response.setGrowthPercentage(growth);
        response.setCampaignsSent(campaigns);
        response.setOpenRate(openRate);

        if (response.getCustomerCount() == null) {
            response.setCustomerCount(
                    customerCount);
        }
    }

    // =========================================================
    // REVENUE
    // =========================================================

    private double calculateRevenue(
            SegmentResponse segment) {

        Set<Long> matchingUsers =
                getMatchingCustomerIds(segment);

        if (matchingUsers.isEmpty()) {
            return 0.0;
        }

        return orderRepository.findAll()
                .stream()
                .filter(order ->
                        order.getUser() != null &&
                                order.getUser().getId() != null &&
                                matchingUsers.contains(
                                        order.getUser().getId()))
                .mapToDouble(order ->
                        order.getTotalAmount() != null
                                ? order.getTotalAmount()
                                : 0.0)
                .sum();
    }

    // =========================================================
    // PREVIOUS PERIOD REVENUE
    // =========================================================

    private double calculatePreviousPeriodRevenue(
            SegmentResponse segment) {

        Set<Long> matchingUsers =
                getMatchingCustomerIds(segment);

        if (matchingUsers.isEmpty()) {
            return 0.0;
        }

        LocalDateTime now =
                LocalDateTime.now();

        LocalDateTime currentStart =
                now.minusDays(30);

        LocalDateTime previousStart =
                now.minusDays(60);

        return orderRepository.findAll()
                .stream()
                .filter(order ->
                        order.getUser() != null &&
                                order.getUser().getId() != null &&
                                matchingUsers.contains(
                                        order.getUser().getId()))
                .filter(order ->
                        order.getOrderDate() != null &&
                                order.getOrderDate()
                                        .isAfter(previousStart) &&
                                order.getOrderDate()
                                        .isBefore(currentStart))
                .mapToDouble(order ->
                        order.getTotalAmount() != null
                                ? order.getTotalAmount()
                                : 0.0)
                .sum();
    }

    // =========================================================
    // GROWTH
    // =========================================================

    private double calculateGrowth(
            double previous,
            double current) {

        if (previous == 0) {
            return current > 0
                    ? 100.0
                    : 0.0;
        }

        return ((current - previous) / previous)
                * 100.0;
    }

    // =========================================================
    // CUSTOMER MATCHING
    // =========================================================

    private Set<Long> getMatchingCustomerIds(
            SegmentResponse segment) {

        Set<Long> ids =
                new HashSet<>();

        List<User> customers =
                getCustomers();

        List<Order> orders =
                orderRepository.findAll();

        for (User customer : customers) {

            if (matchesSegment(
                    segment,
                    customer,
                    orders)) {

                ids.add(customer.getId());
            }
        }

        return ids;
    }

    private boolean matchesSegment(
            SegmentResponse segment,
            User customer,
            List<Order> orders) {

        if ("SYSTEM".equalsIgnoreCase(
                segment.getType())) {

            long count =
                    countOrders(
                            customer,
                            orders);

            if ("New Customers".equalsIgnoreCase(
                    segment.getName())) {

                return count < 2;
            }

            if ("Repeat Customers".equalsIgnoreCase(
                    segment.getName())) {

                return count >= 2;
            }

            if ("Inactive Customers".equalsIgnoreCase(
                    segment.getName())) {

                return Boolean.TRUE.equals(
                        customer.getIsBlocked())
                        || count == 0;
            }
        }

        String criteria =
                segment.getCriteria();

        if (criteria == null ||
                criteria.isBlank()) {

            return false;
        }

        return evaluateCriteria(
                criteria,
                customer,
                orders
        );
    }

    // =========================================================
    // CRITERIA EVALUATION
    // =========================================================

    private boolean evaluateCriteria(
            String criteria,
            User customer,
            List<Order> orders) {

        String normalized =
                criteria.trim().toLowerCase();

        if (normalized.contains(" or ")) {

            String[] parts =
                    normalized.split(
                            "\\s+or\\s+");

            for (String part : parts) {

                if (evaluateCriteria(
                        part,
                        customer,
                        orders)) {

                    return true;
                }
            }

            return false;
        }

        if (normalized.contains(" and ")) {

            String[] parts =
                    normalized.split(
                            "\\s+and\\s+");

            for (String part : parts) {

                if (!evaluateCriteria(
                        part,
                        customer,
                        orders)) {

                    return false;
                }
            }

            return true;
        }

        long orderCount =
                countOrders(
                        customer,
                        orders);

        double totalSpend =
                orders.stream()
                        .filter(o ->
                                o.getUser() != null &&
                                        customer.getId().equals(
                                                o.getUser().getId()))
                        .mapToDouble(o ->
                                o.getTotalAmount() != null
                                        ? o.getTotalAmount()
                                        : 0.0)
                        .sum();

        if (normalized.contains("blocked")) {

            return Boolean.TRUE.equals(
                    customer.getIsBlocked());
        }

        if (normalized.contains("orders")) {

            Matcher matcher =
                    Pattern.compile(
                            "orders\\s*(>=|<=|>|<|=)\\s*(\\d+)")
                            .matcher(normalized);

            if (matcher.find()) {

                String operator =
                        matcher.group(1);

                long value =
                        Long.parseLong(
                                matcher.group(2));

                return compareLong(
                        orderCount,
                        operator,
                        value
                );
            }
        }

        if (normalized.contains("total spend") ||
                normalized.contains("spend")) {

            Matcher matcher =
                    Pattern.compile(
                            "(?:total\\s*)?spend\\s*(>=|<=|>|<|=)\\s*₹?\\s*([0-9]+(?:\\.[0-9]+)?)")
                            .matcher(normalized);

            if (matcher.find()) {

                String operator =
                        matcher.group(1);

                double value =
                        Double.parseDouble(
                                matcher.group(2));

                return compareDouble(
                        totalSpend,
                        operator,
                        value
                );
            }
        }

        if (normalized.contains("no order") ||
                normalized.contains("inactive")) {

            Matcher matcher =
                    Pattern.compile(
                            "(\\d+)\\s*days")
                            .matcher(normalized);

            if (matcher.find()) {

                long days =
                        Long.parseLong(
                                matcher.group(1));

                LocalDateTime cutoff =
                        LocalDateTime.now()
                                .minusDays(days);

                return orders.stream()
                        .filter(o ->
                                o.getUser() != null &&
                                        customer.getId().equals(
                                                o.getUser().getId()))
                        .noneMatch(o ->
                                o.getOrderDate() != null &&
                                        o.getOrderDate()
                                                .isAfter(cutoff));
            }
        }

        return false;
    }

    // =========================================================
    // COMPARISON
    // =========================================================

    private boolean compareLong(
            long actual,
            String operator,
            long expected) {

        return switch (operator) {
            case ">" -> actual > expected;
            case ">=" -> actual >= expected;
            case "<" -> actual < expected;
            case "<=" -> actual <= expected;
            case "=" -> actual == expected;
            default -> false;
        };
    }

    private boolean compareDouble(
            double actual,
            String operator,
            double expected) {

        return switch (operator) {
            case ">" -> actual > expected;
            case ">=" -> actual >= expected;
            case "<" -> actual < expected;
            case "<=" -> actual <= expected;
            case "=" -> actual == expected;
            default -> false;
        };
    }

    // =========================================================
    // ORDER COUNT
    // =========================================================

    private long countOrders(
            User customer,
            List<Order> orders) {

        return orders.stream()
                .filter(o ->
                        o.getUser() != null &&
                                o.getUser().getId() != null &&
                                o.getUser().getId().equals(
                                        customer.getId()))
                .count();
    }

    // =========================================================
    // CUSTOMERS
    // =========================================================

    private List<User> getCustomers() {

        return userRepository.findByRole("USER")
                .stream()
                .filter(u ->
                        !Boolean.TRUE.equals(
                                u.getIsDeleted()))
                .collect(Collectors.toList());
    }

    // =========================================================
    // PAGINATION
    // =========================================================

    public List<SegmentResponse> getPaginatedSegments(
            String keyword,
            String type,
            String status,
            int page,
            int size) {

        if (page < 0) {
            page = 0;
        }

        if (size <= 0) {
            size = 10;
        }

        List<SegmentResponse> data =
                getAllSegmentsWithShare(type);

        if (status != null &&
                !status.isBlank() &&
                !"ALL".equalsIgnoreCase(status)) {

            data = data.stream()
                    .filter(s ->
                            status.equalsIgnoreCase(
                                    s.getStatus()))
                    .collect(Collectors.toList());
        }

        if (keyword != null &&
                !keyword.isBlank()) {

            String search =
                    keyword.trim().toLowerCase();

            data = data.stream()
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
                    .collect(Collectors.toList());
        }

        int from =
                page * size;

        if (from >= data.size()) {
            return new ArrayList<>();
        }

        int to =
                Math.min(
                        from + size,
                        data.size());

        return new ArrayList<>(
                data.subList(from, to)
        );
    }

    // =========================================================
    // FILTERED COUNT
    // =========================================================

    public long getFilteredSegmentCount(
            String keyword,
            String type,
            String status) {

        List<SegmentResponse> data =
                getAllSegmentsWithShare(type);

        if (status != null &&
                !status.isBlank() &&
                !"ALL".equalsIgnoreCase(status)) {

            data = data.stream()
                    .filter(s ->
                            status.equalsIgnoreCase(
                                    s.getStatus()))
                    .collect(Collectors.toList());
        }

        if (keyword != null &&
                !keyword.isBlank()) {

            String search =
                    keyword.trim().toLowerCase();

            data = data.stream()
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
                    .collect(Collectors.toList());
        }

        return data.size();
    }

    // =========================================================
    // MAPPING
    // =========================================================

    private SegmentResponse mapToResponse(
            Segment segment) {

        return new SegmentResponse(
                segment.getId(),
                segment.getName(),
                segment.getDescription(),
                segment.getType(),
                segment.getStatus(),
                segment.getCriteria(),
                segment.getEstimatedCustomers(),
                null,
                segment.getIcon(),
                segment.getCreatedAt(),
                segment.getUpdatedAt()
        );
    }

    // =========================================================
    // ANALYTICS MAPPING
    // =========================================================

    private SegmentAnalyticsResponse toAnalytics(
            SegmentResponse segment) {

        return new SegmentAnalyticsResponse(
                segment.getId(),
                segment.getName(),
                segment.getCustomerCount(),
                segment.getShare(),
                safeDouble(segment.getRevenue()),
                safeDouble(segment.getOpenRate()),
                safeDouble(
                        segment.getGrowthPercentage()),
                segment.getCampaignsSent() != null
                        ? segment.getCampaignsSent()
                        : 0L
        );
    }

    // =========================================================
    // VALIDATION
    // =========================================================

    private void validateCreateRequest(
            SegmentRequest request) {

        if (request == null ||
                request.getName() == null ||
                request.getName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Segment name is required"
            );
        }

        if (request.getEstimatedCustomers() != null &&
                request.getEstimatedCustomers() < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Estimated customers cannot be negative"
            );
        }
    }

    // =========================================================
    // SAFE DOUBLE
    // =========================================================

    private double safeDouble(
            Double value) {

        return value != null
                ? value
                : 0.0;
    }
}

