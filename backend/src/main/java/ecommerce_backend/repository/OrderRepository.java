package ecommerce_backend.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import ecommerce_backend.entity.Order;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUserId(Long userId);

    List<Order> findAllByOrderByOrderDateDesc();

    @Query("""
        SELECT o.user.id,
               COUNT(o),
               COALESCE(SUM(o.totalAmount), 0),
               MAX(o.orderDate)
        FROM Order o
        GROUP BY o.user.id
    """)
    List<Object[]> getCustomerOrderStatsBulk();

    @Query("""
        SELECT COUNT(o)
        FROM Order o
        WHERE o.user.id = :userId
    """)
    Long countByUserId(@Param("userId") Long userId);

    @Query("""
        SELECT COALESCE(SUM(o.totalAmount), 0)
        FROM Order o
        WHERE o.user.id = :userId
    """)
    Double sumTotalAmountByUserId(@Param("userId") Long userId);

    @Query("""
        SELECT MAX(o.orderDate)
        FROM Order o
        WHERE o.user.id = :userId
    """)
    LocalDateTime findLastOrderDateByUserId(
            @Param("userId") Long userId
    );
}