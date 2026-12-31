package ecommerce_backend.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.entity.Color;
import ecommerce_backend.repository.ColorRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

@Service
public class ColorService {

    private final ColorRepository colorRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public ColorService(ColorRepository colorRepository) {
        this.colorRepository = colorRepository;
    }

    public Color createColor(Color color) {

        validateName(color.getName());

        String name = color.getName().trim();

        if (colorRepository.existsByNameIgnoreCase(name)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Color already exists"
            );
        }

        color.setId(null);
        color.setName(name);

        if (color.getHexCode() != null) {
            color.setHexCode(normalizeHexCode(color.getHexCode()));
        }

        if (color.getDescription() != null) {
            color.setDescription(color.getDescription().trim());
        }

        color.setStatus(normalizeStatus(color.getStatus(), "Active"));

        return withUsage(colorRepository.save(color));
    }

    public List<Color> getAllColors() {

        List<Color> colors = colorRepository.findAll();

        for (Color color : colors) {
            withUsage(color);
        }

        return colors;
    }

    public Color getColorById(Long id) {

        Color color = colorRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Color not found"
            ));

        return withUsage(color);
    }

    public Color updateColor(Long id, Color updatedColor) {

        Color existingColor = colorRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Color not found"
            ));

        validateName(updatedColor.getName());

        String newName = updatedColor.getName().trim();

        colorRepository.findByNameIgnoreCase(newName)
            .ifPresent(color -> {

                if (!color.getId().equals(id)) {
                    throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Color already exists"
                    );
                }
            });

        existingColor.setName(newName);

        if (updatedColor.getHexCode() != null) {
            existingColor.setHexCode(
                normalizeHexCode(updatedColor.getHexCode())
            );
        } else {
            existingColor.setHexCode(null);
        }

        if (updatedColor.getDescription() != null) {
            existingColor.setDescription(
                updatedColor.getDescription().trim()
            );
        } else {
            existingColor.setDescription(null);
        }

        existingColor.setStatus(
            normalizeStatus(updatedColor.getStatus(), existingColor.getStatus())
        );

        return withUsage(colorRepository.save(existingColor));
    }

    public void deleteColor(Long id) {

        Color color = colorRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Color not found"
            ));

        colorRepository.delete(color);
    }

    // =========================================================
    // HELPERS
    // =========================================================

    // Best-effort usage: products whose variant text contains the color name
    private Color withUsage(Color color) {

        Long count = entityManager.createQuery(
            "select count(p) from Product p " +
            "where p.variant is not null " +
            "and lower(p.variant) like lower(concat('%', :name, '%'))",
            Long.class
        ).setParameter("name", color.getName()).getSingleResult();

        color.setUsageCount(count == null ? 0L : count);

        return color;
    }

    private void validateName(String name) {

        if (name == null || name.trim().isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Color name is required"
            );
        }
    }

    private String normalizeStatus(String status, String fallback) {

        if (status == null || status.trim().isEmpty()) {
            return fallback;
        }

        String value = status.trim();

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

    private String normalizeHexCode(String hexCode) {

        String value = hexCode.trim();

        if (value.isEmpty()) {
            return null;
        }

        if (!value.startsWith("#")) {
            value = "#" + value;
        }

        if (!value.matches("^#[0-9A-Fa-f]{6}$")) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid hex code. Use format #RRGGBB"
            );
        }

        return value.toUpperCase();
    }
}