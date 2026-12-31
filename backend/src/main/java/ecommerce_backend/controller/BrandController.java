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
import ecommerce_backend.dto.BrandKpiResponse;
import ecommerce_backend.entity.Brand;
import ecommerce_backend.service.BrandService;

@RestController
@RequestMapping("/api/admin/brands")
public class BrandController {

    private final BrandService brandService;

    public BrandController(BrandService brandService) {
        this.brandService = brandService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Brand>> createBrand(
            @RequestBody Brand brand) {

        Brand created = brandService.createBrand(brand);

        ApiResponse<Brand> response = new ApiResponse<>(
            true,
            "Brand created successfully",
            created,
            null
        );

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(response);
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Brand>>> getAllBrands() {

        List<Brand> brands = brandService.getAllBrands();

        ApiResponse<List<Brand>> response = new ApiResponse<>(
            true,
            "Brands fetched successfully",
            brands,
            null
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/kpis")
    public ResponseEntity<ApiResponse<BrandKpiResponse>> getBrandKpis() {

        BrandKpiResponse kpis = brandService.getKpis();

        ApiResponse<BrandKpiResponse> response = new ApiResponse<>(
            true,
            "Brand KPIs fetched successfully",
            kpis,
            null
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Brand>> getBrandById(
            @PathVariable Long id) {

        Brand brand = brandService.getBrandById(id);

        ApiResponse<Brand> response = new ApiResponse<>(
            true,
            "Brand fetched successfully",
            brand,
            null
        );

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Brand>> updateBrand(
            @PathVariable Long id,
            @RequestBody Brand brand) {

        Brand updated = brandService.updateBrand(id, brand);

        ApiResponse<Brand> response = new ApiResponse<>(
            true,
            "Brand updated successfully",
            updated,
            null
        );

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteBrand(
            @PathVariable Long id) {

        brandService.deleteBrand(id);

        ApiResponse<Void> response = new ApiResponse<>(
            true,
            "Brand deleted successfully",
            null,
            null
        );

        return ResponseEntity.ok(response);
    }
}