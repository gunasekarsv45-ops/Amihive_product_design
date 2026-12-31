package ecommerce_backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.User;
import ecommerce_backend.entity.Wishlist;

public interface WishlistRepository extends JpaRepository<Wishlist, Long> {

    List<Wishlist> findByUser(User user);

    List<Wishlist> findByUserIdOrderByIdDesc(Long userId);

    Optional<Wishlist> findByUserAndProduct(User user, Product product);

    Optional<Wishlist> findByUserIdAndProductId(Long userId, Long productId);

    long countByUserId(Long userId);

    void deleteByUserAndProduct(User user, Product product);

    // Needs the unique constraint on (user_id, product_id)
    @Modifying
    @Query(value = """
            INSERT INTO wishlist (user_id, product_id)
            VALUES (:userId, :productId)
            ON CONFLICT (user_id, product_id) DO NOTHING
            """, nativeQuery = true)
    int insertIfAbsent(
            @Param("userId") Long userId,
            @Param("productId") Long productId);

    @Modifying(clearAutomatically = true)
    @Query("DELETE FROM Wishlist w WHERE w.user.id = :userId")
    int deleteAllByUserId(@Param("userId") Long userId);
}