package ecommerce_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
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
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;
    private final ProductMapper productMapper;

    public ProductController(
            ProductService productService,
            ProductMapper productMapper) {

        this.productService = productService;
        this.productMapper = productMapper;
    }

    // =========================================================
    // EXISTING API - ADD PRODUCT
    // POST /api/products
    // =========================================================

    @PostMapping
    public ResponseEntity<ApiResponse<Product>> addProduct(
            @RequestBody ProductRequest request) {

        Product savedProduct =
                productService.addProduct(
                        productMapper.toEntity(request)
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Product added successfully",
                        savedProduct,
                        null
                )
        );
    }

    // =========================================================
    // EXISTING API - GET ALL PRODUCTS
    // GET /api/products
    // =========================================================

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
    // EXISTING API - SEARCH PRODUCTS
    // GET /api/products/search?keyword=...
    // =========================================================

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
    // EXISTING API - GET PRODUCT BY ID
    // GET /api/products/{id}
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<?> getProductById(
            @PathVariable Long id) {

        return productService.getProductById(id)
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
                        ResponseEntity.status(404)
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
    // NEW API - UPDATE PRODUCT
    // PUT /api/products/{id}
    // =========================================================

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProduct(
            @PathVariable Long id,
            @RequestBody ProductRequest request) {

        return productService.updateProduct(
                        id,
                        productMapper.toEntity(request)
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
                        ResponseEntity.status(404)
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
    // NEW API - ARCHIVE PRODUCT
    // PATCH /api/products/{id}/archive
    // =========================================================

    @PatchMapping("/{id}/archive")
    public ResponseEntity<?> archiveProduct(
            @PathVariable Long id) {

        return productService.archiveProduct(id)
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
                        ResponseEntity.status(404)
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
    @PatchMapping("/{id}/unarchive")
    public ResponseEntity<?> unarchiveProduct(
            @PathVariable Long id) {

        return productService.unarchiveProduct(id)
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
                        ResponseEntity.status(404)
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