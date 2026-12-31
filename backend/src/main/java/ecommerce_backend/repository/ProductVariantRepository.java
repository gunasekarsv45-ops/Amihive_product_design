package ecommerce_backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.ProductVariant;

public interface ProductVariantRepository
        extends JpaRepository<ProductVariant, Long> {

    List<ProductVariant> findByProductId(Long productId);

    Optional<ProductVariant> findByIdAndProductId(
            Long id,
            Long productId
    );

    boolean existsByProductIdAndColorIgnoreCaseAndSizeIgnoreCase(
            Long productId,
            String color,
            String size
    );
}