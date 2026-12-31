package ecommerce_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.Warehouse;

public interface WarehouseRepository extends JpaRepository<Warehouse, Long> {
}