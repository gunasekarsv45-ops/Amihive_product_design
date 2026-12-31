package ecommerce_backend.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.StockMovement;

public interface StockMovementRepository extends JpaRepository<StockMovement, Long> {

    List<StockMovement> findByProductIdOrderByCreatedAtDesc(Long productId);

    // Used by the inventory KPI trend (movements in the last 7 days)
    List<StockMovement> findByCreatedAtAfter(LocalDateTime since);
}