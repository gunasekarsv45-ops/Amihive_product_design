package ecommerce_backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import ecommerce_backend.entity.ProductBundle;

@Repository
public interface ProductBundleRepository extends JpaRepository<ProductBundle, Long> {

    List<ProductBundle> findByProductIdOrderBySortOrderAscIdAsc(Long productId);

    Optional<ProductBundle> findByProductIdAndRelatedProductId(
            Long productId,
            Long relatedProductId);

    boolean existsByProductIdAndRelatedProductId(
            Long productId,
            Long relatedProductId);

    long countByProductId(Long productId);
}