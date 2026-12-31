package ecommerce_backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.ProductRequest;
import ecommerce_backend.entity.Product;
import ecommerce_backend.service.ProductMapper;
import ecommerce_backend.service.ProductService;

@RestController
@RequestMapping("/api/admin/products")
public class AdminProductController {

    private final ProductService productService;
    private final ProductMapper productMapper;

    public AdminProductController(
            ProductService productService,
            ProductMapper productMapper) {

        this.productService = productService;
        this.productMapper = productMapper;
    }

    // =========================================================
    // GET ALL PRODUCTS
    // =========================================================
    /*
     * GET /api/admin/products
     *
     * Retrieves all products.
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<Product>>> getAllProducts() {

        List<Product> products =
                productService.getAllProducts();

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Products retrieved successfully",
                        products,
                        null
                )
        );
    }

    // =========================================================
    // SEARCH PRODUCTS
    // =========================================================
    /*
     * GET /api/admin/products/search?keyword=...
     *
     * Searches products by:
     * - name
     * - SKU
     * - category
     * - variant
     */
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<Product>>> searchProducts(
            @RequestParam String keyword) {

        List<Product> products =
                productService.searchProducts(keyword);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Products retrieved successfully",
                        products,
                        null
                )
        );
    }

    // =========================================================
    // GET PRODUCT BY ID
    // =========================================================
    /*
     * GET /api/admin/products/{id}
     *
     * Retrieves a single product.
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getProductById(
            @PathVariable Long id) {

        return productService
                .getProductById(id)
                .map(product ->
                        ResponseEntity.ok(
                                new ApiResponse<>(
                                        true,
                                        "Product retrieved successfully",
                                        product,
                                        null
                                )
                        )
                )
                .orElse(
                        ResponseEntity
                                .status(HttpStatus.NOT_FOUND)
                                .body(
                                        new ApiResponse<>(
                                                false,
                                                "Product not found",
                                                null,
                                                "NOT_FOUND"
                                        )
                                )
                );
    }

    // =========================================================
    // CREATE PRODUCT
    // =========================================================
    /*
     * POST /api/admin/products
     *
     * Creates a new product.
     *
     * Body: mrp + discountPercent. The selling price (price) is
     * calculated by the backend: mrp - mrp * discountPercent / 100.
     */
    @PostMapping
    public ResponseEntity<ApiResponse<Product>> createProduct(
            @RequestBody ProductRequest request) {

        Product savedProduct =
                productService.addProduct(
                        productMapper.toEntity(request),
                        request.getDiscountPercent()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        new ApiResponse<>(
                                true,
                                "Product created successfully",
                                savedProduct,
                                null
                        )
                );
    }

    // =========================================================
    // UPDATE PRODUCT
    // =========================================================
    /*
     * PUT /api/admin/products/{id}
     *
     * Updates an existing product.
     * Send mrp and/or discountPercent to change the price.
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateProduct(
            @PathVariable Long id,
            @RequestBody ProductRequest request) {

        return productService
                .updateProduct(
                        id,
                        productMapper.toEntity(request),
                        request.getDiscountPercent()
                )
                .map(updatedProduct ->
                        ResponseEntity.ok(
                                new ApiResponse<>(
                                        true,
                                        "Product updated successfully",
                                        updatedProduct,
                                        null
                                )
                        )
                )
                .orElse(
                        ResponseEntity
                                .status(HttpStatus.NOT_FOUND)
                                .body(
                                        new ApiResponse<>(
                                                false,
                                                "Product not found",
                                                null,
                                                "NOT_FOUND"
                                        )
                                )
                );
    }

    // =========================================================
    // DELETE PRODUCT
    // =========================================================
    /*
     * DELETE /api/admin/products/{id}
     *
     * Permanently deletes a product from the database.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProduct(
            @PathVariable Long id) {

        boolean deleted =
                productService.deleteProduct(id);

        if (!deleted) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(
                            new ApiResponse<>(
                                    false,
                                    "Product not found",
                                    null,
                                    "NOT_FOUND"
                            )
                    );
        }

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Product deleted successfully",
                        null,
                        null
                )
        );
    }

    // =========================================================
    // ARCHIVE PRODUCT
    // =========================================================
    /*
     * PATCH /api/admin/products/{id}/archive
     *
     * Soft deletes / archives a product.
     *
     * Product remains in database.
     */
    @PatchMapping("/{id}/archive")
    public ResponseEntity<?> archiveProduct(
            @PathVariable Long id) {

        return productService
                .archiveProduct(id)
                .map(archivedProduct ->
                        ResponseEntity.ok(
                                new ApiResponse<>(
                                        true,
                                        "Product archived successfully",
                                        archivedProduct,
                                        null
                                )
                        )
                )
                .orElse(
                        ResponseEntity
                                .status(HttpStatus.NOT_FOUND)
                                .body(
                                        new ApiResponse<>(
                                                false,
                                                "Product not found",
                                                null,
                                                "NOT_FOUND"
                                        )
                                )
                );
    }

    // =========================================================
    // UNARCHIVE PRODUCT
    // =========================================================
    /*
     * PATCH /api/admin/products/{id}/unarchive
     *
     * Unarchives a product and sets status to Draft.
     */
    @PatchMapping("/{id}/unarchive")
    public ResponseEntity<?> unarchiveProduct(
            @PathVariable Long id) {

        return productService
                .unarchiveProduct(id)
                .map(unarchivedProduct ->
                        ResponseEntity.ok(
                                new ApiResponse<>(
                                        true,
                                        "Product unarchived successfully",
                                        unarchivedProduct,
                                        null
                                )
                        )
                )
                .orElse(
                        ResponseEntity
                                .status(HttpStatus.NOT_FOUND)
                                .body(
                                        new ApiResponse<>(
                                                false,
                                                "Product not found",
                                                null,
                                                "NOT_FOUND"
                                        )
                                )
                );
    }
}