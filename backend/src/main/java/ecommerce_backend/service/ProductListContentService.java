package ecommerce_backend.service;

import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Service;

import ecommerce_backend.entity.HomeContent;
import ecommerce_backend.repository.HomeContentRepository;

/*
 * Editorial content for the Product List page, stored in home_content.
 */
@Service
public class ProductListContentService {

    public record HeroSlide(
            Long id,
            String pillLabel,
            String title,
            String description,
            String imageUrl,
            String specIcon,
            String specLabel,
            String specValue,
            String filterType,
            String filterValue) {
    }

    public record Editorial(
            Long id,
            String badge,
            String title,
            String description,
            String imageUrl,
            String statOneLabel,
            String statOneValue,
            String statTwoLabel,
            String statTwoValue,
            String ctaText,
            String filterType,
            String filterValue) {
    }

    public record KeywordOption(
            Long id,
            String label,
            String keyword) {
    }

    public record PageContent(
            List<HeroSlide> hero,
            Editorial editorial,
            List<KeywordOption> movements,
            List<KeywordOption> straps) {
    }

    private final HomeContentRepository repository;

    public ProductListContentService(HomeContentRepository repository) {
        this.repository = repository;
    }

    public PageContent getPageContent() {

        List<HeroSlide> hero = rows("plp_hero").stream()
                .map(c -> {
                    String[] link = parseLink(c.getLinkKey());
                    return new HeroSlide(
                            c.getId(),
                            c.getTag(),
                            c.getTitle(),
                            c.getDescription(),
                            c.getImageUrl(),
                            c.getIcon(),
                            c.getStatOneLabel(),
                            c.getStatOneValue(),
                            link[0],
                            link[1]);
                })
                .toList();

        Editorial editorial = rows("plp_editorial").stream()
                .findFirst()
                .map(c -> {
                    String[] link = parseLink(c.getLinkKey());
                    return new Editorial(
                            c.getId(),
                            c.getTag(),
                            c.getTitle(),
                            c.getDescription(),
                            c.getImageUrl(),
                            c.getStatOneLabel(),
                            c.getStatOneValue(),
                            c.getStatTwoLabel(),
                            c.getStatTwoValue(),
                            c.getCtaText(),
                            link[0],
                            link[1]);
                })
                .orElse(null);

        return new PageContent(
                hero,
                editorial,
                options("plp_filter_movement"),
                options("plp_filter_strap"));
    }

    private List<KeywordOption> options(String section) {
        return rows(section).stream()
                .map(c -> new KeywordOption(
                        c.getId(),
                        c.getTitle(),
                        parseLink(c.getLinkKey())[1]))
                .filter(o -> o.keyword() != null && !o.keyword().isBlank())
                .toList();
    }

    private List<HomeContent> rows(String section) {
        return repository.findBySectionAndActiveTrueOrderBySortOrderAsc(section);
    }

    /*
     * "category:Watches" -> {"category","Watches"}
     * "q:automatic"      -> {"q","automatic"}
     * "automatic"        -> {"q","automatic"}
     * blank              -> {null,null}
     */
    private String[] parseLink(String raw) {

        if (raw == null || raw.isBlank()) {
            return new String[] { null, null };
        }

        String value = raw.trim();
        int idx = value.indexOf(':');

        if (idx > 0) {
            String type = value.substring(0, idx).trim().toLowerCase(Locale.ROOT);
            String rest = value.substring(idx + 1).trim();
            if (type.equals("category") || type.equals("q")) {
                return new String[] { type, rest };
            }
        }

        return new String[] { "q", value };
    }
}