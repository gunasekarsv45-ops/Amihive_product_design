package ecommerce_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.SegmentActivity;

public interface SegmentActivityRepository
        extends JpaRepository<SegmentActivity, Long> {

    List<SegmentActivity> findTop50ByOrderByCreatedAtDesc();

    List<SegmentActivity> findBySegmentIdOrderByCreatedAtDesc(
            Long segmentId);

    void deleteBySegmentId(Long segmentId);
}