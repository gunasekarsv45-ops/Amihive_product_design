package ecommerce_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.SegmentCampaign;

public interface SegmentCampaignRepository
        extends JpaRepository<SegmentCampaign, Long> {

    List<SegmentCampaign> findBySegmentId(Long segmentId);

    long countByStatus(String status);
}