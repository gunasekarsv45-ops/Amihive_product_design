package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ecommerce_backend.dto.TrackingEventResponse;
import ecommerce_backend.dto.TrackingResponse;
import ecommerce_backend.entity.Order;
import ecommerce_backend.repository.OrderRepository;

@Service
public class TrackingService {

    private final OrderRepository orderRepository;

    public TrackingService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    // =========================================================
    // CUSTOMER - ORDER TRACKING
    //
    // Normal order : Placed > Packed > Shipped > Out for Delivery > Delivered
    // Cancelled    : Placed > Cancelled
    // Returned     : all 5 steps completed + Returned
    // =========================================================

    @Transactional(readOnly = true)
    public TrackingResponse getOrderTracking(
            Long orderId,
            Long userId) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new RuntimeException("Order not found"));

        if (order.getUser() == null ||
                !order.getUser().getId().equals(userId)) {

            throw new RuntimeException(
                    "Order does not belong to this user");
        }

        String status = order.getStatus();
        String code = normalize(status);

        boolean cancelled = "CANCELLED".equals(code);
        boolean returned = "RETURNED".equals(code);

        int currentStep = stepFor(code);

        List<TrackingEventResponse> timeline = new ArrayList<>();

        timeline.add(new TrackingEventResponse(
                "PLACED",
                "Order Placed",
                "Order confirmed",
                true,
                order.getOrderDate()));

        if (cancelled) {

            timeline.add(new TrackingEventResponse(
                    "CANCELLED",
                    "Cancelled",
                    "Order was cancelled",
                    true,
                    null));

        } else {

            timeline.add(new TrackingEventResponse(
                    "PACKED",
                    "Packed",
                    "Item packed at seller warehouse",
                    currentStep >= 2,
                    null));

            timeline.add(new TrackingEventResponse(
                    "SHIPPED",
                    "Shipped",
                    "Handed over to courier partner",
                    currentStep >= 3,
                    null));

            timeline.add(new TrackingEventResponse(
                    "OUT_FOR_DELIVERY",
                    "Out for Delivery",
                    "Courier partner is on the way",
                    currentStep >= 4,
                    null));

            timeline.add(new TrackingEventResponse(
                    "DELIVERED",
                    "Delivered",
                    "Package handed to customer",
                    currentStep >= 5,
                    null));

            if (returned) {

                timeline.add(new TrackingEventResponse(
                        "RETURNED",
                        "Returned",
                        "Return completed",
                        true,
                        null));
            }
        }

        // Estimated delivery: saved at checkout, fallback for old orders
        LocalDateTime estimatedDelivery = null;

        if (!cancelled) {

            if (order.getEstimatedDelivery() != null) {

                estimatedDelivery =
                        order.getEstimatedDelivery().atStartOfDay();

            } else if (order.getOrderDate() != null) {

                estimatedDelivery = order.getOrderDate()
                        .toLocalDate()
                        .plusDays(CheckoutService.DELIVERY_DAYS)
                        .atStartOfDay();
            }
        }

        return new TrackingResponse(
                order.getId(),
                status,
                order.getTrackingNumber(),
                null,
                estimatedDelivery,
                currentStep,
                timeline
        );
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private String normalize(String status) {

        if (status == null || status.isBlank()) {
            return "PLACED";
        }

        String code = status.trim()
                .toUpperCase(Locale.ROOT)
                .replace('-', '_')
                .replace(' ', '_');

        if ("CANCELED".equals(code)) {
            return "CANCELLED";
        }

        if ("OUTFORDELIVERY".equals(code)) {
            return "OUT_FOR_DELIVERY";
        }

        return code;
    }

    private int stepFor(String code) {

        return switch (code) {

            case "PACKED" -> 2;

            case "SHIPPED" -> 3;

            case "OUT_FOR_DELIVERY" -> 4;

            case "DELIVERED", "RETURNED" -> 5;

            // PLACED, PENDING, PROCESSING, CANCELLED, unknown
            default -> 1;
        };
    }
}