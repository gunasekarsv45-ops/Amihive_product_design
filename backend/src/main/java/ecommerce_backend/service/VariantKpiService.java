package ecommerce_backend.service;

import org.springframework.stereotype.Service;

import ecommerce_backend.dto.VariantKpiResponse;
import ecommerce_backend.repository.ColorRepository;
import ecommerce_backend.repository.SizeRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

@Service
public class VariantKpiService {

    private final ColorRepository colorRepository;
    private final SizeRepository sizeRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public VariantKpiService(ColorRepository colorRepository,
                             SizeRepository sizeRepository) {
        this.colorRepository = colorRepository;
        this.sizeRepository = sizeRepository;
    }

    public VariantKpiResponse getKpis() {

        long colors = colorRepository.count();
        long sizes = sizeRepository.count();

        Long productsWithVariants = entityManager.createQuery(
            "select count(p) from Product p " +
            "where p.variant is not null and trim(p.variant) <> ''",
            Long.class
        ).getSingleResult();

        return new VariantKpiResponse(
            colors,
            sizes,
            productsWithVariants == null ? 0 : productsWithVariants
        );
    }
}