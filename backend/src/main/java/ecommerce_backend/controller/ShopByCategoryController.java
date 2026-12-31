package ecommerce_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.ShopByCategoryCard;
import ecommerce_backend.service.CategoryService;

/*
 * Public storefront API for the Home page "Shop by Category" section.
 * GET /api/home/** is already public in SecurityConfig, so no change needed there.
 */
@RestController
@RequestMapping("/api/home")
public class ShopByCategoryController {

    private final CategoryService categoryService;

    public ShopByCategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping("/shop-by-category")
    public ResponseEntity<ApiResponse<List<ShopByCategoryCard>>> getShopByCategory() {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Shop by category retrieved successfully",
                categoryService.getShopByCategory(),
                null));
    }
}