package ecommerce_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import ecommerce_backend.entity.Banner;

public interface BannerRepository extends JpaRepository<Banner, Long> {

    // Fetch banners by status (Active / Scheduled / Draft / Archived) — powers the status tabs
    List<Banner> findByStatus(String status);

    // Fetch banners by placement (Home Hero / Promo Strip / etc.) — powers the placement filter
    List<Banner> findByPlacement(String placement);

    // Fetch banners by device
    List<Banner> findByDevice(String device);

    // Search banners by title (case-insensitive partial match) — kept for backward compatibility
    List<Banner> findByTitleContainingIgnoreCase(String keyword);

    // NEW: broader search across title, placement, and campaign
    @Query("SELECT b FROM Banner b WHERE " +
           "LOWER(b.title) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(b.placement) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(b.campaign) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Banner> searchByKeyword(@Param("keyword") String keyword);
}