package ecommerce_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.Order;
import ecommerce_backend.entity.Return;
import ecommerce_backend.entity.User;

public interface ReturnRepository extends JpaRepository<Return, Long> {

    List<Return> findByOrderUser(User user);

    List<Return> findByStatus(String status);

    boolean existsByOrder(Order order);
}