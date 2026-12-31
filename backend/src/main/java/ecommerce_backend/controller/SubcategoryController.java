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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.entity.Subcategory;
import ecommerce_backend.service.SubcategoryService;

@RestController
@RequestMapping("/api/admin/subcategories")
public class SubcategoryController {

    private final SubcategoryService subcategoryService;

    public SubcategoryController(
            SubcategoryService subcategoryService) {

        this.subcategoryService = subcategoryService;
    }

    // Create subcategory
    @PostMapping
    public ResponseEntity<ApiResponse<Subcategory>> createSubcategory(
            @RequestParam Long categoryId,
            @RequestBody Subcategory subcategory) {

        Subcategory created =
                subcategoryService.createSubcategory(
                        categoryId,
                        subcategory
                );

        ApiResponse<Subcategory> response =
                new ApiResponse<>(
                        true,
                        "Subcategory created successfully",
                        created,
                        null
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Get all subcategories
    @GetMapping
    public ResponseEntity<ApiResponse<List<Subcategory>>>
            getAllSubcategories() {

        List<Subcategory> subcategories =
                subcategoryService.getAllSubcategories();

        ApiResponse<List<Subcategory>> response =
                new ApiResponse<>(
                        true,
                        "Subcategories fetched successfully",
                        subcategories,
                        null
                );

        return ResponseEntity.ok(response);
    }

    // Get subcategories by category
    @GetMapping("/category/{categoryId}")
    public ResponseEntity<ApiResponse<List<Subcategory>>>
            getSubcategoriesByCategory(
                    @PathVariable Long categoryId) {

        List<Subcategory> subcategories =
                subcategoryService
                        .getSubcategoriesByCategory(categoryId);

        ApiResponse<List<Subcategory>> response =
                new ApiResponse<>(
                        true,
                        "Subcategories fetched successfully",
                        subcategories,
                        null
                );

        return ResponseEntity.ok(response);
    }

    // Get subcategory by ID
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Subcategory>>
            getSubcategoryById(
                    @PathVariable Long id) {

        Subcategory subcategory =
                subcategoryService.getSubcategoryById(id);

        ApiResponse<Subcategory> response =
                new ApiResponse<>(
                        true,
                        "Subcategory fetched successfully",
                        subcategory,
                        null
                );

        return ResponseEntity.ok(response);
    }

    // Update subcategory
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Subcategory>>
            updateSubcategory(
                    @PathVariable Long id,
                    @RequestParam Long categoryId,
                    @RequestBody Subcategory subcategory) {

        Subcategory updated =
                subcategoryService.updateSubcategory(
                        id,
                        categoryId,
                        subcategory
                );

        ApiResponse<Subcategory> response =
                new ApiResponse<>(
                        true,
                        "Subcategory updated successfully",
                        updated,
                        null
                );

        return ResponseEntity.ok(response);
    }

    // Delete subcategory
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>>
            deleteSubcategory(
                    @PathVariable Long id) {

        subcategoryService.deleteSubcategory(id);

        ApiResponse<Void> response =
                new ApiResponse<>(
                        true,
                        "Subcategory deleted successfully",
                        null,
                        null
                );

        return ResponseEntity.ok(response);
    }
}