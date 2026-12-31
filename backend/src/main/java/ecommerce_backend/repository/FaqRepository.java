package ecommerce_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.Faq;

public interface FaqRepository extends JpaRepository<Faq, Long> {

    List<Faq> findByActiveTrueOrderByDisplayOrderAscIdAsc();

    List<Faq> findByActiveTrueAndCategoryIgnoreCaseOrderByDisplayOrderAscIdAsc(
            String category);
}