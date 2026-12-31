package ecommerce_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import ecommerce_backend.entity.HomeContent;

public interface HomeContentRepository extends JpaRepository<HomeContent, Long> {

    List<HomeContent> findBySectionAndActiveTrueOrderBySortOrderAsc(String section);

    List<HomeContent> findBySectionOrderBySortOrderAsc(String section);

    @Transactional
    void deleteBySection(String section);
}