package ecommerce_backend.service;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.stream.IntStream;

import org.springframework.stereotype.Service;

import ecommerce_backend.dto.BrandLogoResponse;
import ecommerce_backend.entity.Banner;
import ecommerce_backend.repository.BannerRepository;

/*
 * Customer-side brand logo carousel. The admin controls it fully through
 * ACTIVE banners with placement "Infinite Logo Carousel".
 * Archive / delete / draft the banner and the carousel disappears.
 * Never returns more than BannerService.MAX_LOGO_CAROUSEL_ITEMS logos.
 */
@Service
public class BrandLogoService {

    private final BannerRepository bannerRepository;

    public BrandLogoService(BannerRepository bannerRepository) {
        this.bannerRepository = bannerRepository;
    }

    public List<BrandLogoResponse> getBrandLogos(String device) {

        LocalDate today = LocalDate.now();
        LinkedHashSet<String> urls = new LinkedHashSet<>();

        bannerRepository.findAll()
                .stream()
                .filter(b -> BannerService.PLACEMENT_LOGO_CAROUSEL.equalsIgnoreCase(
                        b.getPlacement() == null ? "" : b.getPlacement().trim()))
                .filter(b -> "ACTIVE".equalsIgnoreCase(b.getStatus()))
                .filter(b -> matchesDevice(b.getDevice(), device))
                .filter(b -> b.getStartDate() == null || !b.getStartDate().isAfter(today))
                .filter(b -> b.getEndDate() == null || !b.getEndDate().isBefore(today))
                .sorted(Comparator
                        .comparing((Banner b) -> b.getSortOrder() == null ? 0 : b.getSortOrder())
                        .thenComparing(Banner::getId))
                .forEach(b -> {
                    if (b.getImageUrl() == null) {
                        return;
                    }
                    for (String part : b.getImageUrl().split(";")) {
                        String url = part.trim();
                        if (!url.isEmpty()) {
                            urls.add(url);
                        }
                    }
                });

        List<String> limited = urls.stream()
                .limit(BannerService.MAX_LOGO_CAROUSEL_ITEMS)
                .toList();

        return IntStream.range(0, limited.size())
                .mapToObj(i -> new BrandLogoResponse(i + 1, limited.get(i)))
                .toList();
    }

    private boolean matchesDevice(String bannerDevice, String requested) {

        if (requested == null || requested.isBlank()) {
            return true;
        }
        if (bannerDevice == null || bannerDevice.isBlank()
                || "All".equalsIgnoreCase(bannerDevice)) {
            return true;
        }
        return bannerDevice.equalsIgnoreCase(requested.trim());
    }
}