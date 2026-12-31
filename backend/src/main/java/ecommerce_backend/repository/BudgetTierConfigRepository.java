package ecommerce_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.BudgetTierConfig;

public interface BudgetTierConfigRepository extends JpaRepository<BudgetTierConfig, Long> {

    List<BudgetTierConfig> findByActiveTrueOrderBySortOrderAsc();
}