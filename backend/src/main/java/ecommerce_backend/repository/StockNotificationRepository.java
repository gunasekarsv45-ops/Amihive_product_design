package ecommerce_backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import ecommerce_backend.entity.StockNotification;

@Repository
public interface StockNotificationRepository extends JpaRepository<StockNotification, Long> {

    Optional<StockNotification> findByProductIdAndUserId(Long productId, Long userId);

    // people still waiting for one product
    List<StockNotification> findByProductIdAndNotifiedFalse(Long productId);

    // "My alerts"
    List<StockNotification> findByUserIdAndNotifiedFalseOrderByCreatedAtDesc(Long userId);

    // products that have at least one waiting customer (used by the restock job)
    @Query("SELECT DISTINCT s.product.id FROM StockNotification s WHERE s.notified = false")
    List<Long> findProductIdsWithWaiting();

    // admin demand: [productId, waitingCount, notifiedCount]
    @Query("""
            SELECT s.product.id,
                   SUM(CASE WHEN s.notified = false THEN 1 ELSE 0 END),
                   SUM(CASE WHEN s.notified = true THEN 1 ELSE 0 END)
            FROM StockNotification s
            GROUP BY s.product.id
            """)
    List<Object[]> demandByProduct();
}