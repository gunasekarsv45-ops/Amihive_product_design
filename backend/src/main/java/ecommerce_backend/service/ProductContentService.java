package ecommerce_backend.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import ecommerce_backend.dto.ProductDetailResponse.Content;
import ecommerce_backend.dto.ProductDetailResponse.Story;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.ProductContent;
import ecommerce_backend.entity.ProductContent.Option;
import ecommerce_backend.entity.ProductContent.OptionGroup;
import ecommerce_backend.repository.ProductContentRepository;

@Service
public class ProductContentService {

    private final ProductContentRepository repository;

    public ProductContentService(ProductContentRepository repository) {
        this.repository = repository;
    }

    public List<String> galleryImages(Long productId) {
        return repository.findByProductId(productId)
                .map(ProductContent::getGalleryImages)
                .orElse(List.of());
    }

    /**
     * Returns content ONLY from the product_content table.
     * No row for this product -> returns null (nothing is invented).
     */
    public Content build(Product p, List<String> colors, List<String> sizes,
                         int available) {

        ProductContent c = repository.findByProductId(p.getId()).orElse(null);

        if (c == null) {
            return null;
        }

        String sku = p.getSku();

        // Option groups: from DB row; if empty, use this product's real variants
        List<OptionGroup> groups = (c.getOptionGroups() != null && !c.getOptionGroups().isEmpty())
                ? c.getOptionGroups()
                : groupsFromVariants(colors, sizes);

        Story story = new Story(
                c.getStoryEyebrow(),
                c.getStoryTitle(),
                c.getStoryBody(),
                c.getStoryStats() == null ? List.of() : c.getStoryStats(),
                c.getStoryQuote(),
                c.getStoryQuoteAuthor(),
                blankToNull(c.getStoryImageUrl()) != null ? c.getStoryImageUrl() : p.getImageUrl(),
                c.getStoryChapter());

        return new Content(
                c.getEyebrow(),
                c.getTagline(),
                c.getBadge(),
                c.getShortSpec(),
                (sku == null || sku.isBlank()) ? null : "REF. " + sku.trim(),
                c.getManufactureNote(),
                c.getBreadcrumb(),
                c.getSpecHeading(),
                c.getSpecSubtitle(),
                blankToNull(c.getSpecImageUrl()) != null ? c.getSpecImageUrl() : p.getImageUrl(),
                c.getSpecImageCaption(),
                c.getSpecs() == null ? List.of() : c.getSpecs(),
                story,
                groups);
    }

    private List<OptionGroup> groupsFromVariants(List<String> colors, List<String> sizes) {
        List<OptionGroup> groups = new ArrayList<>();
        if (!colors.isEmpty()) {
            groups.add(new OptionGroup("Colour", colors.get(0), colors.get(0), "text",
                    colors.stream().map(x -> new Option(x, null)).toList()));
        }
        if (!sizes.isEmpty()) {
            groups.add(new OptionGroup("Size", sizes.get(0), sizes.get(0), "text",
                    sizes.stream().map(x -> new Option(x, null)).toList()));
        }
        return groups;
    }

    private static String blankToNull(String s) {
        return (s == null || s.isBlank()) ? null : s;
    }
}