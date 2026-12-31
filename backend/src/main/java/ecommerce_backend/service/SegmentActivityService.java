package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import ecommerce_backend.dto.SegmentActivityResponse;
import ecommerce_backend.entity.SegmentActivity;
import ecommerce_backend.repository.SegmentActivityRepository;

@Service
public class SegmentActivityService {

    private final SegmentActivityRepository repository;

    public SegmentActivityService(SegmentActivityRepository repository) {
        this.repository = repository;
    }

    public void log(
            Long segmentId,
            String segmentName,
            String action,
            String description,
            String performedBy) {

        SegmentActivity activity = new SegmentActivity();

        activity.setSegmentId(segmentId);
        activity.setSegmentName(segmentName);
        activity.setAction(action);
        activity.setDescription(description);
        activity.setPerformedBy(performedBy);
        activity.setCreatedAt(LocalDateTime.now());

        repository.save(activity);
    }

    public List<SegmentActivityResponse> getRecentActivities() {

        return repository.findTop50ByOrderByCreatedAtDesc()
                .stream()
                .map(this::map)
                .collect(Collectors.toList());
    }

    public List<SegmentActivityResponse> getSegmentActivities(Long segmentId) {

        return repository.findBySegmentIdOrderByCreatedAtDesc(segmentId)
                .stream()
                .map(this::map)
                .collect(Collectors.toList());
    }

    private SegmentActivityResponse map(SegmentActivity activity) {

        return new SegmentActivityResponse(
                activity.getId(),
                activity.getSegmentId(),
                activity.getSegmentName(),
                activity.getAction(),
                activity.getDescription(),
                activity.getPerformedBy(),
                activity.getCreatedAt()
        );
    }
}