package ecommerce_backend.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import ecommerce_backend.entity.Segment;

public interface SegmentRepository extends JpaRepository<Segment, Long> {

    List<Segment> findByStatus(String status);

    List<Segment> findByNameContainingIgnoreCase(String keyword);

    List<Segment> findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(
            String name,
            String description);

    Page<Segment> findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(
            String name,
            String description,
            Pageable pageable);
}