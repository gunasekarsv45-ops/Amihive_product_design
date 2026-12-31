package ecommerce_backend.dto;

import java.util.List;

public class SearchDtos {

    private SearchDtos() {
    }

    public record ProductSummary(
            Long id,
            String name,
            String brand,
            String category,
            String variant,
            String sku,
            String imageUrl,
            List<String> images,
            double price,
            Double mrp,
            Integer discountPercent,
            boolean inStock,
            boolean lowStock,
            double rating,
            long reviewCount,
            String badge,
            String spec) {

        /** Keeps older callers (home, cart, etc.) that use the 15-argument form compiling. */
        public ProductSummary(
                Long id,
                String name,
                String brand,
                String category,
                String variant,
                String sku,
                String imageUrl,
                List<String> images,
                double price,
                Double mrp,
                Integer discountPercent,
                boolean inStock,
                boolean lowStock,
                double rating,
                long reviewCount) {

            this(id, name, brand, category, variant, sku, imageUrl, images,
                    price, mrp, discountPercent, inStock, lowStock,
                    rating, reviewCount, null, null);
        }
    }

    public record SearchResult(
            String query,
            List<ProductSummary> items,
            long totalItems,
            int page,
            int size,
            int totalPages,
            String sort) {
    }

    public record SuggestionResponse(
            String query,
            List<ProductSummary> products,
            List<String> categories,
            List<String> brands) {
    }

    public record FilterOption(String name, long count) {
    }

    public record PriceRange(double min, double max) {
    }

    public record FilterResponse(
            List<FilterOption> categories,
            List<FilterOption> brands,
            PriceRange priceRange) {
    }

    public record TrendingTerm(String term, long searches, boolean hot) {
    }
}