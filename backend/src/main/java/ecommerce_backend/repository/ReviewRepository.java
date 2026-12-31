package ecommerce_backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import ecommerce_backend.entity.Review;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByProductIdOrderByCreatedAtDesc(Long productId);

    List<Review> findByProductIdAndStatusOrderByCreatedAtDesc(
        Long productId,
        String status
    );

    boolean existsByUserIdAndProductId(
        Long userId,
        Long productId
    );

    Optional<Review> findByUserIdAndProductId(
        Long userId,
        Long productId
    );

    /*
     * Public average should only use published reviews.
     */
    @Query("""
        SELECT AVG(r.rating)
        FROM Review r
        WHERE r.product.id = :productId
        AND r.status = 'PUBLISHED'
    """)
    Double getAveragePublishedRating(
        @Param("productId") Long productId
    );

    /*
     * Public count should only use published reviews.
     */
    long countByProductIdAndStatus(
        Long productId,
        String status
    );

    List<Review> findByStatus(String status);

    List<Review> findByStatusOrderByCreatedAtDesc(String status);

    /*
     * Used by the admin page for the "Replied" tab.
     */
    List<Review> findByMerchantReplyIsNotNullOrderByCreatedAtDesc();
}