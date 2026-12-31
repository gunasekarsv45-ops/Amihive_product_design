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
import ecommerce_backend.dto.SizeRequest;
import ecommerce_backend.entity.Size;
import ecommerce_backend.service.SizeService;

@RestController
@RequestMapping("/api/admin/sizes")
public class SizeController {

    private final SizeService sizeService;

    public SizeController(SizeService sizeService) {
        this.sizeService = sizeService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Size>> createSize(
            @RequestBody SizeRequest request) {

        Size created = sizeService.createSize(request.toEntity());

        ApiResponse<Size> response = new ApiResponse<>(
            true,
            "Size created successfully",
            created,
            null
        );

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(response);
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Size>>> getAllSizes() {

        List<Size> sizes = sizeService.getAllSizes();

        ApiResponse<List<Size>> response = new ApiResponse<>(
            true,
            "Sizes fetched successfully",
            sizes,
            null
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Size>> getSizeById(
            @PathVariable Long id) {

        Size size = sizeService.getSizeById(id);

        ApiResponse<Size> response = new ApiResponse<>(
            true,
            "Size fetched successfully",
            size,
            null
        );

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Size>> updateSize(
            @PathVariable Long id,
            @RequestBody SizeRequest request) {

        Size updated = sizeService.updateSize(id, request.toEntity());

        ApiResponse<Size> response = new ApiResponse<>(
            true,
            "Size updated successfully",
            updated,
            null
        );

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteSize(
            @PathVariable Long id) {

        sizeService.deleteSize(id);

        ApiResponse<Void> response = new ApiResponse<>(
            true,
            "Size deleted successfully",
            null,
            null
        );

        return ResponseEntity.ok(response);
    }
}