package ecommerce_backend.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import ecommerce_backend.entity.Review;

public interface ReviewStatsRepository extends Repository<Review, Long> {

    /*
     * Each row: [productId, averageRating, reviewCount]
     * Only PUBLISHED reviews are counted.
     */
    @Query("""
            SELECT r.product.id, AVG(r.rating), COUNT(r)
            FROM Review r
            WHERE r.product.id IN :productIds
              AND r.status = 'PUBLISHED'
            GROUP BY r.product.id
            """)
    List<Object[]> findPublishedStats(
            @Param("productIds") Collection<Long> productIds);
}