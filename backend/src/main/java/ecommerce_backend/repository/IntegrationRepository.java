package ecommerce_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.Integration;

public interface IntegrationRepository extends JpaRepository<Integration, Long> {

    List<Integration> findByStatus(String status);

    List<Integration> findByCategory(String category);

    List<Integration> findByNameContainingIgnoreCase(String keyword);

    List<Integration> findByStatusAndNameContainingIgnoreCase(
            String status,
            String keyword
    );
}