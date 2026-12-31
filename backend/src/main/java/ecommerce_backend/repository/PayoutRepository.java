package ecommerce_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.Payout;

public interface PayoutRepository extends JpaRepository<Payout, Long> {

    // Fetch payouts by status (Pending / Processing / Completed / Failed) — powers status filter tabs
    List<Payout> findByStatus(String status);

    // Fetch payouts linked to a specific order (useful if you ever want "show payout for order X")
    List<Payout> findByOrderId(Long orderId);
}