package ecommerce_backend.service;

import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.entity.Category;
import ecommerce_backend.entity.Subcategory;
import ecommerce_backend.repository.CategoryRepository;
import ecommerce_backend.repository.SubcategoryRepository;

@Service
public class SubcategoryService {

    private final SubcategoryRepository subcategoryRepository;
    private final CategoryRepository categoryRepository;
    private final JdbcTemplate jdbcTemplate;

    public SubcategoryService(
            SubcategoryRepository subcategoryRepository,
            CategoryRepository categoryRepository,
            JdbcTemplate jdbcTemplate) {

        this.subcategoryRepository = subcategoryRepository;
        this.categoryRepository = categoryRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    // Create subcategory
    public Subcategory createSubcategory(
            Long categoryId,
            Subcategory subcategory) {

        validateName(subcategory.getName());

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Category not found"
                ));

        String name = subcategory.getName().trim();

        if (subcategoryRepository
                .existsByNameIgnoreCaseAndCategoryId(
                        name,
                        categoryId)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Subcategory already exists in this category"
            );
        }

        subcategory.setName(name);
        subcategory.setCategory(category);

        if (subcategory.getCatalogSection() != null) {
            subcategory.setCatalogSection(
                    subcategory.getCatalogSection().trim()
            );
        }

        if (subcategory.getCatalogSubPath() != null) {
            subcategory.setCatalogSubPath(
                    subcategory.getCatalogSubPath().trim()
            );
        }

        if (subcategory.getDescription() != null) {
            subcategory.setDescription(
                    subcategory.getDescription().trim()
            );
        }

        Subcategory saved = subcategoryRepository.save(subcategory);

        return withCount(saved, productCounts());
    }

    // Get all subcategories
    public List<Subcategory> getAllSubcategories() {

        Map<String, Long> counts = productCounts();

        List<Subcategory> list = subcategoryRepository.findAll();
        list.forEach(s -> withCount(s, counts));

        return list;
    }

    // Get subcategories by category
    public List<Subcategory> getSubcategoriesByCategory(
            Long categoryId) {

        if (!categoryRepository.existsById(categoryId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Category not found"
            );
        }

        Map<String, Long> counts = productCounts();

        List<Subcategory> list =
                subcategoryRepository.findByCategoryId(categoryId);
        list.forEach(s -> withCount(s, counts));

        return list;
    }

    // Get subcategory by ID
    public Subcategory getSubcategoryById(Long id) {

        Subcategory subcategory = findOrThrow(id);

        return withCount(subcategory, productCounts());
    }

    // Update subcategory
    public Subcategory updateSubcategory(
            Long id,
            Long categoryId,
            Subcategory updatedSubcategory) {

        Subcategory existing = findOrThrow(id);

        validateName(updatedSubcategory.getName());

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Category not found"
                ));

        String newName =
                updatedSubcategory.getName().trim();

        subcategoryRepository
                .findByNameIgnoreCaseAndCategoryId(
                        newName,
                        categoryId)
                .ifPresent(existingSubcategory -> {

                    if (!existingSubcategory.getId().equals(id)) {

                        throw new ResponseStatusException(
                                HttpStatus.CONFLICT,
                                "Subcategory already exists in this category"
                        );
                    }
                });

        existing.setName(newName);
        existing.setCategory(category);

        if (updatedSubcategory.getCatalogSection() != null) {
            existing.setCatalogSection(
                    updatedSubcategory
                            .getCatalogSection()
                            .trim()
            );
        } else {
            existing.setCatalogSection(null);
        }

        if (updatedSubcategory.getCatalogSubPath() != null) {
            existing.setCatalogSubPath(
                    updatedSubcategory
                            .getCatalogSubPath()
                            .trim()
            );
        } else {
            existing.setCatalogSubPath(null);
        }

        if (updatedSubcategory.getDescription() != null) {
            existing.setDescription(
                    updatedSubcategory
                            .getDescription()
                            .trim()
            );
        } else {
            existing.setDescription(null);
        }

        Subcategory saved = subcategoryRepository.save(existing);

        return withCount(saved, productCounts());
    }

    // Delete subcategory
    public void deleteSubcategory(Long id) {

        Subcategory subcategory = findOrThrow(id);

        subcategoryRepository.delete(subcategory);
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private Subcategory findOrThrow(Long id) {

        return subcategoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Subcategory not found"
                ));
    }

    // Published, non-archived products grouped by catalog_path
    // ("Mens Watches > Chronograph"). Same publish rule that
    // CategoryService uses for parent category counts.
    private Map<String, Long> productCounts() {

        String sql =
                "SELECT LOWER(TRIM(catalog_path)) AS path, COUNT(*) AS cnt "
              + "FROM products "
              + "WHERE catalog_path IS NOT NULL "
              + "AND COALESCE(archived, false) = false "
              + "AND LOWER(status) = 'published' "
              + "GROUP BY LOWER(TRIM(catalog_path))";

        Map<String, Long> counts = new HashMap<>();

        jdbcTemplate.query(sql, rs -> {
            counts.put(rs.getString("path"), rs.getLong("cnt"));
        });

        return counts;
    }

    private Subcategory withCount(
            Subcategory subcategory,
            Map<String, Long> counts) {

        long count = 0L;

        if (subcategory.getName() != null
                && subcategory.getCategory() != null
                && subcategory.getCategory().getName() != null) {

            String key =
                    subcategory.getCategory().getName()
                            .trim().toLowerCase(Locale.ROOT)
                    + " > "
                    + subcategory.getName()
                            .trim().toLowerCase(Locale.ROOT);

            count = counts.getOrDefault(key, 0L);
        }

        subcategory.setProductCount(count);

        return subcategory;
    }

    private void validateName(String name) {

        if (name == null || name.trim().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Subcategory name is required"
            );
        }
    }
}