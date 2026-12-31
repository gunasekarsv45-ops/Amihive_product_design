package ecommerce_backend.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.entity.Size;
import ecommerce_backend.repository.SizeRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

@Service
public class SizeService {

    private final SizeRepository sizeRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public SizeService(SizeRepository sizeRepository) {
        this.sizeRepository = sizeRepository;
    }

    public Size createSize(Size size) {

        validateName(size.getName());

        String name = size.getName().trim();

        if (sizeRepository.existsByNameIgnoreCase(name)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Size already exists"
            );
        }

        size.setId(null);
        size.setName(name);
        size.setDescription(clean(size.getDescription()));
        size.setCategoryGroup(clean(size.getCategoryGroup()));
        size.setSkuSuffix(normalizeSuffix(size.getSkuSuffix()));
        size.setStatus(normalizeStatus(size.getStatus(), "Active"));

        return withUsage(sizeRepository.save(size));
    }

    public List<Size> getAllSizes() {

        List<Size> sizes = sizeRepository.findAll();

        for (Size size : sizes) {
            withUsage(size);
        }

        return sizes;
    }

    public Size getSizeById(Long id) {

        Size size = sizeRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Size not found"
            ));

        return withUsage(size);
    }

    public Size updateSize(Long id, Size updatedSize) {

        Size existingSize = sizeRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Size not found"
            ));

        validateName(updatedSize.getName());

        String newName = updatedSize.getName().trim();

        sizeRepository.findByNameIgnoreCase(newName)
            .ifPresent(size -> {

                if (!size.getId().equals(id)) {
                    throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Size already exists"
                    );
                }
            });

        existingSize.setName(newName);
        existingSize.setDescription(clean(updatedSize.getDescription()));
        existingSize.setCategoryGroup(clean(updatedSize.getCategoryGroup()));
        existingSize.setSkuSuffix(normalizeSuffix(updatedSize.getSkuSuffix()));
        existingSize.setStatus(
            normalizeStatus(updatedSize.getStatus(), existingSize.getStatus())
        );

        return withUsage(sizeRepository.save(existingSize));
    }

    public void deleteSize(Long id) {

        Size size = sizeRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Size not found"
            ));

        sizeRepository.delete(size);
    }

    // =========================================================
    // HELPERS
    // =========================================================

    // Best-effort usage: products whose variant text contains the size name
    private Size withUsage(Size size) {

        Long count = entityManager.createQuery(
            "select count(p) from Product p " +
            "where p.variant is not null " +
            "and lower(p.variant) like lower(concat('%', :name, '%'))",
            Long.class
        ).setParameter("name", size.getName()).getSingleResult();

        size.setUsageCount(count == null ? 0L : count);

        return size;
    }

    private void validateName(String name) {

        if (name == null || name.trim().isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Size name is required"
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

    private String normalizeSuffix(String suffix) {

        String value = clean(suffix);

        return value == null ? null : value.toUpperCase();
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
}