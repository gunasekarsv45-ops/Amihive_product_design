package ecommerce_backend.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.PurchaseOrder;

public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {

    List<PurchaseOrder> findByProductIdOrderByCreatedAtDesc(Long productId);

    // Used by the inventory KPI trend (purchase orders in the last 7 days)
    List<PurchaseOrder> findByCreatedAtAfter(LocalDateTime since);
}