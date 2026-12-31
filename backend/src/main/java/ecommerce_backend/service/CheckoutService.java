package ecommerce_backend.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.CartDtos.CartLine;
import ecommerce_backend.dto.CartDtos.CartResponse;
import ecommerce_backend.dto.CheckoutRequest;
import ecommerce_backend.dto.CheckoutResponse;
import ecommerce_backend.dto.OrderItemResponse;
import ecommerce_backend.entity.Address;
import ecommerce_backend.entity.Order;
import ecommerce_backend.entity.OrderItem;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.AddressRepository;
import ecommerce_backend.repository.CartRepository;
import ecommerce_backend.repository.OfferRepository;
import ecommerce_backend.repository.OrderRepository;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.UserRepository;

@Service
public class CheckoutService {

    private static final Logger log =
            LoggerFactory.getLogger(CheckoutService.class);

    private static final String ORDER_NUMBER_PREFIX = "AMH-";

    // Matches the "48h dispatch / 2 days guaranteed" promise on the designs
    public static final int DELIVERY_DAYS = 2;

    private static final Set<String> PAYMENT_METHODS =
            Set.of("UPI", "CARD", "NETBANKING", "WALLET", "COD", "WIRE");

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final OfferRepository offerRepository;
    private final NotificationService notificationService;
    private final CartService cartService;
    private final PricingService pricingService;
    private final AddressService addressService;

    public CheckoutService(
            UserRepository userRepository,
            AddressRepository addressRepository,
            CartRepository cartRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository,
            OfferRepository offerRepository,
            NotificationService notificationService,
            CartService cartService,
            PricingService pricingService,
            AddressService addressService) {

        this.userRepository = userRepository;
        this.addressRepository = addressRepository;
        this.cartRepository = cartRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.offerRepository = offerRepository;
        this.notificationService = notificationService;
        this.cartService = cartService;
        this.pricingService = pricingService;
        this.addressService = addressService;
    }

    @Transactional
    public CheckoutResponse checkout(
            String email,
            CheckoutRequest request) {

        log.info("Checkout started | email={}", maskEmail(email));

        try {

            if (email == null) {
                throw new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Authentication required");
            }

            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.UNAUTHORIZED, "User not found"));

            if (request == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Checkout request is required");
            }

            if (request.getNewAddress() == null
                    && request.getAddressId() == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Address is required (addressId or newAddress)");
            }

            String paymentMethod = request.getPaymentMethod() == null
                    ? "" : request.getPaymentMethod().trim();

            if (paymentMethod.isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Payment method is required");
            }

            String paymentMethodCode = paymentMethod.toUpperCase(Locale.ROOT);

            if (!PAYMENT_METHODS.contains(paymentMethodCode)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Unsupported payment method");
            }

            Address address;

            if (request.getNewAddress() != null) {

                // New address typed on the checkout page: save it to the
                // user's saved addresses (or reuse the same one) and
                // deliver to it
                address = addressService.saveCheckoutAddress(
                        user.getId(),
                        toAddress(request.getNewAddress()));

            } else {

                address = addressRepository
                        .findById(request.getAddressId())
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND, "Address not found"));

                // 404 (not 403) so other users' address ids can't be probed
                if (address.getUser() == null
                        || !address.getUser().getId().equals(user.getId())) {
                    throw new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Address not found");
                }
            }

            // Street + area/landmark, as one delivery line
            String shippingStreet = address.getAddressLine2() == null
                    || address.getAddressLine2().isBlank()
                    ? address.getAddress()
                    : address.getAddress() + ", " + address.getAddressLine2();

            String coupon = request.getCouponCode() == null
                    || request.getCouponCode().isBlank()
                    ? null : request.getCouponCode().trim();

            // Single source of truth: the same totals the cart page shows
            CartResponse cart = cartService.getCart(user.getId(), coupon);

            if (cart.items().isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Cart is empty");
            }

            if (coupon != null && !cart.couponApplied()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, cart.couponMessage());
            }

            for (CartLine line : cart.items()) {
                if (line.issue() != null) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            line.name() + ": " + line.issue());
                }
            }

            LocalDateTime placedAt = LocalDateTime.now();

            LocalDate estimatedDelivery =
                    placedAt.toLocalDate().plusDays(DELIVERY_DAYS);

            String appliedCoupon = cart.couponApplied()
                    ? cart.couponCode() : null;

            Order order = new Order();

            order.setUser(user);
            order.setOrderDate(placedAt);
            order.setStatus("PLACED");
            order.setTotalAmount(cart.total());

            // Price breakdown snapshot (used by order details / success page)
            order.setSubtotal(cart.subtotal());
            order.setOfferSavings(cart.offerSavings());
            order.setCouponCode(appliedCoupon);
            order.setDiscountAmount(cart.couponDiscount());
            order.setDeliveryCharge(cart.deliveryCharge());
            order.setTax(cart.tax());
            order.setEstimatedDelivery(estimatedDelivery);

            order.setShippingFullName(address.getFullName());
            order.setShippingMobile(address.getMobile());
            order.setShippingAddress(shippingStreet);
            order.setShippingCity(address.getCity());
            order.setShippingState(address.getState());
            order.setShippingPincode(address.getPincode());
            order.setShippingMethod("STANDARD");

            order.setPaymentMethod(paymentMethodCode);
            order.setPaymentStatus("PENDING");

            // Lock products in id order so concurrent checkouts can't deadlock
            List<CartLine> lines = new ArrayList<>(cart.items());
            lines.sort(Comparator.comparing(CartLine::productId));

            List<OrderItemResponse> responseItems = new ArrayList<>();

            for (CartLine line : lines) {

                Product product = productRepository
                        .findByIdForUpdate(line.productId())
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.CONFLICT,
                                line.name() + " is no longer available"));

                if (!pricingService.isPurchasable(product)) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            line.name() + " is no longer available");
                }

                int available = pricingService.available(product);

                if (available < line.quantity()) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Only " + available + " unit(s) of "
                                    + product.getName() + " available");
                }

                product.setStock(product.getStock() - line.quantity());
                productRepository.save(product);

                OrderItem orderItem = new OrderItem();
                orderItem.setOrder(order);
                orderItem.setProduct(product);
                orderItem.setQuantity(line.quantity());
                orderItem.setPrice(line.unitPrice());

                order.getItems().add(orderItem);

                responseItems.add(new OrderItemResponse(
                        null,
                        product.getId(),
                        product.getName(),
                        product.getImageUrl(),
                        line.quantity(),
                        line.unitPrice(),
                        product.getVariant(),
                        product.getSku()));
            }

            if (appliedCoupon != null) {
                offerRepository.findByCouponCodeIgnoreCase(appliedCoupon)
                        .ifPresent(offer -> {
                            int used = offer.getUsageCount() == null
                                    ? 0 : offer.getUsageCount();
                            offer.setUsageCount(used + 1);
                            offerRepository.save(offer);
                        });
            }

            Order savedOrder = orderRepository.save(order);

            notificationService.createNotification(
                    user,
                    "Order Placed Successfully",
                    "Your order " + orderNumber(savedOrder.getId())
                            + " has been placed successfully.",
                    "ORDER"
            );

            cartRepository.deleteByUserId(user.getId());

            log.info(
                    "Checkout completed | orderId={} | userId={} | amount={} | paymentMethod={} | coupon={}",
                    savedOrder.getId(),
                    user.getId(),
                    cart.total(),
                    paymentMethodCode,
                    appliedCoupon
            );

            return new CheckoutResponse(
                    savedOrder.getId(),
                    orderNumber(savedOrder.getId()),
                    savedOrder.getStatus(),
                    "PENDING",
                    paymentMethodCode,
                    cart.subtotal(),
                    cart.offerSavings(),
                    appliedCoupon,
                    cart.couponDiscount(),
                    cart.deliveryCharge(),
                    cart.tax(),
                    cart.total(),
                    placedAt,
                    estimatedDelivery,
                    new CheckoutResponse.ShippingAddress(
                            address.getFullName(),
                            address.getMobile(),
                            shippingStreet,
                            address.getCity(),
                            address.getState(),
                            address.getPincode()),
                    responseItems,
                    email
            );

        } catch (RuntimeException e) {

            log.error(
                    "Checkout failed | email={} | reason={}",
                    maskEmail(email),
                    e.getMessage()
            );

            throw e;
        }
    }

    // Same format must be used by the orders list/details APIs
    public static String orderNumber(Long orderId) {
        return ORDER_NUMBER_PREFIX + orderId;
    }

    private Address toAddress(CheckoutRequest.NewAddress n) {

        Address a = new Address();

        a.setFullName(n.getFullName());
        a.setMobile(n.getMobile());
        a.setAddress(n.getAddress());
        a.setAddressLine2(n.getAddressLine2());
        a.setCity(n.getCity());
        a.setState(n.getState());
        a.setPincode(n.getPincode());
        a.setAddressType(n.getAddressType());

        return a;
    }

    private String maskEmail(String email) {

        if (email == null || email.isBlank()) {
            return "unknown";
        }

        int atIndex = email.indexOf('@');

        if (atIndex <= 1) {
            return "***";
        }

        return email.charAt(0) + "***" + email.substring(atIndex);
    }
}