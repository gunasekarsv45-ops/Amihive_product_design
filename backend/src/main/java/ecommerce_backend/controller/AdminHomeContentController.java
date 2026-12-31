package ecommerce_backend.controller;

import java.util.List;
import java.util.Set;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.entity.HomeContent;
import ecommerce_backend.repository.HomeContentRepository;
import ecommerce_backend.service.AdminAuthorizationService;

@RestController
@RequestMapping("/api/admin/home-content")
public class AdminHomeContentController {

    private static final Set<String> ALLOWED = Set.of("integrity_pillars", "trust_bar");

    public record Item(String icon, String title, String description,
                       String tag, String imageUrl, Boolean active) {
    }

    public record SaveRequest(List<Item> items) {
    }

    private final HomeContentRepository repo;
    private final AdminAuthorizationService auth;

    public AdminHomeContentController(HomeContentRepository repo,
                                      AdminAuthorizationService auth) {
        this.repo = repo;
        this.auth = auth;
    }

    @GetMapping("/{section}")
    public ResponseEntity<?> get(@PathVariable String section, Authentication a) {

        if (a == null || !a.isAuthenticated()) {
            return ResponseEntity.status(401).build();
        }
        if (!auth.isAdmin(a)) {
            return ResponseEntity.status(403).build();
        }
        if (!ALLOWED.contains(section)) {
            return ResponseEntity.badRequest().build();
        }

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "OK",
                repo.findBySectionOrderBySortOrderAsc(section),
                null));
    }

    @PutMapping("/{section}")
    @Transactional
    public ResponseEntity<?> replace(@PathVariable String section,
                                     @RequestBody SaveRequest body,
                                     Authentication a) {

        if (a == null || !a.isAuthenticated()) {
            return ResponseEntity.status(401).build();
        }
        if (!auth.isAdmin(a)) {
            return ResponseEntity.status(403).build();
        }
        if (!ALLOWED.contains(section) || body == null || body.items() == null) {
            return ResponseEntity.badRequest().build();
        }

        repo.deleteBySection(section);
        repo.flush();

        int i = 0;
        for (Item it : body.items()) {
            HomeContent c = new HomeContent();
            c.setSection(section);
            c.setSortOrder(i++);
            c.setIcon(it.icon());
            c.setTitle(it.title());
            c.setDescription(it.description());
            c.setTag(it.tag());
            c.setImageUrl(it.imageUrl());
            c.setActive(it.active() == null ? Boolean.TRUE : it.active());
            repo.save(c);
        }

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Home content saved",
                i,
                null));
    }
}