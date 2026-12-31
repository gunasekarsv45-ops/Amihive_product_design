
package ecommerce_backend.service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.BannerKpiResponse;
import ecommerce_backend.dto.BannerRequest;
import ecommerce_backend.dto.BannerResponse;
import ecommerce_backend.entity.Banner;
import ecommerce_backend.repository.BannerRepository;

@Service
public class BannerService {

    public static final String PLACEMENT_LOGO_CAROUSEL = "Infinite Logo Carousel";
    public static final int MAX_LOGO_CAROUSEL_ITEMS = 20;

    private static final String DEFAULT_LOGO_TITLE = "Brand Partner Logos Marquee";
    private static final int MAX_IMAGE_URL_LENGTH = 10000;

    private static final Set<String> ALLOWED_STATUSES =
            Set.of("ACTIVE", "SCHEDULED", "DRAFT", "ARCHIVED");

    private static final Set<String> ALLOWED_IMAGE_EXTENSIONS = Set.of(
            ".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg",
            ".avif", ".bmp", ".jfif", ".ico", ".tif", ".tiff"
    );

    private static final Map<String, String> PLACEMENT_ALIASES = Map.of(
            "home hero", "Home Carosal",
            "home carousel", "Home Carosal",
            "home carosal", "Home Carosal",
            "homepage promo strip", "Home Promo",
            "standard of authenticity - four pillars", "Four Pillars of Material Integrity",
            "standard of authenticity", "Four Pillars of Material Integrity",
            "below four pillars - trust bar", "Below Four Pillars (Trust Bar)"
    );

    private final BannerRepository bannerRepository;

    public BannerService(BannerRepository bannerRepository) {
        this.bannerRepository = bannerRepository;
    }

    // CREATE
    public BannerResponse createBanner(BannerRequest request) {

        String placement = normalizePlacement(request.getPlacement());
        boolean logoPlacement = isLogoPlacement(placement);

        String title = request.getTitle() == null ? "" : request.getTitle().trim();
        String imageUrl = request.getImageUrl();

        if (logoPlacement) {
            imageUrl = validateLogoUrls(imageUrl);
            if (title.isEmpty()) {
                title = DEFAULT_LOGO_TITLE;
            }
        } else {
            validateImageLength(imageUrl);
            if (title.isEmpty()) {
                throw bad("Banner title is required");
            }
        }

        validateDates(request.getStartDate(), request.getEndDate());

        Banner banner = new Banner(
                title,
                imageUrl,
                placement,
                request.getStartDate(),
                request.getEndDate(),
                request.getStatus() != null ? normalizeStatus(request.getStatus()) : "DRAFT",
                logoPlacement ? null : request.getLinkUrl()
        );

        banner.setDevice(request.getDevice() != null ? request.getDevice() : "All");
        banner.setSortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0);
        banner.setShowCountdown(Boolean.TRUE.equals(request.getShowCountdown()));
        banner.setCountdownEndsAt(request.getCountdownEndsAt());

        if (logoPlacement) {
            banner.setCampaign(null);
            banner.setSubtitle(null);
            banner.setCtaText(null);
        } else {
            banner.setCampaign(request.getCampaign());
            banner.setSubtitle(request.getSubtitle());
            banner.setCtaText(request.getCtaText());
        }

        validateCountdown(banner);

        return mapToBannerResponse(bannerRepository.save(banner));
    }

    // READ
    public List<BannerResponse> getAllBanners() {
        return bannerRepository.findAll(Sort.by(Sort.Direction.DESC, "id"))
                .stream()
                .map(this::mapToBannerResponse)
                .collect(Collectors.toList());
    }

    public Optional<BannerResponse> getBannerById(Long id) {
        return bannerRepository.findById(id).map(this::mapToBannerResponse);
    }

    public List<BannerResponse> getBannersByStatus(String status) {
        return bannerRepository.findAll(Sort.by(Sort.Direction.DESC, "id"))
                .stream()
                .filter(b -> b.getStatus() != null && b.getStatus().equalsIgnoreCase(status))
                .map(this::mapToBannerResponse)
                .collect(Collectors.toList());
    }

    public List<BannerResponse> getBannersByPlacement(String placement) {
        return bannerRepository.findByPlacement(normalizePlacement(placement))
                .stream()
                .map(this::mapToBannerResponse)
                .collect(Collectors.toList());
    }

    public List<BannerResponse> getBannersByDevice(String device) {
        return bannerRepository.findByDevice(device)
                .stream()
                .map(this::mapToBannerResponse)
                .collect(Collectors.toList());
    }

    public List<BannerResponse> searchBanners(String keyword) {
        return bannerRepository.searchByKeyword(keyword)
                .stream()
                .map(this::mapToBannerResponse)
                .collect(Collectors.toList());
    }

    // UPDATE
    public Optional<BannerResponse> updateBanner(Long id, BannerRequest request) {
        return bannerRepository.findById(id)
                .map(banner -> {

                    if (request.getPlacement() != null) {
                        banner.setPlacement(normalizePlacement(request.getPlacement()));
                    }
                    if (request.getTitle() != null) {
                        banner.setTitle(request.getTitle().trim());
                    }
                    if (request.getImageUrl() != null) {
                        banner.setImageUrl(request.getImageUrl());
                    }
                    if (request.getStatus() != null) {
                        banner.setStatus(normalizeStatus(request.getStatus()));
                    }
                    if (request.getLinkUrl() != null) {
                        banner.setLinkUrl(request.getLinkUrl());
                    }
                    if (request.getDevice() != null) {
                        banner.setDevice(request.getDevice());
                    }
                    if (request.getCampaign() != null) {
                        banner.setCampaign(request.getCampaign());
                    }
                    if (request.getSubtitle() != null) {
                        banner.setSubtitle(request.getSubtitle());
                    }
                    if (request.getCtaText() != null) {
                        banner.setCtaText(request.getCtaText());
                    }
                    if (request.getSortOrder() != null) {
                        banner.setSortOrder(request.getSortOrder());
                    }

                    banner.setStartDate(request.getStartDate());
                    banner.setEndDate(request.getEndDate());
                    validateDates(banner.getStartDate(), banner.getEndDate());

                    if (request.getShowCountdown() != null) {
                        banner.setShowCountdown(request.getShowCountdown());
                        if (!request.getShowCountdown()) {
                            banner.setCountdownEndsAt(null);
                        }
                    }
                    if (request.getCountdownEndsAt() != null) {
                        banner.setCountdownEndsAt(request.getCountdownEndsAt());
                    }

                    if (isLogoPlacement(banner.getPlacement())) {
                        banner.setImageUrl(validateLogoUrls(banner.getImageUrl()));
                        if (banner.getTitle() == null || banner.getTitle().isBlank()) {
                            banner.setTitle(DEFAULT_LOGO_TITLE);
                        }
                        banner.setCampaign(null);
                        banner.setSubtitle(null);
                        banner.setCtaText(null);
                        banner.setLinkUrl(null);
                    } else {
                        validateImageLength(banner.getImageUrl());
                        if (banner.getTitle() == null || banner.getTitle().isBlank()) {
                            throw bad("Banner title is required");
                        }
                    }

                    validateCountdown(banner);

                    return mapToBannerResponse(bannerRepository.save(banner));
                });
    }

    public Optional<BannerResponse> updateBannerStatus(Long id, String status) {
        String normalized = normalizeStatus(status);

        return bannerRepository.findById(id)
                .map(banner -> {
                    banner.setStatus(normalized);
                    return mapToBannerResponse(bannerRepository.save(banner));
                });
    }

    // DELETE
    public boolean deleteBanner(Long id) {
        if (bannerRepository.existsById(id)) {
            bannerRepository.deleteById(id);
            return true;
        }
        return false;
    }

    // KPI
    public BannerKpiResponse getBannerKpis() {

        List<Banner> all = bannerRepository.findAll();

        long total = all.size();
        long active = all.stream().filter(b -> "ACTIVE".equalsIgnoreCase(b.getStatus())).count();
        long scheduled = all.stream().filter(b -> "SCHEDULED".equalsIgnoreCase(b.getStatus())).count();
        long draft = all.stream().filter(b -> "DRAFT".equalsIgnoreCase(b.getStatus())).count();
        long archived = all.stream().filter(b -> "ARCHIVED".equalsIgnoreCase(b.getStatus())).count();

        return new BannerKpiResponse(total, active, scheduled, draft, archived);
    }

    // HELPERS
    private ResponseStatusException bad(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    private String normalizeStatus(String status) {
        String value = status == null ? "" : status.trim().toUpperCase();

        if (!ALLOWED_STATUSES.contains(value)) {
            throw bad("Status must be one of ACTIVE, SCHEDULED, DRAFT, ARCHIVED");
        }
        return value;
    }

    private String normalizePlacement(String placement) {
        if (placement == null || placement.isBlank()) {
            return "Home Carosal";
        }
        String trimmed = placement.trim();
        return PLACEMENT_ALIASES.getOrDefault(trimmed.toLowerCase(Locale.ROOT), trimmed);
    }

    private boolean isLogoPlacement(String placement) {
        return placement != null && PLACEMENT_LOGO_CAROUSEL.equalsIgnoreCase(placement.trim());
    }

    private void validateCountdown(Banner banner) {
        if (Boolean.TRUE.equals(banner.getShowCountdown())
                && banner.getCountdownEndsAt() == null) {
            throw bad("countdownEndsAt is required when showCountdown is true");
        }
    }

    private void validateDates(LocalDate start, LocalDate end) {
        if (start != null && end != null && end.isBefore(start)) {
            throw bad("End date cannot be before start date");
        }
    }

    private void validateImageLength(String imageUrl) {
        if (imageUrl != null && imageUrl.length() > MAX_IMAGE_URL_LENGTH) {
            throw bad("Image URL is too long (max " + MAX_IMAGE_URL_LENGTH
                    + " characters). Upload the image instead of embedding it.");
        }
    }

    // Logo carousel validation
    private String validateLogoUrls(String raw) {

        LinkedHashSet<String> logos = new LinkedHashSet<>();

        if (raw != null) {
            for (String part : raw.split(";")) {
                String url = part.trim();
                if (!url.isEmpty()) {
                    logos.add(url);
                }
            }
        }

        if (logos.isEmpty()) {
            throw bad("Add at least one logo image for the Infinite Logo Carousel");
        }

        if (logos.size() > MAX_LOGO_CAROUSEL_ITEMS) {
            throw bad("Infinite Logo Carousel allows a maximum of "
                    + MAX_LOGO_CAROUSEL_ITEMS + " logos (received " + logos.size() + ")");
        }

        for (String url : logos) {
            if (url.toLowerCase(Locale.ROOT).startsWith("data:")) {
                throw bad("Upload the logo file instead of pasting inline base64 data");
            }
            if (!isSupportedImage(url)) {
                throw bad("Only image files are allowed (png, jpg, jpeg, webp, gif, svg, avif, bmp): "
                        + abbreviate(url));
            }
        }

        String joined = String.join(";", new ArrayList<>(logos));
        validateImageLength(joined);
        return joined;
    }

    private boolean isSupportedImage(String url) {
        String lower = url.trim().toLowerCase(Locale.ROOT);
        int cut = lower.length();

        int q = lower.indexOf('?');
        if (q >= 0) cut = Math.min(cut, q);

        int h = lower.indexOf('#');
        if (h >= 0) cut = Math.min(cut, h);

        String path = lower.substring(0, cut);

        if (path.contains("/image/upload/")) {
            return true;
        }

        return ALLOWED_IMAGE_EXTENSIONS.stream().anyMatch(path::endsWith);
    }

    private String abbreviate(String value) {
        return value.length() > 80 ? value.substring(0, 80) + "..." : value;
    }

    private BannerResponse mapToBannerResponse(Banner banner) {
        return new BannerResponse(
                banner.getId(),
                banner.getTitle(),
                banner.getImageUrl(),
                banner.getPlacement(),
                banner.getStartDate(),
                banner.getEndDate(),
                banner.getStatus(),
                banner.getLinkUrl(),
                banner.getDevice(),
                banner.getCampaign(),
                banner.getSubtitle(),
                banner.getCtaText(),
                banner.getSortOrder(),
                banner.getShowCountdown(),
                banner.getCountdownEndsAt()
        );
    }
}
