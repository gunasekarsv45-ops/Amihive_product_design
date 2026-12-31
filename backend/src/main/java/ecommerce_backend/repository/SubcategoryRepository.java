package ecommerce_backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.Subcategory;

public interface SubcategoryRepository
        extends JpaRepository<Subcategory, Long> {

    List<Subcategory> findByCategoryId(Long categoryId);

    Optional<Subcategory> findByNameIgnoreCaseAndCategoryId(
            String name,
            Long categoryId);

    boolean existsByNameIgnoreCaseAndCategoryId(
            String name,
            Long categoryId);

    long countByCategoryId(Long categoryId);
}