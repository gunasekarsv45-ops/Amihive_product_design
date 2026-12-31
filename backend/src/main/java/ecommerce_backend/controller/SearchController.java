package ecommerce_backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.SearchDtos.FilterResponse;
import ecommerce_backend.dto.SearchDtos.SearchResult;
import ecommerce_backend.dto.SearchDtos.SuggestionResponse;
import ecommerce_backend.dto.SearchDtos.TrendingTerm;
import ecommerce_backend.service.ProductListContentService;
import ecommerce_backend.service.ProductListContentService.PageContent;
import ecommerce_backend.service.SearchService;

@RestController
@RequestMapping("/api/search")
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173"
})
public class SearchController {

    public record TrackRequest(String term) {
    }

    private final SearchService searchService;
    private final ProductListContentService contentService;

    public SearchController(
            SearchService searchService,
            ProductListContentService contentService) {

        this.searchService = searchService;
        this.contentService = contentService;
    }

    // GET /api/search/products?q=&category=&brand=&minPrice=&maxPrice=&inStock=&movement=&strap=&sort=&page=&size=
    // sort: relevance | newest | price_asc | price_desc | name | rating
    // movement / strap: comma-separated keywords, matched with OR inside the group
    // NOTE: this endpoint does not count searches for trending. Use POST /track.
    @GetMapping("/products")
    public ResponseEntity<ApiResponse<SearchResult>> searchProducts(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) Boolean inStock,
            @RequestParam(required = false) String movement,
            @RequestParam(required = false) String strap,
            @RequestParam(required = false) String sort,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {

        SearchResult result = searchService.search(
                q, category, brand, minPrice, maxPrice, inStock,
                movement, strap, sort, page, size);

        return ResponseEntity.ok(
                new ApiResponse<>(true, "Search results fetched", result, null));
    }

    // GET /api/search/suggestions?q=wat&limit=6
    @GetMapping("/suggestions")
    public ResponseEntity<ApiResponse<SuggestionResponse>> suggestions(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Integer limit) {

        return ResponseEntity.ok(
                new ApiResponse<>(true, "Suggestions fetched",
                        searchService.suggest(q, limit), null));
    }

    // GET /api/search/filters
    @GetMapping("/filters")
    public ResponseEntity<ApiResponse<FilterResponse>> filters() {

        return ResponseEntity.ok(
                new ApiResponse<>(true, "Filters fetched",
                        searchService.filters(), null));
    }

    // GET /api/search/trending?limit=6
    @GetMapping("/trending")
    public ResponseEntity<ApiResponse<List<TrendingTerm>>> trending(
            @RequestParam(required = false) Integer limit) {

        return ResponseEntity.ok(
                new ApiResponse<>(true, "Trending searches fetched",
                        searchService.trending(limit), null));
    }

    // GET /api/search/page-content  (hero, editorial block, movement/strap filter options)
    @GetMapping("/page-content")
    public ResponseEntity<ApiResponse<PageContent>> pageContent() {

        return ResponseEntity.ok(
                new ApiResponse<>(true, "Product list content fetched",
                        contentService.getPageContent(), null));
    }

    // POST /api/search/track   body: { "term": "automatic" }
    // Called only when a customer explicitly submits a search.
    // A term is counted only when it matches at least one published product.
    @PostMapping("/track")
    public ResponseEntity<ApiResponse<Map<String, Object>>> track(
            @RequestBody TrackRequest request) {

        boolean tracked = request != null && searchService.trackSearch(request.term());

        return ResponseEntity.ok(
                new ApiResponse<>(true, tracked ? "Search tracked" : "Search not tracked",
                        Map.of("tracked", tracked), null));
    }
}