package ecommerce_backend.dto;

import java.util.List;

import ecommerce_backend.entity.ProductContent;

public record ProductDetailResponse(
        Long id,
        String name,
        String brand,
        String category,
        String variant,
        String sku,
        String description,
        String catalogPath,
        List<String> images,
        double price,
        Double mrp,
        Integer discountPercent,
        boolean inStock,
        boolean lowStock,
        int availableStock,
        double averageRating,
        long reviewCount,
        List<String> colors,
        List<String> sizes,
        List<VariantInfo> variants,
        Content content) {

    /** Keeps any older caller that uses the 20-argument form compiling. */
    public ProductDetailResponse(
            Long id, String name, String brand, String category, String variant,
            String sku, String description, String catalogPath, List<String> images,
            double price, Double mrp, Integer discountPercent, boolean inStock,
            boolean lowStock, int availableStock, double averageRating,
            long reviewCount, List<String> colors, List<String> sizes,
            List<VariantInfo> variants) {

        this(id, name, brand, category, variant, sku, description, catalogPath,
                images, price, mrp, discountPercent, inStock, lowStock,
                availableStock, averageRating, reviewCount, colors, sizes,
                variants, null);
    }

    public record VariantInfo(
            Long id,
            String color,
            String size,
            int stock,
            boolean inStock,
            String sku,
            String imageUrl) {
    }

    public record Content(
            String eyebrow,
            String tagline,
            String badge,
            String shortSpec,
            String refLabel,
            String manufactureNote,
            String breadcrumb,
            String specHeading,
            String specSubtitle,
            String specImageUrl,
            String specImageCaption,
            List<ProductContent.Spec> specs,
            Story story,
            List<ProductContent.OptionGroup> optionGroups) {
    }

    public record Story(
            String eyebrow,
            String title,
            String body,
            List<ProductContent.Stat> stats,
            String quote,
            String quoteAuthor,
            String imageUrl,
            String chapter) {
    }
}