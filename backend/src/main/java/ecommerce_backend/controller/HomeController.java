package ecommerce_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.HomeDtos.BrandCard;
import ecommerce_backend.dto.HomeDtos.BudgetTier;
import ecommerce_backend.dto.HomeDtos.CategoryCard;
import ecommerce_backend.dto.HomeDtos.ContentItem;
import ecommerce_backend.dto.HomeDtos.HomeBanner;
import ecommerce_backend.dto.HomeDtos.ProductCard;
import ecommerce_backend.dto.HomeDtos.ProductIdsRequest;
import ecommerce_backend.dto.HomeDtos.ReviewCard;
import ecommerce_backend.dto.HomeDtos.ReviewSummary;
import ecommerce_backend.dto.HomeDtos.StoreInfo;
import ecommerce_backend.dto.HomeDtos.SubcategoryCard;
import ecommerce_backend.dto.HomeDtos.ValueDeal;
import ecommerce_backend.service.HomeService;

@RestController
@RequestMapping("/api/home")
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173"
})
public class HomeController {

    private final HomeService homeService;

    public HomeController(HomeService homeService) {
        this.homeService = homeService;
    }

    private int clamp(int limit) {
        return Math.max(1, Math.min(limit, 24));
    }

    @GetMapping("/banners")
    public ResponseEntity<ApiResponse<List<HomeBanner>>> getBanners(
            @RequestParam(required = false) String placement,
            @RequestParam(required = false) String device) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Home banners retrieved successfully",
                homeService.getHomeBanners(placement, device),
                null));
    }

    @GetMapping("/value-deal")
    public ResponseEntity<ApiResponse<ValueDeal>> getValueDeal() {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Value deal retrieved successfully",
                homeService.getValueDeal(),
                null));
    }

    @GetMapping("/content")
    public ResponseEntity<ApiResponse<List<ContentItem>>> getContent(
            @RequestParam String section) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Home content retrieved successfully",
                homeService.getContent(section),
                null));
    }

    @GetMapping("/review-summary")
    public ResponseEntity<ApiResponse<ReviewSummary>> getReviewSummary() {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Review summary retrieved successfully",
                homeService.getReviewSummary(),
                null));
    }

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<CategoryCard>>> getCategories() {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Categories retrieved successfully",
                homeService.getCategories(),
                null));
    }

    @GetMapping("/subcategories")
    public ResponseEntity<ApiResponse<List<SubcategoryCard>>> getSubcategories(
            @RequestParam(required = false) Long categoryId) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Subcategories retrieved successfully",
                homeService.getSubcategories(categoryId),
                null));
    }

    @GetMapping("/subcategories/{id}/products")
    public ResponseEntity<ApiResponse<List<ProductCard>>> getSubcategoryProducts(
            @PathVariable Long id,
            @RequestParam(defaultValue = "24") int limit) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Subcategory products retrieved successfully",
                homeService.getSubcategoryProducts(id, clamp(limit)),
                null));
    }

    @GetMapping("/brands")
    public ResponseEntity<ApiResponse<List<BrandCard>>> getBrands() {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Brands retrieved successfully",
                homeService.getBrands(),
                null));
    }

    @GetMapping("/store-info")
    public ResponseEntity<ApiResponse<StoreInfo>> getStoreInfo() {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Store info retrieved successfully",
                homeService.getStoreInfo(),
                null));
    }

    @GetMapping("/flash-deals")
    public ResponseEntity<ApiResponse<List<ProductCard>>> getFlashDeals(
            @RequestParam(defaultValue = "5") int limit) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Flash deals retrieved successfully",
                homeService.getFlashDeals(clamp(limit)),
                null));
    }

    @GetMapping("/bestsellers")
    public ResponseEntity<ApiResponse<List<ProductCard>>> getBestsellers(
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "8") int limit) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Bestsellers retrieved successfully",
                homeService.getBestsellers(category, clamp(limit)),
                null));
    }

    @GetMapping("/new-arrivals")
    public ResponseEntity<ApiResponse<List<ProductCard>>> getNewArrivals(
            @RequestParam(defaultValue = "5") int limit) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "New arrivals retrieved successfully",
                homeService.getNewArrivals(clamp(limit)),
                null));
    }

    @GetMapping("/recommended")
    public ResponseEntity<ApiResponse<List<ProductCard>>> getRecommended(
            @RequestParam(defaultValue = "5") int limit) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Recommended products retrieved successfully",
                homeService.getRecommended(clamp(limit)),
                null));
    }

    @PostMapping("/products/by-ids")
    public ResponseEntity<ApiResponse<List<ProductCard>>> getProductsByIds(
            @RequestBody ProductIdsRequest request) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Products retrieved successfully",
                homeService.getProductsByIds(request.ids()),
                null));
    }

    @GetMapping("/budget-tiers")
    public ResponseEntity<ApiResponse<List<BudgetTier>>> getBudgetTiers() {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Budget tiers retrieved successfully",
                homeService.getBudgetTiers(),
                null));
    }

    @GetMapping("/reviews")
    public ResponseEntity<ApiResponse<List<ReviewCard>>> getReviews(
            @RequestParam(defaultValue = "8") int limit) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Reviews retrieved successfully",
                homeService.getFeaturedReviews(clamp(limit)),
                null));
    }
}