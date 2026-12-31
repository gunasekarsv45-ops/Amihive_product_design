package ecommerce_backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import ecommerce_backend.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    List<User> findByRole(String role);

    List<User> findByRoleId(Long roleId);

    long countByRoleId(Long roleId);

    long countByRoleIdIsNullAndRole(String role);

    @Query("SELECT u FROM User u WHERE u.role = :role AND u.isDeleted = false")
    List<User> findByRoleAndNotDeleted(@Param("role") String role);

    @Query("SELECT u FROM User u WHERE u.role = :role AND u.isDeleted = false AND " +
           "(LOWER(u.name) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR u.mobile LIKE CONCAT('%', :keyword, '%'))")
    List<User> searchCustomers(@Param("role") String role, @Param("keyword") String keyword);

    List<User> findByRoleNot(String role);

    Optional<User> findByResetToken(String resetToken);

    @Query("SELECT u.segment, COUNT(u) FROM User u WHERE u.role = :role AND u.isDeleted = false GROUP BY u.segment")
    List<Object[]> countByRoleGroupedBySegment(@Param("role") String role);

    @Query("SELECT u FROM User u WHERE u.role = :role AND u.isDeleted = false ORDER BY u.createdAt DESC")
    List<User> findRecentCustomers(@Param("role") String role);

    @Query("SELECT COALESCE(u.country, 'Unknown'), COUNT(u) FROM User u " +
           "WHERE u.role = :role AND u.isDeleted = false GROUP BY u.country")
    List<Object[]> countByRoleGroupedByCountry(@Param("role") String role);
}