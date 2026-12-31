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
import ecommerce_backend.entity.Color;
import ecommerce_backend.service.ColorService;

@RestController
@RequestMapping("/api/admin/colors")
public class ColorController {

    private final ColorService colorService;

    public ColorController(ColorService colorService) {
        this.colorService = colorService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Color>> createColor(
            @RequestBody Color color) {

        Color created = colorService.createColor(color);

        ApiResponse<Color> response = new ApiResponse<>(
            true,
            "Color created successfully",
            created,
            null
        );

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(response);
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Color>>> getAllColors() {

        List<Color> colors = colorService.getAllColors();

        ApiResponse<List<Color>> response = new ApiResponse<>(
            true,
            "Colors fetched successfully",
            colors,
            null
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Color>> getColorById(
            @PathVariable Long id) {

        Color color = colorService.getColorById(id);

        ApiResponse<Color> response = new ApiResponse<>(
            true,
            "Color fetched successfully",
            color,
            null
        );

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Color>> updateColor(
            @PathVariable Long id,
            @RequestBody Color color) {

        Color updated = colorService.updateColor(id, color);

        ApiResponse<Color> response = new ApiResponse<>(
            true,
            "Color updated successfully",
            updated,
            null
        );

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteColor(
            @PathVariable Long id) {

        colorService.deleteColor(id);

        ApiResponse<Void> response = new ApiResponse<>(
            true,
            "Color deleted successfully",
            null,
            null
        );

        return ResponseEntity.ok(response);
    }
}