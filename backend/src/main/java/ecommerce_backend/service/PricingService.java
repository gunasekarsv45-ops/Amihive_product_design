package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.springframework.stereotype.Service;

import ecommerce_backend.entity.DiscountType;
import ecommerce_backend.entity.Offer;
import ecommerce_backend.entity.Product;
import ecommerce_backend.repository.OfferRepository;

@Service
public class PricingService {

    public record Price(double price, Double mrp, Integer discountPercent) {
    }

    private final OfferRepository offerRepository;

    public PricingService(OfferRepository offerRepository) {
        this.offerRepository = offerRepository;
    }

    public static double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    /*
     * Selling price from MRP and discount percent.
     * e.g. mrp 999, discount 10  ->  899.10
     */
    public static double sellingPrice(double mrp, double discountPercent) {
        return round2(mrp - (mrp * discountPercent / 100.0));
    }

    /*
     * Discount percent implied by an existing mrp and selling price
     * (used when an update sends only the MRP and the discount is kept).
     */
    public static double discountPercentOf(Double mrp, Double price) {
        if (mrp == null || price == null || mrp <= 0 || price >= mrp) {
            return 0;
        }
        return round2((mrp - price) / mrp * 100.0);
    }

    public boolean isShipping(Offer offer) {
        return offer.getDiscountType() == DiscountType.SHIPPING;
    }

    public boolean isPercent(Offer offer) {
        return offer.getDiscountType() == DiscountType.PERCENTAGE;
    }

    public double discountAmount(Offer offer, double base) {
        if (offer == null || offer.getDiscountValue() == null
                || base <= 0 || isShipping(offer)) {
            return 0;
        }
        double raw = isPercent(offer)
                ? base * offer.getDiscountValue() / 100.0
                : offer.getDiscountValue();
        return round2(Math.max(0, Math.min(raw, base)));
    }

    public int available(Product product) {
        int stock = product.getStock() == null ? 0 : product.getStock();
        int reserved = product.getReserved() == null ? 0 : product.getReserved();
        return Math.max(0, stock - reserved);
    }

    public boolean isPurchasable(Product product) {
        return "Published".equalsIgnoreCase(product.getStatus())
                && !Boolean.TRUE.equals(product.getArchived());
    }

    /*
     * Best active, product-linked, non-coupon, non-shipping offer per product.
     */
    public Map<Long, Offer> activeProductOffers() {
        Map<Long, Offer> best = new HashMap<>();

        for (Offer offer : offerRepository.findActiveOffers(LocalDateTime.now())) {

            if (offer.getProduct() == null || isShipping(offer)) {
                continue;
            }
            if (offer.getCouponCode() != null && !offer.getCouponCode().isBlank()) {
                continue;
            }
            if (offer.getUsageLimit() != null
                    && offer.getUsageCount() != null
                    && offer.getUsageCount() >= offer.getUsageLimit()) {
                continue;
            }

            Long productId = offer.getProduct().getId();
            double base = offer.getProduct().getPrice() == null
                    ? 0 : offer.getProduct().getPrice();

            Offer current = best.get(productId);
            if (current == null
                    || discountAmount(offer, base) > discountAmount(current, base)) {
                best.put(productId, offer);
            }
        }
        return best;
    }

    /*
     * Single source of truth for every displayed price (home, search,
     * detail, related, cart).
     *
     * price = product price minus the best active offer (if any)
     * mrp   = the higher of products.mrp and the product price
     *         (shown as the strike-through price)
     * discountPercent is calculated against that mrp.
     */
    public Price priceFor(Product product, Map<Long, Offer> offers) {

        double base = product.getPrice() == null ? 0 : product.getPrice();
        Offer offer = offers.get(product.getId());
        double discount = discountAmount(offer, base);

        double listMrp = (product.getMrp() != null && product.getMrp() > base)
                ? product.getMrp() : base;

        double finalPrice = round2(Math.max(0, base - discount));

        if (listMrp > finalPrice && listMrp > 0) {
            int percent = (int) Math.round((listMrp - finalPrice) / listMrp * 100.0);
            return new Price(finalPrice, round2(listMrp), percent);
        }

        return new Price(finalPrice, null, null);
    }
}