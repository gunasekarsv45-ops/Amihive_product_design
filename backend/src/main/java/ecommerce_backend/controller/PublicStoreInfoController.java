package ecommerce_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.service.StoreSettingsService;

@RestController
@RequestMapping("/api/public/store-info")
public class PublicStoreInfoController {

    private final StoreSettingsService storeSettingsService;

    public PublicStoreInfoController(
            StoreSettingsService storeSettingsService) {

        this.storeSettingsService = storeSettingsService;
    }

    @GetMapping
    public ResponseEntity<?> getStoreInfo() {

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Store info retrieved successfully",
                        storeSettingsService.getPublicInfo(),
                        null
                )
        );
    }
}