package ecommerce_backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.Color;

public interface ColorRepository extends JpaRepository<Color, Long> {

    Optional<Color> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);
}