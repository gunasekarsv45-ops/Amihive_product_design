package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

import org.springframework.stereotype.Service;

import ecommerce_backend.dto.StoreHealthResponse;
import ecommerce_backend.repository.OrderRepository;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.ReturnRepository;
import ecommerce_backend.repository.ReviewRepository;
import ecommerce_backend.repository.UserRepository;

@Service
public class StoreHealthService {

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ReturnRepository returnRepository;
    private final ReviewRepository reviewRepository;

    public StoreHealthService(
            ProductRepository productRepository,
            OrderRepository orderRepository,
            UserRepository userRepository,
            ReturnRepository returnRepository,
            ReviewRepository reviewRepository) {

        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.returnRepository = returnRepository;
        this.reviewRepository = reviewRepository;
    }

    public StoreHealthResponse getStoreHealth() {

        boolean dbConnected;
        long totalProducts = 0;
        long totalOrders = 0;
        long totalCustomers = 0;
        long totalStaff = 0;
        long lowStock = 0;
        long outOfStock = 0;
        long pendingOrders = 0;
        long pendingReturns = 0;
        long pendingReviews = 0;

        try {
            totalProducts = productRepository.count();
            totalOrders = orderRepository.count();
            totalCustomers = userRepository.findByRole("USER").size();
            totalStaff = userRepository.findByRoleNot("USER").size();
            lowStock = productRepository.findLowStockProducts().size();
            outOfStock = productRepository.findByStock(0).size();
            pendingOrders = orderRepository.findAllByOrderByOrderDateDesc()
                    .stream()
                    .filter(o -> "PLACED".equals(o.getStatus()))
                    .count();
            pendingReturns = returnRepository.findByStatus("PENDING").size();
            pendingReviews = reviewRepository.findByStatus("PENDING").size();

            dbConnected = true;

        } catch (Exception e) {
            dbConnected = false;
        }

        String overallStatus = computeOverallStatus(dbConnected, outOfStock, pendingReturns);

        String checkedAt = LocalDateTime.now()
                .format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));

        return new StoreHealthResponse(
                overallStatus,
                dbConnected,
                totalProducts,
                totalOrders,
                totalCustomers,
                totalStaff,
                lowStock,
                outOfStock,
                pendingOrders,
                pendingReturns,
                pendingReviews,
                checkedAt
        );
    }

    private String computeOverallStatus(boolean dbConnected, long outOfStock, long pendingReturns) {

        if (!dbConnected) {
            return "DOWN";
        }

        if (outOfStock > 10 || pendingReturns > 20) {
            return "DEGRADED";
        }

        if (outOfStock > 0 || pendingReturns > 0) {
            return "GOOD";
        }

        return "EXCELLENT";
    }
}