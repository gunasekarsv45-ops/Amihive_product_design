package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import ecommerce_backend.dto.CustomerKpiResponse;
import ecommerce_backend.dto.KpiTrend;
import ecommerce_backend.entity.Order;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.OrderRepository;
import ecommerce_backend.repository.UserRepository;

/**
 * Adds "vs last 7 days" trend values to the customer KPI response.
 *
 * Every trend compares the metric's value NOW with its value 7 days ago.
 * Current values already calculated by UserService are NOT changed.
 */
@Service
public class CustomerKpiTrendService {

    private static final String COMPARISON_LABEL = "vs last 7 days";

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    public CustomerKpiTrendService(
            UserRepository userRepository,
            OrderRepository orderRepository) {

        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
    }

    public CustomerKpiResponse applyTrends(CustomerKpiResponse kpis) {

        if (kpis == null) {
            return null;
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime cutoff = now.minusDays(7);

        List<User> customersNow =
                userRepository.findByRole("USER")
                        .stream()
                        .filter(u -> !Boolean.TRUE.equals(u.getIsDeleted()))
                        .collect(Collectors.toList());

        List<User> customersBefore =
                customersNow.stream()
                        .filter(u -> existedAt(u, cutoff))
                        .collect(Collectors.toList());

        // ---------------- total customers ----------------

        long totalNow = customersNow.size();
        long totalBefore = customersBefore.size();

        // ---------------- active customers ----------------
        // Block history is not stored, so current blocked flag is used.

        long activeNow =
                customersNow.stream()
                        .filter(u -> !Boolean.TRUE.equals(u.getIsBlocked()))
                        .count();

        long activeBefore =
                customersBefore.stream()
                        .filter(u -> !Boolean.TRUE.equals(u.getIsBlocked()))
                        .count();

        // ---------------- new customers (last 30 days window) ----------------

        LocalDateTime windowNowStart = now.minusDays(30);
        LocalDateTime windowBeforeStart = cutoff.minusDays(30);

        long newNow =
                customersNow.stream()
                        .filter(u -> u.getCreatedAt() != null
                                && u.getCreatedAt().isAfter(windowNowStart))
                        .count();

        long newBefore =
                customersNow.stream()
                        .filter(u -> u.getCreatedAt() != null
                                && u.getCreatedAt().isAfter(windowBeforeStart)
                                && !u.getCreatedAt().isAfter(cutoff))
                        .count();

        // ---------------- average customer spend ----------------

        Set<Long> idsNow = new HashSet<>();
        for (User u : customersNow) {
            idsNow.add(u.getId());
        }

        Set<Long> idsBefore = new HashSet<>();
        for (User u : customersBefore) {
            idsBefore.add(u.getId());
        }

        double spendNow = 0.0;
        double spendBefore = 0.0;

        for (Order order : orderRepository.findAll()) {

            if (order.getUser() == null || order.getUser().getId() == null) {
                continue;
            }

            Long userId = order.getUser().getId();

            double amount =
                    order.getTotalAmount() != null
                            ? order.getTotalAmount()
                            : 0.0;

            if (idsNow.contains(userId)) {
                spendNow += amount;
            }

            boolean orderedBeforeCutoff =
                    order.getOrderDate() == null
                            || !order.getOrderDate().isAfter(cutoff);

            if (idsBefore.contains(userId) && orderedBeforeCutoff) {
                spendBefore += amount;
            }
        }

        double avgNow = totalNow > 0 ? spendNow / totalNow : 0.0;
        double avgBefore = totalBefore > 0 ? spendBefore / totalBefore : 0.0;

        // ---------------- apply ----------------

        kpis.setTotalCustomersTrend(KpiTrend.of(totalNow, totalBefore));
        kpis.setActiveCustomersTrend(KpiTrend.of(activeNow, activeBefore));
        kpis.setNewCustomersTrend(KpiTrend.of(newNow, newBefore));
        kpis.setAvgCustomerSpendTrend(KpiTrend.of(avgNow, avgBefore));

        // Support ticket history is not available here -> no trend.
        kpis.setOpenSupportTicketsTrend(null);

        kpis.setComparisonLabel(COMPARISON_LABEL);

        return kpis;
    }

    private boolean existedAt(User user, LocalDateTime cutoff) {

        return user.getCreatedAt() == null
                || !user.getCreatedAt().isAfter(cutoff);
    }
}