package ecommerce_backend.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import ecommerce_backend.entity.Offer;
import ecommerce_backend.entity.Product;

public interface OfferRepository extends JpaRepository<Offer, Long> {

    List<Offer> findByProduct(Product product);

    @Query("""
        SELECT o
        FROM Offer o
        WHERE o.paused = false
        AND o.startDate <= :now
        AND o.endDate >= :now
        """)
    List<Offer> findActiveOffers(@Param("now") LocalDateTime now);

    // Coupons a customer can use right now (profile page coupon count)
    @Query("""
        SELECT COUNT(o)
        FROM Offer o
        WHERE o.paused = false
        AND o.couponCode IS NOT NULL
        AND o.startDate <= :now
        AND o.endDate >= :now
        AND (o.usageLimit IS NULL OR o.usageCount < o.usageLimit)
        """)
    long countAvailableCoupons(@Param("now") LocalDateTime now);

    Optional<Offer> findByCouponCodeIgnoreCase(String couponCode);

    List<Offer> findByTitleContainingIgnoreCaseOrCouponCodeContainingIgnoreCase(
            String title,
            String couponCode
    );
}