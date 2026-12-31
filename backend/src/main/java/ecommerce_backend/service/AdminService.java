package ecommerce_backend.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ecommerce_backend.entity.Order;
import ecommerce_backend.entity.OrderItem;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.OrderRepository;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.UserRepository;

@Service
public class AdminService {

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public AdminService(
            ProductRepository productRepository,
            OrderRepository orderRepository,
            UserRepository userRepository) {

        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
    }

    // =========================================================
    // DASHBOARD
    // =========================================================

    public Map<String, Object> getDashboardStatistics() {

        List<Product> products = productRepository.findAll();
        List<Order> orders = orderRepository.findAll();
        List<User> users = userRepository.findAll();

        double totalSales = 0.0;

        long pendingOrders = 0;
        long deliveredOrders = 0;
        long cancelledOrders = 0;
        long returnedOrders = 0;

        for (Order order : orders) {

            if (order.getTotalAmount() != null) {
                totalSales += order.getTotalAmount();
            }

            String status = order.getStatus();

            if (status != null) {

                switch (status.toUpperCase()) {

                    case "PLACED":
                    case "PACKED":
                    case "SHIPPED":
                    case "OUT_FOR_DELIVERY":
                        pendingOrders++;
                        break;

                    case "DELIVERED":
                        deliveredOrders++;
                        break;

                    case "CANCELLED":
                        cancelledOrders++;
                        break;

                    case "RETURNED":
                        returnedOrders++;
                        break;

                    default:
                        break;
                }
            }
        }

        Map<String, Object> dashboard = new HashMap<>();

        dashboard.put("totalProducts", products.size());
        dashboard.put("totalOrders", orders.size());
        dashboard.put("totalUsers", users.size());
        dashboard.put("totalSales", totalSales);

        dashboard.put("pendingOrders", pendingOrders);
        dashboard.put("deliveredOrders", deliveredOrders);
        dashboard.put("cancelledOrders", cancelledOrders);
        dashboard.put("returnedOrders", returnedOrders);

        return dashboard;
    }

    // =========================================================
    // TOTAL ORDER COUNT
    // =========================================================

    public long getOrderCount() {

         return orderRepository.count();
         
    }

    // =========================================================
    // PRODUCTS
    // =========================================================

    public List<Product> getAllProducts() {

        return productRepository.findAll();
    }

    public Product addProduct(Product product) {

        product.setId(null);

        return productRepository.save(product);
    }

    public Product updateProduct(
            Long productId,
            Product updatedProduct) {

        Product existingProduct =
                productRepository.findById(productId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Product not found"
                                )
                        );

        if (updatedProduct.getName() != null) {

            existingProduct.setName(
                    updatedProduct.getName()
            );
        }

        if (updatedProduct.getDescription() != null) {

            existingProduct.setDescription(
                    updatedProduct.getDescription()
            );
        }

        if (updatedProduct.getPrice() != null) {

            existingProduct.setPrice(
                    updatedProduct.getPrice()
            );
        }

        if (updatedProduct.getCategory() != null) {

            existingProduct.setCategory(
                    updatedProduct.getCategory()
            );
        }

        if (updatedProduct.getStock() != null) {

            existingProduct.setStock(
                    updatedProduct.getStock()
            );
        }

        if (updatedProduct.getImageUrl() != null) {

            existingProduct.setImageUrl(
                    updatedProduct.getImageUrl()
            );
        }

        return productRepository.save(existingProduct);
    }

    @Transactional
    public void deleteProduct(Long productId) {

        Product product =
                productRepository.findById(productId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Product not found"
                                )
                        );

        /*
         * Do not delete a product if it is already
         * referenced by an existing order.
         */

        for (Order order : orderRepository.findAll()) {

            if (order.getItems() == null) {
                continue;
            }

            for (OrderItem item : order.getItems()) {

                if (item.getProduct() != null
                        && item.getProduct().getId() != null
                        && item.getProduct()
                               .getId()
                               .equals(productId)) {

                    throw new RuntimeException(
                            "Product cannot be deleted because it is already used in an order"
                    );
                }
            }
        }

        productRepository.delete(product);
    }

    // =========================================================
    // ORDERS
    // =========================================================

    public List<Order> getAllOrders() {

        return orderRepository.findAll();
    }

    public Order getOrderById(Long orderId) {

        return orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Order not found"
                        )
                );
    }

    // =========================================================
    // UPDATE ORDER STATUS
    // =========================================================

    public Order updateOrderStatus(
            Long orderId,
            String status) {

        Order order =
                orderRepository.findById(orderId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Order not found"
                                )
                        );

        if (status == null || status.isBlank()) {

            throw new RuntimeException(
                    "Status is required"
            );
        }

        order.setStatus(
                status.trim().toUpperCase()
        );

        return orderRepository.save(order);
    }
}