package ecommerce_backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.Size;

public interface SizeRepository extends JpaRepository<Size, Long> {

    Optional<Size> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);
}