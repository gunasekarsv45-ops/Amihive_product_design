package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import ecommerce_backend.dto.SearchDtos.FilterOption;
import ecommerce_backend.dto.SearchDtos.FilterResponse;
import ecommerce_backend.dto.SearchDtos.PriceRange;
import ecommerce_backend.dto.SearchDtos.ProductSummary;
import ecommerce_backend.dto.SearchDtos.SearchResult;
import ecommerce_backend.dto.SearchDtos.SuggestionResponse;
import ecommerce_backend.dto.SearchDtos.TrendingTerm;
import ecommerce_backend.entity.Offer;
import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.ProductContent;
import ecommerce_backend.entity.SearchTerm;
import ecommerce_backend.repository.ProductContentRepository;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.ReviewStatsRepository;
import ecommerce_backend.repository.SearchTermRepository;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;

@Service
public class SearchService {

    private static final int DEFAULT_PAGE_SIZE = 12;
    private static final int MAX_PAGE_SIZE = 48;
    private static final int MAX_TOKENS = 5;
    private static final int MAX_GROUP_KEYWORDS = 8;

    private record Stats(double average, long count) {
    }

    private final ProductRepository productRepository;
    private final SearchTermRepository searchTermRepository;
    private final PricingService pricingService;
    private final ReviewStatsRepository reviewStatsRepository;
    private final ProductContentRepository contentRepository;

    public SearchService(
            ProductRepository productRepository,
            SearchTermRepository searchTermRepository,
            PricingService pricingService,
            ReviewStatsRepository reviewStatsRepository,
            ProductContentRepository contentRepository) {

        this.productRepository = productRepository;
        this.searchTermRepository = searchTermRepository;
        this.pricingService = pricingService;
        this.reviewStatsRepository = reviewStatsRepository;
        this.contentRepository = contentRepository;
    }

    // =========================================================
    // PUBLIC: only Published + not archived products
    // =========================================================

    public static Specification<Product> publishedSpec() {
        return (root, query, cb) -> cb.and(
                cb.equal(cb.lower(root.<String>get("status")), "published"),
                cb.or(
                        cb.isNull(root.get("archived")),
                        cb.isFalse(root.<Boolean>get("archived"))
                )
        );
    }

    // =========================================================
    // SEARCH
    // sort: relevance | newest | price_asc | price_desc | name | rating
    // page is 0-based
    // Searching never touches the trending table. See trackSearch().
    // =========================================================

    // Kept for existing callers
    public SearchResult search(
            String q,
            String category,
            String brand,
            Double minPrice,
            Double maxPrice,
            Boolean inStock,
            String sort,
            Integer page,
            Integer size) {

        return search(q, category, brand, minPrice, maxPrice, inStock,
                null, null, sort, page, size);
    }

    public SearchResult search(
            String q,
            String category,
            String brand,
            Double minPrice,
            Double maxPrice,
            Boolean inStock,
            String movement,
            String strap,
            String sort,
            Integer page,
            Integer size) {

        int pg = (page == null || page < 0) ? 0 : page;
        int sz = (size == null || size < 1)
                ? DEFAULT_PAGE_SIZE : Math.min(size, MAX_PAGE_SIZE);
        String sortKey = (sort == null || sort.isBlank())
                ? "relevance" : sort.trim().toLowerCase(Locale.ROOT);

        List<String> tokens = tokenize(q);
        String query = q == null ? "" : q.trim();

        Specification<Product> spec = publishedSpec();

        for (String token : tokens) {
            spec = spec.and(tokenSpec(token));
        }
        if (hasText(category)) {
            spec = spec.and(inIgnoreCase("category", csv(category)));
        }
        if (hasText(brand)) {
            spec = spec.and(inIgnoreCase("brand", csv(brand)));
        }
        if (hasText(movement)) {
            List<String> keywords = csv(movement);
            if (!keywords.isEmpty()) {
                spec = spec.and(anyKeyword(keywords));
            }
        }
        if (hasText(strap)) {
            List<String> keywords = csv(strap);
            if (!keywords.isEmpty()) {
                spec = spec.and(anyKeyword(keywords));
            }
        }
        if (minPrice != null) {
            spec = spec.and((root, qq, cb) ->
                    cb.greaterThanOrEqualTo(root.<Double>get("price"), minPrice));
        }
        if (maxPrice != null) {
            spec = spec.and((root, qq, cb) ->
                    cb.lessThanOrEqualTo(root.<Double>get("price"), maxPrice));
        }
        if (Boolean.TRUE.equals(inStock)) {
            spec = spec.and((root, qq, cb) ->
                    cb.greaterThan(root.<Integer>get("stock"), 0));
        }

        Map<Long, Offer> offers = pricingService.activeProductOffers();

        List<Product> pageProducts;
        long total;

        boolean byRelevance = !tokens.isEmpty() && sortKey.equals("relevance");
        boolean byRating = sortKey.equals("rating");

        if (byRelevance || byRating) {

            List<Product> all = new ArrayList<>(productRepository.findAll(spec));

            if (byRelevance) {
                String qLower = query.toLowerCase(Locale.ROOT);
                all.sort(byRelevance(qLower, tokens));
            } else {
                Map<Long, Stats> ratingStats = loadStats(
                        all.stream().map(Product::getId).toList());

                Comparator<Product> cmp = Comparator
                        .<Product>comparingDouble(p -> {
                            Stats s = ratingStats.get(p.getId());
                            return s == null ? 0.0 : s.average();
                        })
                        .thenComparingLong(p -> {
                            Stats s = ratingStats.get(p.getId());
                            return s == null ? 0L : s.count();
                        })
                        .reversed()
                        .thenComparing(Product::getId, Comparator.reverseOrder());

                all.sort(cmp);
            }

            total = all.size();
            int from = Math.min(pg * sz, all.size());
            int to = Math.min(from + sz, all.size());

            pageProducts = all.subList(from, to);

        } else {

            Page<Product> result = productRepository.findAll(
                    spec, PageRequest.of(pg, sz, sortFor(sortKey)));

            total = result.getTotalElements();
            pageProducts = result.getContent();
        }

        List<ProductSummary> items = summarize(pageProducts, offers);

        int totalPages = (int) Math.ceil(total / (double) sz);

        return new SearchResult(query, items, total, pg, sz, totalPages, sortKey);
    }

    // =========================================================
    // TRACK (trending bookkeeping)
    // Only counts a term that matches at least one published product.
    // Returns true when the term was counted.
    // =========================================================

    public boolean trackSearch(String raw) {

        if (raw == null) {
            return false;
        }

        String term = raw.trim().toLowerCase(Locale.ROOT).replaceAll("\\s+", " ");

        if (term.length() < 2 || term.length() > 60) {
            return false;
        }

        Specification<Product> spec = publishedSpec();
        for (String token : tokenize(term)) {
            spec = spec.and(tokenSpec(token));
        }

        if (productRepository.count(spec) == 0) {
            return false;
        }

        return recordSearch(term);
    }

    // =========================================================
    // SUGGESTIONS (autocomplete)
    // =========================================================

    public SuggestionResponse suggest(String q, Integer limit) {

        int lim = (limit == null || limit < 1) ? 6 : Math.min(limit, 10);
        String query = q == null ? "" : q.trim();
        List<String> tokens = tokenize(q);

        if (tokens.isEmpty() || query.length() < 2) {
            return new SuggestionResponse(query, List.of(), List.of(), List.of());
        }

        Specification<Product> spec = publishedSpec();
        for (String token : tokens) {
            spec = spec.and(tokenSpec(token));
        }

        String qLower = query.toLowerCase(Locale.ROOT);

        List<Product> matched = new ArrayList<>(
                productRepository.findAll(
                        spec,
                        PageRequest.of(0, 30, Sort.by(Sort.Order.desc("id")))
                ).getContent()
        );
        matched.sort(byRelevance(qLower, tokens));

        Map<Long, Offer> offers = pricingService.activeProductOffers();

        List<ProductSummary> products = summarize(
                matched.stream().limit(lim).toList(), offers);

        List<Product> published = productRepository.findAll(publishedSpec());

        List<String> categories = published.stream()
                .map(Product::getCategory)
                .filter(c -> c != null && c.toLowerCase(Locale.ROOT).contains(qLower))
                .distinct()
                .limit(4)
                .toList();

        List<String> brands = published.stream()
                .map(Product::getBrand)
                .filter(b -> b != null && b.toLowerCase(Locale.ROOT).contains(qLower))
                .distinct()
                .limit(4)
                .toList();

        return new SuggestionResponse(query, products, categories, brands);
    }

    // =========================================================
    // FILTERS (sidebar options)
    // =========================================================

    public FilterResponse filters() {

        List<Product> all = productRepository.findAll(publishedSpec());

        List<FilterOption> categories =
                countBy(all.stream().map(Product::getCategory));
        List<FilterOption> brands =
                countBy(all.stream().map(Product::getBrand));

        double min = all.stream()
                .map(Product::getPrice)
                .filter(Objects::nonNull)
                .mapToDouble(Double::doubleValue)
                .min().orElse(0);

        double max = all.stream()
                .map(Product::getPrice)
                .filter(Objects::nonNull)
                .mapToDouble(Double::doubleValue)
                .max().orElse(0);

        return new FilterResponse(categories, brands, new PriceRange(min, max));
    }

    // =========================================================
    // TRENDING SEARCHES
    // Real searches first, then top categories as filler
    // =========================================================

    public List<TrendingTerm> trending(Integer limit) {

        int lim = (limit == null || limit < 1) ? 6 : Math.min(limit, 12);

        List<SearchTerm> terms = searchTermRepository
                .findAllByOrderBySearchCountDescLastSearchedAtDesc(PageRequest.of(0, lim));

        List<TrendingTerm> out = new ArrayList<>();
        Set<String> seen = new HashSet<>();

        for (int i = 0; i < terms.size(); i++) {
            SearchTerm t = terms.get(i);
            out.add(new TrendingTerm(t.getTerm(), t.getSearchCount(), i == 0));
            seen.add(t.getTerm().toLowerCase(Locale.ROOT));
        }

        if (out.size() < lim) {
            List<Product> all = productRepository.findAll(publishedSpec());
            for (FilterOption category : countBy(all.stream().map(Product::getCategory))) {
                if (out.size() >= lim) {
                    break;
                }
                if (seen.add(category.name().toLowerCase(Locale.ROOT))) {
                    out.add(new TrendingTerm(category.name(), 0, false));
                }
            }
        }

        return out;
    }

    // =========================================================
    // MAPPING
    // =========================================================

    /*
     * Used by other services (related products, cart recommendations).
     * Loads offers, rating stats and card content once for the whole list.
     */
    public List<ProductSummary> toSummaries(List<Product> products) {
        return summarize(products, pricingService.activeProductOffers());
    }

    /*
     * Single-product mapping (kept for existing callers).
     * Prefer toSummaries() for lists, this runs extra queries.
     */
    public ProductSummary toSummary(Product p, Map<Long, Offer> offers) {
        return summarize(List.of(p), offers).get(0);
    }

    private List<ProductSummary> summarize(
            List<Product> products,
            Map<Long, Offer> offers) {

        List<Long> ids = products.stream().map(Product::getId).toList();

        Map<Long, Stats> stats = loadStats(ids);
        Map<Long, ProductContent> contents = loadContents(ids);

        return products.stream()
                .map(p -> toSummary(p, offers, stats, contents))
                .toList();
    }

    private ProductSummary toSummary(
            Product p,
            Map<Long, Offer> offers,
            Map<Long, Stats> stats,
            Map<Long, ProductContent> contents) {

        PricingService.Price price = pricingService.priceFor(p, offers);
        int available = pricingService.available(p);
        int lowLevel = p.getReorderLevel() == null ? 10 : p.getReorderLevel();

        String image = p.getImageUrl();
        Stats s = stats.get(p.getId());
        ProductContent c = contents.get(p.getId());

        String badge = c == null ? null : blankToNull(c.getBadge());
        String spec = c == null ? null : blankToNull(c.getShortSpec());

        return new ProductSummary(
                p.getId(),
                p.getName(),
                p.getBrand(),
                p.getCategory(),
                p.getVariant(),
                p.getSku(),
                image,
                image == null ? List.of() : List.of(image),
                price.price(),
                price.mrp(),
                price.discountPercent(),
                available > 0,
                available > 0 && available <= lowLevel,
                s == null ? 0.0 : s.average(),
                s == null ? 0L : s.count(),
                badge,
                spec
        );
    }

    private Map<Long, Stats> loadStats(Collection<Long> productIds) {

        Map<Long, Stats> out = new HashMap<>();

        if (productIds.isEmpty()) {
            return out;
        }

        for (Object[] row : reviewStatsRepository.findPublishedStats(productIds)) {

            Long productId = ((Number) row[0]).longValue();
            double avg = row[1] == null ? 0 : ((Number) row[1]).doubleValue();
            long count = ((Number) row[2]).longValue();

            out.put(productId, new Stats(PricingService.round2(avg), count));
        }

        return out;
    }

    private Map<Long, ProductContent> loadContents(Collection<Long> productIds) {

        Map<Long, ProductContent> out = new HashMap<>();

        if (productIds.isEmpty()) {
            return out;
        }

        for (ProductContent c : contentRepository.findByProductIdIn(productIds)) {
            out.put(c.getProduct().getId(), c);
        }

        return out;
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private boolean recordSearch(String query) {
        try {
            String term = query.trim().toLowerCase(Locale.ROOT).replaceAll("\\s+", " ");
            if (term.length() < 2 || term.length() > 60) {
                return false;
            }

            SearchTerm st = searchTermRepository.findByTerm(term).orElseGet(() -> {
                SearchTerm created = new SearchTerm();
                created.setTerm(term);
                created.setSearchCount(0L);
                return created;
            });

            st.setSearchCount(st.getSearchCount() + 1);
            st.setLastSearchedAt(LocalDateTime.now());
            searchTermRepository.save(st);
            return true;

        } catch (RuntimeException ignored) {
            // Tracking must never fail the request
            return false;
        }
    }

    private List<String> tokenize(String q) {
        List<String> out = new ArrayList<>();
        if (q == null) {
            return out;
        }
        for (String part : q.trim().toLowerCase(Locale.ROOT).split("\\s+")) {
            if (!part.isBlank() && out.size() < MAX_TOKENS) {
                out.add(part.length() > 60 ? part.substring(0, 60) : part);
            }
        }
        return out;
    }

    private Specification<Product> tokenSpec(String token) {
        String pattern = "%" + escapeLike(token) + "%";
        return (root, query, cb) -> cb.or(
                like(cb, root.<String>get("name"), pattern),
                like(cb, root.<String>get("brand"), pattern),
                like(cb, root.<String>get("category"), pattern),
                like(cb, root.<String>get("description"), pattern),
                like(cb, root.<String>get("sku"), pattern),
                like(cb, root.<String>get("variant"), pattern),
                like(cb, root.<String>get("catalogPath"), pattern)
        );
    }

    /*
     * Matches products that contain ANY of the keywords (OR).
     * Used for the movement and strap filter groups.
     */
    private Specification<Product> anyKeyword(List<String> keywords) {

        List<Specification<Product>> specs = keywords.stream()
                .limit(MAX_GROUP_KEYWORDS)
                .map(this::tokenSpec)
                .toList();

        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            for (Specification<Product> s : specs) {
                Predicate p = s.toPredicate(root, query, cb);
                if (p != null) {
                    predicates.add(p);
                }
            }
            return predicates.isEmpty()
                    ? cb.conjunction()
                    : cb.or(predicates.toArray(new Predicate[0]));
        };
    }

    private Predicate like(CriteriaBuilder cb, Expression<String> path, String pattern) {
        return cb.like(cb.lower(path), pattern, '\\');
    }

    private String escapeLike(String s) {
        return s.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }

    private Specification<Product> inIgnoreCase(String field, List<String> valuesLower) {
        if (valuesLower.isEmpty()) {
            return (root, query, cb) -> cb.conjunction();
        }
        return (root, query, cb) -> cb.lower(root.<String>get(field)).in(valuesLower);
    }

    private List<String> csv(String value) {
        return Stream.of(value.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(s -> s.toLowerCase(Locale.ROOT))
                .toList();
    }

    private boolean hasText(String s) {
        return s != null && !s.isBlank();
    }

    private String blankToNull(String s) {
        return hasText(s) ? s : null;
    }

    private Sort sortFor(String key) {
        return switch (key) {
            case "price_asc" -> Sort.by(Sort.Order.asc("price"), Sort.Order.desc("id"));
            case "price_desc" -> Sort.by(Sort.Order.desc("price"), Sort.Order.desc("id"));
            case "name" -> Sort.by(Sort.Order.asc("name"), Sort.Order.desc("id"));
            default -> Sort.by(Sort.Order.desc("id"));
        };
    }

    private Comparator<Product> byRelevance(String qLower, List<String> tokens) {
        return Comparator.<Product>comparingInt(p -> score(p, qLower, tokens))
                .reversed()
                .thenComparing(Product::getId, Comparator.reverseOrder());
    }

    private int score(Product p, String qLower, List<String> tokens) {
        String name = lower(p.getName());
        String brand = lower(p.getBrand());
        String category = lower(p.getCategory());

        int s = 0;
        if (name.equals(qLower)) {
            s += 100;
        } else if (name.startsWith(qLower)) {
            s += 60;
        } else if (name.contains(qLower)) {
            s += 40;
        }
        for (String t : tokens) {
            if (name.contains(t)) s += 10;
            if (brand.contains(t)) s += 5;
            if (category.contains(t)) s += 3;
        }
        return s;
    }

    private String lower(String s) {
        return s == null ? "" : s.toLowerCase(Locale.ROOT);
    }

    private List<FilterOption> countBy(Stream<String> values) {
        return values
                .filter(v -> v != null && !v.isBlank())
                .map(String::trim)
                .collect(Collectors.groupingBy(v -> v, Collectors.counting()))
                .entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed()
                        .thenComparing(Map.Entry.<String, Long>comparingByKey()))
                .map(e -> new FilterOption(e.getKey(), e.getValue()))
                .toList();
    }
}