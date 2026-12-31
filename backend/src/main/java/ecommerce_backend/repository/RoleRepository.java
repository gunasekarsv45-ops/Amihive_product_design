package ecommerce_backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.Role;

public interface RoleRepository extends JpaRepository<Role, Long> {

    Optional<Role> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    List<Role> findByStatusIgnoreCase(String status);

    List<Role> findByTypeIgnoreCase(String type);

    List<Role> findByStatusIgnoreCaseAndTypeIgnoreCase(
            String status,
            String type
    );
}