package ecommerce_backend.service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.BrandKpiResponse;
import ecommerce_backend.entity.Brand;
import ecommerce_backend.repository.BrandRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

@Service
public class BrandService {

    private final BrandRepository brandRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public BrandService(BrandRepository brandRepository) {
        this.brandRepository = brandRepository;
    }

    public Brand createBrand(Brand brand) {

        validateName(brand.getName());

        String name = brand.getName().trim();

        if (brandRepository.existsByNameIgnoreCase(name)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Brand already exists"
            );
        }

        brand.setId(null);
        brand.setName(name);
        brand.setDescription(clean(brand.getDescription()));
        brand.setCode(normalizeCode(brand.getCode(), null));
        brand.setPrimaryCategory(clean(brand.getPrimaryCategory()));
        brand.setCountryOfOrigin(clean(brand.getCountryOfOrigin()));
        brand.setStatus(normalizeStatus(brand.getStatus(), "Active"));
        brand.setBadgeColor(normalizeHex(brand.getBadgeColor()));
        brand.setEditions(cleanEditions(brand.getEditions()));

        Brand saved = brandRepository.save(brand);

        return withCounts(saved);
    }

    public List<Brand> getAllBrands() {

        List<Brand> brands = brandRepository.findAll();

        for (Brand brand : brands) {
            withCounts(brand);
        }

        return brands;
    }

    public Brand getBrandById(Long id) {

        Brand brand = brandRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Brand not found"
            ));

        return withCounts(brand);
    }

    public Brand updateBrand(Long id, Brand updatedBrand) {

        Brand existingBrand = brandRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Brand not found"
            ));

        validateName(updatedBrand.getName());

        String newName = updatedBrand.getName().trim();

        brandRepository.findByNameIgnoreCase(newName)
            .ifPresent(brand -> {

                if (!brand.getId().equals(id)) {
                    throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Brand already exists"
                    );
                }
            });

        existingBrand.setName(newName);
        existingBrand.setDescription(clean(updatedBrand.getDescription()));
        existingBrand.setCode(normalizeCode(updatedBrand.getCode(), id));
        existingBrand.setPrimaryCategory(clean(updatedBrand.getPrimaryCategory()));
        existingBrand.setCountryOfOrigin(clean(updatedBrand.getCountryOfOrigin()));
        existingBrand.setStatus(
            normalizeStatus(updatedBrand.getStatus(), existingBrand.getStatus())
        );
        existingBrand.setBadgeColor(normalizeHex(updatedBrand.getBadgeColor()));

        // Replace editions list in place (keeps Hibernate collection tracking happy)
        List<String> newEditions = cleanEditions(updatedBrand.getEditions());
        existingBrand.getEditions().clear();
        existingBrand.getEditions().addAll(newEditions);

        Brand saved = brandRepository.save(existingBrand);

        return withCounts(saved);
    }

    public void deleteBrand(Long id) {

        Brand brand = brandRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Brand not found"
            ));

        brandRepository.delete(brand);
    }

    // =========================================================
    // KPIs: Total Brands, Active, Series, Linked Products
    // =========================================================

    public BrandKpiResponse getKpis() {

        List<Brand> brands = brandRepository.findAll();

        long total = brands.size();
        long active = 0;
        long series = 0;

        for (Brand brand : brands) {
            if ("Active".equalsIgnoreCase(brand.getStatus())) {
                active++;
            }
            series += brand.getEditions() == null ? 0 : brand.getEditions().size();
        }

        Long linked = entityManager.createQuery(
            "select count(p) from Product p " +
            "where lower(p.brand) in (select lower(b.name) from Brand b)",
            Long.class
        ).getSingleResult();

        return new BrandKpiResponse(total, active, series, linked == null ? 0 : linked);
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private Brand withCounts(Brand brand) {

        Long count = entityManager.createQuery(
            "select count(p) from Product p where lower(p.brand) = lower(:name)",
            Long.class
        ).setParameter("name", brand.getName()).getSingleResult();

        brand.setProductCount(count == null ? 0L : count);
        brand.setSeriesCount(
            brand.getEditions() == null ? 0 : brand.getEditions().size()
        );

        return brand;
    }

    private void validateName(String name) {

        if (name == null || name.trim().isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Brand name is required"
            );
        }
    }

    private String clean(String value) {

        if (value == null) {
            return null;
        }

        String trimmed = value.trim();

        return trimmed.isEmpty() ? null : trimmed;
    }

    private String normalizeCode(String code, Long currentId) {

        String value = clean(code);

        if (value == null) {
            return null;
        }

        value = value.toUpperCase();

        for (Brand other : brandRepository.findAll()) {

            if (other.getCode() != null
                    && other.getCode().equalsIgnoreCase(value)
                    && (currentId == null || !other.getId().equals(currentId))) {

                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Brand code already exists"
                );
            }
        }

        return value;
    }

    private String normalizeStatus(String status, String fallback) {

        String value = clean(status);

        if (value == null) {
            return fallback;
        }

        if (value.equalsIgnoreCase("Active")) {
            return "Active";
        }

        if (value.equalsIgnoreCase("Inactive")) {
            return "Inactive";
        }

        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Invalid status. Use Active or Inactive"
        );
    }

    private String normalizeHex(String hex) {

        String value = clean(hex);

        if (value == null) {
            return null;
        }

        if (!value.startsWith("#")) {
            value = "#" + value;
        }

        if (!value.matches("^#[0-9A-Fa-f]{6}$")) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid badge color. Use format #RRGGBB"
            );
        }

        return value.toLowerCase();
    }

    private List<String> cleanEditions(List<String> editions) {

        Map<String, String> unique = new LinkedHashMap<>();

        if (editions != null) {
            for (String edition : editions) {

                String value = clean(edition);

                if (value != null) {
                    unique.putIfAbsent(value.toLowerCase(), value);
                }
            }
        }

        return new ArrayList<>(unique.values());
    }
}