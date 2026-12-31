package ecommerce_backend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record CheckoutResponse(
        Long orderId,
        String orderNumber,
        String orderStatus,
        String paymentStatus,
        String paymentMethod,
        double subtotal,
        double offerSavings,
        String couponCode,
        double discountAmount,
        double deliveryCharge,
        double tax,
        double totalAmount,
        LocalDateTime placedAt,
        LocalDate estimatedDelivery,
        ShippingAddress shippingAddress,
        List<OrderItemResponse> items,
        String customerEmail) {

    public record ShippingAddress(
            String fullName,
            String mobile,
            String address,
            String city,
            String state,
            String pincode) {
    }
}