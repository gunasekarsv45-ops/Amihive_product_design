package ecommerce_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.BrandLogoResponse;
import ecommerce_backend.service.BrandLogoService;

@RestController
@RequestMapping("/api/home")
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173"
})
public class HomeBrandLogoController {

    private final BrandLogoService brandLogoService;

    public HomeBrandLogoController(BrandLogoService brandLogoService) {
        this.brandLogoService = brandLogoService;
    }

    // GET /api/home/brand-logos?device=Desktop  (public, max 7 logos)
    @GetMapping("/brand-logos")
    public ResponseEntity<ApiResponse<List<BrandLogoResponse>>> getBrandLogos(
            @RequestParam(required = false) String device) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Brand logos retrieved successfully",
                brandLogoService.getBrandLogos(device),
                null));
    }
}