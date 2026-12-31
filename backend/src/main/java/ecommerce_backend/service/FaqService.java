package ecommerce_backend.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import ecommerce_backend.dto.FaqResponse;
import ecommerce_backend.entity.Faq;
import ecommerce_backend.repository.FaqRepository;

@Service
public class FaqService {

    private final FaqRepository faqRepository;

    public FaqService(FaqRepository faqRepository) {
        this.faqRepository = faqRepository;
    }

    public List<FaqResponse> getFaqs(String category) {

        List<Faq> faqs;

        if (category != null && !category.isBlank()) {
            faqs = faqRepository
                    .findByActiveTrueAndCategoryIgnoreCaseOrderByDisplayOrderAscIdAsc(
                            category.trim());
        } else {
            faqs = faqRepository
                    .findByActiveTrueOrderByDisplayOrderAscIdAsc();
        }

        return faqs.stream()
                .map(FaqResponse::new)
                .collect(Collectors.toList());
    }
}