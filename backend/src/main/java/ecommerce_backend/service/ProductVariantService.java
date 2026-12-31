package ecommerce_backend.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.ProductVariant;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.ProductVariantRepository;

@Service
public class ProductVariantService {

    private final ProductVariantRepository productVariantRepository;
    private final ProductRepository productRepository;

    public ProductVariantService(
            ProductVariantRepository productVariantRepository,
            ProductRepository productRepository) {

        this.productVariantRepository = productVariantRepository;
        this.productRepository = productRepository;
    }

    /*
     * CREATE VARIANT
     */
    public ProductVariant createVariant(
            Long productId,
            ProductVariant variant) {

        Product product = getProduct(productId);

        validateColor(variant.getColor());
        validateSize(variant.getSize());
        validateStock(variant.getStock());

        String color = variant.getColor().trim();
        String size = variant.getSize().trim();

        if (productVariantRepository
                .existsByProductIdAndColorIgnoreCaseAndSizeIgnoreCase(
                        productId,
                        color,
                        size)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Variant with this color and size already exists"
            );
        }

        variant.setProduct(product);
        variant.setColor(color);
        variant.setSize(size);

        if (variant.getSku() != null) {
            variant.setSku(variant.getSku().trim());
        }

        variant.setImageUrl(
                resolveImage(variant.getImageUrl(), product));

        return productVariantRepository.save(variant);
    }

    /*
     * GET ALL VARIANTS FOR PRODUCT
     */
    public List<ProductVariant> getVariantsByProduct(
            Long productId) {

        getProduct(productId);

        return productVariantRepository.findByProductId(productId);
    }

    /*
     * GET SINGLE VARIANT
     */
    public ProductVariant getVariantById(
            Long productId,
            Long variantId) {

        getProduct(productId);

        return productVariantRepository
                .findByIdAndProductId(variantId, productId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Product variant not found"
                        )
                );
    }

    /*
     * UPDATE VARIANT
     */
    public ProductVariant updateVariant(
            Long productId,
            Long variantId,
            ProductVariant updatedVariant) {

        Product product = getProduct(productId);

        ProductVariant existingVariant =
                getVariantById(productId, variantId);

        validateColor(updatedVariant.getColor());
        validateSize(updatedVariant.getSize());
        validateStock(updatedVariant.getStock());

        String newColor = updatedVariant.getColor().trim();
        String newSize = updatedVariant.getSize().trim();

        /*
         * Check whether another variant already
         * uses the same color + size combination.
         */
        productVariantRepository
                .findByProductId(productId)
                .stream()
                .filter(variant ->
                        !variant.getId().equals(variantId))
                .filter(variant ->
                        variant.getColor()
                                .equalsIgnoreCase(newColor))
                .filter(variant ->
                        variant.getSize()
                                .equalsIgnoreCase(newSize))
                .findFirst()
                .ifPresent(duplicate -> {

                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Variant with this color and size already exists"
                    );
                });

        existingVariant.setColor(newColor);
        existingVariant.setSize(newSize);
        existingVariant.setStock(updatedVariant.getStock());

        if (updatedVariant.getSku() != null) {
            existingVariant.setSku(
                    updatedVariant.getSku().trim()
            );
        } else {
            existingVariant.setSku(null);
        }

        existingVariant.setImageUrl(
                resolveImage(updatedVariant.getImageUrl(), product));

        return productVariantRepository.save(existingVariant);
    }

    /*
     * DELETE VARIANT
     */
    public void deleteVariant(
            Long productId,
            Long variantId) {

        ProductVariant variant =
                getVariantById(productId, variantId);

        productVariantRepository.delete(variant);
    }

    /*
     * GET PRODUCT
     */
    private Product getProduct(Long productId) {

        return productRepository.findById(productId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Product not found"
                        )
                );
    }

    /*
     * IMAGE: use the variant's own image only if it looks valid
     * (http/https URL or a local /images/ path). Otherwise fall back
     * to the product's main image so the page never gets a dead URL.
     */
    private String resolveImage(String candidate, Product product) {

        if (candidate != null) {
            String c = candidate.trim();
            if (c.startsWith("http://")
                    || c.startsWith("https://")
                    || c.startsWith("/images/")) {
                return c;
            }
        }

        String main = product.getImageUrl();

        return (main == null || main.isBlank()) ? null : main.trim();
    }

    /*
     * VALIDATE COLOR
     */
    private void validateColor(String color) {

        if (color == null || color.trim().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Variant color is required"
            );
        }
    }

    /*
     * VALIDATE SIZE
     */
    private void validateSize(String size) {

        if (size == null || size.trim().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Variant size is required"
            );
        }
    }

    /*
     * VALIDATE STOCK
     */
    private void validateStock(Integer stock) {

        if (stock == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Variant stock is required"
            );
        }

        if (stock < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Variant stock cannot be negative"
            );
        }
    }
}