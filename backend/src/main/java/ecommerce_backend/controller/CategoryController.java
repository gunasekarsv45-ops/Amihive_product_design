package ecommerce_backend.controller;

import java.util.List;
import java.util.Map;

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
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.CategoryRequest;
import ecommerce_backend.dto.CategoryResponse;
import ecommerce_backend.entity.Category;
import ecommerce_backend.service.CategoryService;

@RestController
@RequestMapping("/api/admin/categories")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    // Create category
    @PostMapping
    public ResponseEntity<ApiResponse<CategoryResponse>> createCategory(
            @RequestBody CategoryRequest request) {

        Category created = categoryService.createCategory(toEntity(request));

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(new ApiResponse<>(
                        true,
                        "Category created successfully",
                        categoryService.toAdminResponse(created),
                        null
                ));
    }

    // Get all categories (ordered, with product count)
    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getAllCategories() {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Categories fetched successfully",
                categoryService.getAdminCategories(),
                null
        ));
    }

    // Get category by ID
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CategoryResponse>> getCategoryById(
            @PathVariable Long id) {

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Category fetched successfully",
                categoryService.getAdminCategory(id),
                null
        ));
    }

    // Update category
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CategoryResponse>> updateCategory(
            @PathVariable Long id,
            @RequestBody CategoryRequest request) {

        Category updated = categoryService.updateCategory(id, toEntity(request));

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Category updated successfully",
                categoryService.toAdminResponse(updated),
                null
        ));
    }

    // Show / hide in storefront "Shop by Category"
    // Body: { "active": true }  or  { "status": "ACTIVE" | "INACTIVE" }
    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<CategoryResponse>> updateCategoryStatus(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {

        boolean active;

        if (body.get("active") != null) {
            active = Boolean.parseBoolean(String.valueOf(body.get("active")));
        } else if (body.get("status") != null) {
            String status = String.valueOf(body.get("status")).trim();

            if ("ACTIVE".equalsIgnoreCase(status)) {
                active = true;
            } else if ("INACTIVE".equalsIgnoreCase(status)) {
                active = false;
            } else {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Status must be ACTIVE or INACTIVE");
            }
        } else {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "active (true/false) or status (ACTIVE/INACTIVE) is required");
        }

        Category updated = categoryService.updateCategoryStatus(id, active);

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Category status updated successfully",
                categoryService.toAdminResponse(updated),
                null
        ));
    }

    // Delete category
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCategory(
            @PathVariable Long id) {

        categoryService.deleteCategory(id);

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Category deleted successfully",
                null,
                null
        ));
    }

    private Category toEntity(CategoryRequest request) {

        Category category = new Category();

        category.setName(request.getName());
        category.setDescription(request.getDescription());
        category.setImageUrl(request.getImageUrl());
        category.setLinkUrl(request.getLinkUrl());
        category.setActive(request.getActive());
        category.setSortOrder(request.getSortOrder());

        return category;
    }
}