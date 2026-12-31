package ecommerce_backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import ecommerce_backend.entity.Product;
import jakarta.persistence.LockModeType;

public interface ProductRepository extends JpaRepository<Product, Long>,
        JpaSpecificationExecutor<Product> {

    // =========================================================
    // EXISTING SEARCH API SUPPORT
    // =========================================================

    List<Product> findByNameContainingIgnoreCase(String keyword);

    @Query("""
            SELECT p
            FROM Product p
            WHERE LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
               OR LOWER(p.sku) LIKE LOWER(CONCAT('%', :keyword, '%'))
               OR LOWER(p.category) LIKE LOWER(CONCAT('%', :keyword, '%'))
               OR LOWER(p.variant) LIKE LOWER(CONCAT('%', :keyword, '%'))
            """)
    List<Product> searchProductsByKeyword(@Param("keyword") String keyword);

    // =========================================================
    // EXISTING INVENTORY SUPPORT
    // =========================================================

    @Query("""
            SELECT p
            FROM Product p
            WHERE p.stock <= p.reorderLevel
              AND (p.archived IS NULL OR p.archived = false)
            """)
    List<Product> findLowStockProducts();

    List<Product> findByStock(Integer stock);

    // =========================================================
    // CHECKOUT: row lock so two orders can't oversell stock
    // =========================================================

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Product p WHERE p.id = :id")
    Optional<Product> findByIdForUpdate(@Param("id") Long id);
}