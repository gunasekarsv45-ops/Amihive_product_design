package ecommerce_backend.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.ProductContent;

public interface ProductContentRepository extends JpaRepository<ProductContent, Long> {

    Optional<ProductContent> findByProductId(Long productId);

    List<ProductContent> findByProductIdIn(Collection<Long> productIds);
}