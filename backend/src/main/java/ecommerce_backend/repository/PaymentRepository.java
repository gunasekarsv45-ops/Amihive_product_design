package ecommerce_backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import ecommerce_backend.entity.Payment;

public interface PaymentRepository
        extends JpaRepository<Payment, Long>,
                JpaSpecificationExecutor<Payment> {

    // =========================================================
    // BASIC QUERIES
    // =========================================================

    List<Payment> findAllByOrderByCreatedAtDesc();

    List<Payment> findByStatusOrderByCreatedAtDesc(
            String status);

    List<Payment> findByPaymentMethodOrderByCreatedAtDesc(
            String paymentMethod);

    List<Payment> findByGatewayOrderByCreatedAtDesc(
            String gateway);

    List<Payment> findByOrderIdOrderByCreatedAtDesc(
            Long orderId);

    List<Payment> findByUserIdOrderByCreatedAtDesc(
            Long userId);

    Optional<Payment> findByTransactionReference(
            String transactionReference);

    Optional<Payment> findFirstByOrderIdAndStatus(
            Long orderId,
            String status);

    // =========================================================
    // KPI QUERIES
    
    // =========================================================

    @Query("""
        SELECT COALESCE(SUM(p.amount), 0)
        FROM Payment p
        WHERE p.status = 'SUCCESS'
    """)
    Double getSuccessfulPaymentAmount();

    @Query("""
        SELECT COUNT(p)
        FROM Payment p
        WHERE p.status = 'SUCCESS'
    """)
    Long countSuccessfulPayments();

    @Query("""
        SELECT COUNT(p)
        FROM Payment p
        WHERE p.status = 'REFUNDED'
    """)
    Long countRefundedPayments();

    @Query("""
        SELECT COALESCE(SUM(p.refundAmount), 0)
        FROM Payment p
        WHERE p.status = 'REFUNDED'
    """)
    Double getTotalRefundAmount();

    @Query("""
        SELECT COALESCE(SUM(p.commissionAmount), 0)
        FROM Payment p
        WHERE p.status = 'SUCCESS'
    """)
    Double getTotalCommission();

    @Query("""
        SELECT COUNT(p)
        FROM Payment p
    """)
    Long countAllPayments();

    @Query("""
        SELECT COUNT(p)
        FROM Payment p
        WHERE p.status = 'FAILED'
    """)
    Long countFailedPayments();
}

