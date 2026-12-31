package ecommerce_backend.service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.CategoryResponse;
import ecommerce_backend.dto.ShopByCategoryCard;
import ecommerce_backend.entity.Category;
import ecommerce_backend.entity.Subcategory;
import ecommerce_backend.repository.CategoryRepository;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.SubcategoryRepository;

@Service
public class CategoryService {

    private static final int MAX_DESCRIPTION_LENGTH = 255;
    private static final int MAX_IMAGE_URL_LENGTH = 2000;
    private static final int MAX_LINK_URL_LENGTH = 500;

    private final CategoryRepository categoryRepository;
    private final SubcategoryRepository subcategoryRepository;
    private final ProductRepository productRepository;

    public CategoryService(
            CategoryRepository categoryRepository,
            SubcategoryRepository subcategoryRepository,
            ProductRepository productRepository) {

        this.categoryRepository = categoryRepository;
        this.subcategoryRepository = subcategoryRepository;
        this.productRepository = productRepository;
    }

    // =========================================================
    // CREATE
    // =========================================================

    public Category createCategory(Category category) {

        if (category.getName() == null ||
                category.getName().trim().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Category name is required"
            );
        }

        String name = category.getName().trim();

        if (categoryRepository.existsByNameIgnoreCase(name)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Category already exists"
            );
        }

        category.setName(name);
        category.setDescription(cleanDescription(category.getDescription()));
        category.setImageUrl(cleanImageUrl(category.getImageUrl()));
        category.setLinkUrl(cleanLinkUrl(category.getLinkUrl()));

        if (category.getActive() == null) {
            category.setActive(true);
        }

        // New category goes to the end of the storefront section
        // unless the admin gave a position.
        if (category.getSortOrder() == null) {
            category.setSortOrder(nextSortOrder());
        }

        return categoryRepository.save(category);
    }

    // =========================================================
    // READ
    // =========================================================

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public Category getCategoryById(Long id) {

        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Category not found"
                ));
    }

    // Admin Categories page list: ordered, with live product count
    public List<CategoryResponse> getAdminCategories() {

        Map<String, Long> counts = productCounts();

        return categoryRepository.findAll()
                .stream()
                .sorted(byDisplayOrder())
                .map(c -> toResponse(c, counts))
                .toList();
    }

    public CategoryResponse getAdminCategory(Long id) {
        return toResponse(getCategoryById(id), productCounts());
    }

    // Storefront "Shop by Category" cards: active only, ordered
    public List<ShopByCategoryCard> getShopByCategory() {

        Map<String, Long> counts = productCounts();

        return categoryRepository.findAll()
                .stream()
                .filter(this::isActive)
                .sorted(byDisplayOrder())
                .map(c -> {
                    long count = countFor(c, counts);

                    return new ShopByCategoryCard(
                            c.getId(),
                            c.getName(),
                            c.getDescription(),
                            c.getImageUrl(),
                            effectiveLink(c),
                            count,
                            badge(count),
                            sortOf(c));
                })
                .toList();
    }

    public CategoryResponse toAdminResponse(Category category) {
        return toResponse(category, productCounts());
    }

    // =========================================================
    // UPDATE
    // =========================================================

    public Category updateCategory(Long id, Category updatedCategory) {

        Category existingCategory = getCategoryById(id);

        if (updatedCategory.getName() == null ||
                updatedCategory.getName().trim().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Category name is required"
            );
        }

        String newName = updatedCategory.getName().trim();

        categoryRepository.findByNameIgnoreCase(newName)
                .ifPresent(category -> {

                    if (!category.getId().equals(id)) {

                        throw new ResponseStatusException(
                                HttpStatus.CONFLICT,
                                "Category already exists"
                        );
                    }
                });

        existingCategory.setName(newName);

        existingCategory.setDescription(
                cleanDescription(updatedCategory.getDescription())
        );

        // Fields below change only when the request actually sends them,
        // so older admin forms do not wipe them.
        if (updatedCategory.getImageUrl() != null) {
            existingCategory.setImageUrl(
                    cleanImageUrl(updatedCategory.getImageUrl())
            );
        }

        if (updatedCategory.getLinkUrl() != null) {
            existingCategory.setLinkUrl(
                    cleanLinkUrl(updatedCategory.getLinkUrl())
            );
        }

        if (updatedCategory.getActive() != null) {
            existingCategory.setActive(updatedCategory.getActive());
        }

        if (updatedCategory.getSortOrder() != null) {
            existingCategory.setSortOrder(updatedCategory.getSortOrder());
        }

        return categoryRepository.save(existingCategory);
    }

    public Category updateCategoryStatus(Long id, boolean active) {

        Category category = getCategoryById(id);
        category.setActive(active);

        return categoryRepository.save(category);
    }

    // =========================================================
    // DELETE (cascades to all of its subcategories)
    // =========================================================

    @Transactional
    public void deleteCategory(Long id) {

        Category category = getCategoryById(id);

        // Delete child subcategories first, otherwise the
        // subcategories.category_id foreign key blocks the delete.
        List<Subcategory> subcategories =
                subcategoryRepository.findByCategoryId(id);

        if (!subcategories.isEmpty()) {
            subcategoryRepository.deleteAll(subcategories);
            subcategoryRepository.flush();
        }

        categoryRepository.delete(category);
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private CategoryResponse toResponse(Category c, Map<String, Long> counts) {

        long count = countFor(c, counts);
        boolean active = isActive(c);

        return new CategoryResponse(
                c.getId(),
                c.getName(),
                c.getDescription(),
                c.getImageUrl(),
                effectiveLink(c),
                active,
                active ? "ACTIVE" : "INACTIVE",
                sortOf(c),
                count,
                badge(count));
    }

    // Published, non-archived products grouped by category name
    // (same rule the storefront Home page uses for its counts).
    private Map<String, Long> productCounts() {

        return productRepository.findAll()
                .stream()
                .filter(p -> p != null
                        && !Boolean.TRUE.equals(p.getArchived())
                        && "Published".equalsIgnoreCase(p.getStatus()))
                .filter(p -> p.getCategory() != null
                        && !p.getCategory().isBlank())
                .collect(Collectors.groupingBy(
                        p -> p.getCategory().trim().toLowerCase(Locale.ROOT),
                        Collectors.counting()));
    }

    private long countFor(Category c, Map<String, Long> counts) {

        if (c.getName() == null) {
            return 0L;
        }

        return counts.getOrDefault(
                c.getName().trim().toLowerCase(Locale.ROOT),
                0L);
    }

    private String badge(long count) {
        return count + (count == 1 ? " Piece" : " Pieces");
    }

    private boolean isActive(Category c) {
        return c.getActive() == null || c.getActive();
    }

    private int sortOf(Category c) {
        return c.getSortOrder() == null ? 0 : c.getSortOrder();
    }

    private Comparator<Category> byDisplayOrder() {

        return Comparator
                .comparingInt(this::sortOf)
                .thenComparing(Category::getId);
    }

    private int nextSortOrder() {

        return categoryRepository.findAll()
                .stream()
                .mapToInt(this::sortOf)
                .max()
                .orElse(0) + 1;
    }

    private String effectiveLink(Category c) {

        if (c.getLinkUrl() != null && !c.getLinkUrl().isBlank()) {
            return c.getLinkUrl().trim();
        }

        String name = c.getName() == null ? "" : c.getName().trim();

        return "/products?category="
                + URLEncoder.encode(name, StandardCharsets.UTF_8)
                        .replace("+", "%20");
    }

    private String cleanDescription(String value) {

        if (value == null || value.trim().isEmpty()) {
            return null;
        }

        String text = value.trim();

        if (text.length() > MAX_DESCRIPTION_LENGTH) {
            throw bad("Description must be " + MAX_DESCRIPTION_LENGTH
                    + " characters or fewer");
        }

        return text;
    }

    private String cleanImageUrl(String value) {

        if (value == null || value.trim().isEmpty()) {
            return null;
        }

        String url = value.trim();

        if (url.toLowerCase(Locale.ROOT).startsWith("data:")) {
            throw bad("Upload the image file instead of pasting inline base64 data");
        }

        if (url.length() > MAX_IMAGE_URL_LENGTH) {
            throw bad("Image URL must be " + MAX_IMAGE_URL_LENGTH
                    + " characters or fewer");
        }

        return url;
    }

    private String cleanLinkUrl(String value) {

        if (value == null || value.trim().isEmpty()) {
            return null;
        }

        String url = value.trim();

        if (url.length() > MAX_LINK_URL_LENGTH) {
            throw bad("Target link must be " + MAX_LINK_URL_LENGTH
                    + " characters or fewer");
        }

        String lower = url.toLowerCase(Locale.ROOT);

        if (!url.startsWith("/")
                && !lower.startsWith("http://")
                && !lower.startsWith("https://")) {

            throw bad("Target link must start with / or http(s)://");
        }

        return url;
    }

    private ResponseStatusException bad(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}