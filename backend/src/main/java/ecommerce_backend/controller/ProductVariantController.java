package ecommerce_backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.ProductVariantRequest;
import ecommerce_backend.entity.ProductVariant;
import ecommerce_backend.service.ProductVariantService;

@RestController
@RequestMapping("/api/admin/products/{productId}/variants")
public class ProductVariantController {

    private final ProductVariantService productVariantService;

    public ProductVariantController(
            ProductVariantService productVariantService) {

        this.productVariantService = productVariantService;
    }

    /*
     * CREATE VARIANT
     */
    @PostMapping
    public ResponseEntity<ApiResponse<ProductVariant>> createVariant(
            @PathVariable Long productId,
            @RequestBody ProductVariantRequest request) {

        ProductVariant created =
                productVariantService.createVariant(
                        productId,
                        request.toEntity()
                );

        ApiResponse<ProductVariant> response =
                new ApiResponse<>(
                        true,
                        "Product variant created successfully",
                        created,
                        null
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    /*
     * GET ALL VARIANTS
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<ProductVariant>>> getVariants(
            @PathVariable Long productId) {

        List<ProductVariant> variants =
                productVariantService
                        .getVariantsByProduct(productId);

        ApiResponse<List<ProductVariant>> response =
                new ApiResponse<>(
                        true,
                        "Product variants fetched successfully",
                        variants,
                        null
                );

        return ResponseEntity.ok(response);
    }

    /*
     * GET SINGLE VARIANT
     */
    @GetMapping("/{variantId}")
    public ResponseEntity<ApiResponse<ProductVariant>> getVariantById(
            @PathVariable Long productId,
            @PathVariable Long variantId) {

        ProductVariant variant =
                productVariantService.getVariantById(
                        productId,
                        variantId
                );

        ApiResponse<ProductVariant> response =
                new ApiResponse<>(
                        true,
                        "Product variant fetched successfully",
                        variant,
                        null
                );

        return ResponseEntity.ok(response);
    }

    /*
     * UPDATE VARIANT
     */
    @PutMapping("/{variantId}")
    public ResponseEntity<ApiResponse<ProductVariant>> updateVariant(
            @PathVariable Long productId,
            @PathVariable Long variantId,
            @RequestBody ProductVariantRequest request) {

        ProductVariant updated =
                productVariantService.updateVariant(
                        productId,
                        variantId,
                        request.toEntity()
                );

        ApiResponse<ProductVariant> response =
                new ApiResponse<>(
                        true,
                        "Product variant updated successfully",
                        updated,
                        null
                );

        return ResponseEntity.ok(response);
    }

    /*
     * DELETE VARIANT
     */
    @DeleteMapping("/{variantId}")
    public ResponseEntity<ApiResponse<Void>> deleteVariant(
            @PathVariable Long productId,
            @PathVariable Long variantId) {

        productVariantService.deleteVariant(
                productId,
                variantId
        );

        ApiResponse<Void> response =
                new ApiResponse<>(
                        true,
                        "Product variant deleted successfully",
                        null,
                        null
                );

        return ResponseEntity.ok(response);
    }
}