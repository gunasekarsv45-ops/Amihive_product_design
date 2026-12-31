package ecommerce_backend.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Repository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

@Repository
public class AnalyticsRepository {

    @PersistenceContext
    private EntityManager entityManager;

    // =========================================================
    // REVENUE
    // =========================================================

    public Double getRevenue(
            LocalDateTime start,
            LocalDateTime end,
            List<String> excludedStatuses) {

        Object result =
                entityManager.createQuery(
                        "SELECT COALESCE(SUM(o.totalAmount), 0) " +
                        "FROM Order o " +
                        "WHERE o.orderDate >= :start " +
                        "AND o.orderDate < :end " +
                        "AND (o.status IS NULL OR " +
                        "UPPER(o.status) NOT IN :statuses)"
                )
                .setParameter("start", start)
                .setParameter("end", end)
                .setParameter("statuses", excludedStatuses)
                .getSingleResult();

        return ((Number) result).doubleValue();
    }

    // =========================================================
    // ORDER COUNT
    // =========================================================

    public Long getOrderCount(
            LocalDateTime start,
            LocalDateTime end,
            List<String> excludedStatuses) {

        Object result =
                entityManager.createQuery(
                        "SELECT COUNT(o) " +
                        "FROM Order o " +
                        "WHERE o.orderDate >= :start " +
                        "AND o.orderDate < :end " +
                        "AND (o.status IS NULL OR " +
                        "UPPER(o.status) NOT IN :statuses)"
                )
                .setParameter("start", start)
                .setParameter("end", end)
                .setParameter("statuses", excludedStatuses)
                .getSingleResult();

        return ((Number) result).longValue();
    }

    // =========================================================
    // CUSTOMERS WHO PLACED ORDERS
    // =========================================================

    public Long getCustomerCount(
            LocalDateTime start,
            LocalDateTime end,
            List<String> excludedStatuses) {

        Object result =
                entityManager.createQuery(
                        "SELECT COUNT(DISTINCT o.user.id) " +
                        "FROM Order o " +
                        "WHERE o.orderDate >= :start " +
                        "AND o.orderDate < :end " +
                        "AND (o.status IS NULL OR " +
                        "UPPER(o.status) NOT IN :statuses)"
                )
                .setParameter("start", start)
                .setParameter("end", end)
                .setParameter("statuses", excludedStatuses)
                .getSingleResult();

        return ((Number) result).longValue();
    }

    // =========================================================
    // NEW CUSTOMERS
    // =========================================================

    public Long getNewCustomerCount(
            LocalDateTime start,
            LocalDateTime end) {

        Object result =
                entityManager.createQuery(
                        "SELECT COUNT(u) " +
                        "FROM User u " +
                        "WHERE u.createdAt >= :start " +
                        "AND u.createdAt < :end " +
                        "AND (u.isDeleted IS NULL OR " +
                        "u.isDeleted = false)"
                )
                .setParameter("start", start)
                .setParameter("end", end)
                .getSingleResult();

        return ((Number) result).longValue();
    }

    // =========================================================
    // REVENUE BY DATE
    // =========================================================

    public List<Object[]> getRevenueByDate(
            LocalDateTime start,
            LocalDateTime end,
            List<String> excludedStatuses) {

        return entityManager.createQuery(
                "SELECT FUNCTION('DATE', o.orderDate), " +
                "COALESCE(SUM(o.totalAmount), 0), " +
                "COUNT(o.id) " +
                "FROM Order o " +
                "WHERE o.orderDate >= :start " +
                "AND o.orderDate < :end " +
                "AND (o.status IS NULL OR " +
                "UPPER(o.status) NOT IN :statuses) " +
                "GROUP BY FUNCTION('DATE', o.orderDate) " +
                "ORDER BY FUNCTION('DATE', o.orderDate)",
                Object[].class
        )
        .setParameter("start", start)
        .setParameter("end", end)
        .setParameter("statuses", excludedStatuses)
        .getResultList();
    }

    // =========================================================
    // SALES BY CATEGORY
    // =========================================================

    public List<Object[]> getSalesByCategory(
            LocalDateTime start,
            LocalDateTime end,
            List<String> excludedStatuses) {

        return entityManager.createQuery(
                "SELECT COALESCE(p.category, 'Uncategorized'), " +
                "COALESCE(SUM(oi.price * oi.quantity), 0) " +
                "FROM OrderItem oi " +
                "JOIN oi.order o " +
                "JOIN oi.product p " +
                "WHERE o.orderDate >= :start " +
                "AND o.orderDate < :end " +
                "AND (o.status IS NULL OR " +
                "UPPER(o.status) NOT IN :statuses) " +
                "GROUP BY p.category " +
                "ORDER BY SUM(oi.price * oi.quantity) DESC",
                Object[].class
        )
        .setParameter("start", start)
        .setParameter("end", end)
        .setParameter("statuses", excludedStatuses)
        .getResultList();
    }

    // =========================================================
    // TOP PRODUCTS
    // =========================================================

    public List<Object[]> getTopProducts(
            LocalDateTime start,
            LocalDateTime end,
            List<String> excludedStatuses) {

        return entityManager.createQuery(
                "SELECT p.id, p.name, " +
                "COALESCE(SUM(oi.quantity), 0), " +
                "COALESCE(SUM(oi.price * oi.quantity), 0) " +
                "FROM OrderItem oi " +
                "JOIN oi.order o " +
                "JOIN oi.product p " +
                "WHERE o.orderDate >= :start " +
                "AND o.orderDate < :end " +
                "AND (o.status IS NULL OR " +
                "UPPER(o.status) NOT IN :statuses) " +
                "GROUP BY p.id, p.name " +
                "ORDER BY SUM(oi.quantity) DESC",
                Object[].class
        )
        .setParameter("start", start)
        .setParameter("end", end)
        .setParameter("statuses", excludedStatuses)
        .setMaxResults(10)
        .getResultList();
    }

    // =========================================================
    // RETURNING CUSTOMERS
    // =========================================================

    public Long getReturningCustomerCount(
            LocalDateTime start,
            LocalDateTime end,
            List<String> excludedStatuses) {

        Object result =
                entityManager.createQuery(
                        "SELECT COUNT(DISTINCT o.user.id) " +
                        "FROM Order o " +
                        "WHERE o.orderDate >= :start " +
                        "AND o.orderDate < :end " +
                        "AND (o.status IS NULL OR " +
                        "UPPER(o.status) NOT IN :statuses) " +
                        "AND EXISTS (" +
                        "SELECT previous.id " +
                        "FROM Order previous " +
                        "WHERE previous.user.id = o.user.id " +
                        "AND previous.orderDate < :start " +
                        "AND (previous.status IS NULL OR " +
                        "UPPER(previous.status) NOT IN :statuses)" +
                        ")"
                )
                .setParameter("start", start)
                .setParameter("end", end)
                .setParameter("statuses", excludedStatuses)
                .getSingleResult();

        return ((Number) result).longValue();
    }

    // =========================================================
    // CUSTOMER LIFETIME VALUE
    // =========================================================

    public Double getCustomerLifetimeValue(
            List<String> excludedStatuses) {

        Object result =
                entityManager.createQuery(
                        "SELECT COALESCE(SUM(o.totalAmount), 0) " +
                        "FROM Order o " +
                        "WHERE (o.status IS NULL OR " +
                        "UPPER(o.status) NOT IN :statuses)"
                )
                .setParameter("statuses", excludedStatuses)
                .getSingleResult();

        Double totalRevenue =
                ((Number) result).doubleValue();

        Object customerResult =
                entityManager.createQuery(
                        "SELECT COUNT(DISTINCT o.user.id) " +
                        "FROM Order o " +
                        "WHERE (o.status IS NULL OR " +
                        "UPPER(o.status) NOT IN :statuses)"
                )
                .setParameter("statuses", excludedStatuses)
                .getSingleResult();

        Long totalCustomers =
                ((Number) customerResult).longValue();

        if (totalCustomers == 0) {
            return 0.0;
        }

        /*
         * This is an average historical revenue per customer.
         *
         * It is still an approximation of CLV because the
         * backend does not have customer retention/churn
         * modelling or expected future purchases.
         */
        return totalRevenue / totalCustomers;
    }

    // =========================================================
    // RECENT ORDERS
    // =========================================================

    public List<Object[]> getRecentOrders(
            LocalDateTime start,
            LocalDateTime end) {

        return entityManager.createQuery(
                "SELECT o.id, u.name, u.email, o.totalAmount, " +
                "o.status, o.orderDate " +
                "FROM Order o " +
                "JOIN o.user u " +
                "WHERE o.orderDate >= :start " +
                "AND o.orderDate < :end " +
                "ORDER BY o.orderDate DESC",
                Object[].class
        )
        .setParameter("start", start)
        .setParameter("end", end)
        .setMaxResults(10)
        .getResultList();
    }

    // =========================================================
    // RETURNS
    // =========================================================

    public Long getReturnCount(
            LocalDateTime start,
            LocalDateTime end) {

        Object result =
                entityManager.createQuery(
                        "SELECT COUNT(r) " +
                        "FROM Return r " +
                        "WHERE r.requestedDate >= :start " +
                        "AND r.requestedDate < :end"
                )
                .setParameter("start", start)
                .setParameter("end", end)
                .getSingleResult();

        return ((Number) result).longValue();
    }
}