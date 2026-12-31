package ecommerce_backend.controller;

import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.entity.NewsletterSubscriber;
import ecommerce_backend.repository.NewsletterSubscriberRepository;

@RestController
@RequestMapping("/api/home/newsletter")
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173"
})
public class NewsletterController {

    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    public record SubscribeRequest(String email) {
    }

    private final NewsletterSubscriberRepository repository;

    public NewsletterController(NewsletterSubscriberRepository repository) {
        this.repository = repository;
    }

    // POST /api/home/newsletter   body: { "email": "a@b.com" }
    @PostMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> subscribe(
            @RequestBody SubscribeRequest request) {

        String email = request == null || request.email() == null
                ? ""
                : request.email().trim().toLowerCase(Locale.ROOT);

        if (email.length() > 200 || !EMAIL.matcher(email).matches()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Please enter a valid email address");
        }

        var existing = repository.findByEmailIgnoreCase(email);

        if (existing.isPresent()) {
            NewsletterSubscriber s = existing.get();
            boolean already = Boolean.TRUE.equals(s.getActive());
            if (!already) {
                s.setActive(true);
                repository.save(s);
            }
            return ResponseEntity.ok(new ApiResponse<>(
                    true,
                    already ? "Already subscribed" : "Subscribed",
                    Map.of("subscribed", true, "alreadySubscribed", already),
                    null));
        }

        repository.save(new NewsletterSubscriber(email));

        return ResponseEntity.ok(new ApiResponse<>(
                true,
                "Subscribed",
                Map.of("subscribed", true, "alreadySubscribed", false),
                null));
    }
}