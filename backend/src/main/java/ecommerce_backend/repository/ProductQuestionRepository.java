package ecommerce_backend.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import ecommerce_backend.entity.ProductQuestion;

@Repository
public interface ProductQuestionRepository extends
        JpaRepository<ProductQuestion, Long>,
        JpaSpecificationExecutor<ProductQuestion> {

    // Product page: answered questions only
    Page<ProductQuestion> findByProductIdAndStatusOrderByAnsweredAtDesc(
            Long productId,
            String status,
            Pageable pageable);

    // "My questions" list
    List<ProductQuestion> findByUserIdOrderByCreatedAtDesc(Long userId);

    // Spam guards
    boolean existsByUserIdAndProductIdAndQuestionIgnoreCase(
            Long userId,
            Long productId,
            String question);

    long countByUserIdAndCreatedAtAfter(
            Long userId,
            LocalDateTime after);

    // Admin KPIs
    long countByStatus(String status);
}