package ecommerce_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.ProductDetailResponse;
import ecommerce_backend.dto.ProductDetailResponse.VariantInfo;
import ecommerce_backend.dto.SearchDtos.ProductSummary;
import ecommerce_backend.service.StoreProductService;

@RestController
@RequestMapping("/api/store/products")
public class StoreProductController {

    private final StoreProductService storeProductService;

    public StoreProductController(StoreProductService storeProductService) {
        this.storeProductService = storeProductService;
    }

    // GET /api/store/products/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductDetailResponse>> getDetail(
            @PathVariable Long id) {

        return ResponseEntity.ok(new ApiResponse<>(
                true, "Product fetched",
                storeProductService.getDetail(id), null));
    }

    // GET /api/store/products/{id}/variants
    @GetMapping("/{id}/variants")
    public ResponseEntity<ApiResponse<List<VariantInfo>>> getVariants(
            @PathVariable Long id) {

        return ResponseEntity.ok(new ApiResponse<>(
                true, "Variants fetched",
                storeProductService.getVariants(id), null));
    }

    // GET /api/store/products/{id}/related?limit=4
    @GetMapping("/{id}/related")
    public ResponseEntity<ApiResponse<List<ProductSummary>>> getRelated(
            @PathVariable Long id,
            @RequestParam(required = false) Integer limit) {

        return ResponseEntity.ok(new ApiResponse<>(
                true, "Related products fetched",
                storeProductService.getRelated(id, limit), null));
    }
}