package ecommerce_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.StoreSettings;

public interface StoreSettingsRepository extends JpaRepository<StoreSettings, Long> {
}