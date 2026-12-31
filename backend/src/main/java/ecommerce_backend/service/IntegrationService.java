package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.IntegrationRequest;
import ecommerce_backend.dto.IntegrationResponse;
import ecommerce_backend.dto.IntegrationSummaryResponse;
import ecommerce_backend.entity.Integration;
import ecommerce_backend.repository.IntegrationRepository;

@Service
public class IntegrationService {

    private final IntegrationRepository integrationRepository;

    private static final List<String> VALID_STATUSES =
            List.of("ACTIVE", "INACTIVE", "FAILED");

    public IntegrationService(
            IntegrationRepository integrationRepository) {

        this.integrationRepository = integrationRepository;
    }

    // =========================================================
    // CREATE
    // =========================================================

    public IntegrationResponse createIntegration(
            IntegrationRequest request) {

        if (request.getName() == null ||
                request.getName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Integration name is required"
            );
        }

        validateStatus(request.getStatus());

        Integration integration = new Integration();

        integration.setName(request.getName().trim());
        integration.setCategory(request.getCategory());
        integration.setDescription(request.getDescription());

        integration.setStatus(
                request.getStatus() != null &&
                !request.getStatus().isBlank()
                        ? request.getStatus()
                                .trim()
                                .toUpperCase()
                        : "INACTIVE"
        );

        integration.setWebhookUrl(
                request.getWebhookUrl()
        );

        integration.setSyncFrequency(
                request.getSyncFrequency()
        );

        integration.setConnectedAt(
                LocalDateTime.now()
        );

        Integration saved =
                integrationRepository.save(integration);

        return mapToResponse(saved);
    }

    // =========================================================
    // GET ALL
    // =========================================================

    public List<IntegrationResponse> getAllIntegrations() {

        return integrationRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // =========================================================
    // GET BY STATUS
    // =========================================================

    public List<IntegrationResponse> getIntegrationsByStatus(
            String status) {

        validateStatus(status);

        return integrationRepository
                .findByStatus(
                        status.trim().toUpperCase()
                )
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // =========================================================
    // SEARCH
    // =========================================================

    public List<IntegrationResponse> searchIntegrations(
            String keyword) {

        return integrationRepository
                .findByNameContainingIgnoreCase(
                        keyword.trim()
                )
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // =========================================================
    // SEARCH + STATUS
    // =========================================================

    public List<IntegrationResponse> searchIntegrations(
            String keyword,
            String status) {

        validateStatus(status);

        return integrationRepository
                .findByStatusAndNameContainingIgnoreCase(
                        status.trim().toUpperCase(),
                        keyword.trim()
                )
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // =========================================================
    // GET BY ID
    // =========================================================

    public Optional<IntegrationResponse> getIntegrationById(
            Long id) {

        return integrationRepository
                .findById(id)
                .map(this::mapToResponse);
    }

    // =========================================================
    // UPDATE
    // =========================================================

    public Optional<IntegrationResponse> updateIntegration(
            Long id,
            IntegrationRequest request) {

        return integrationRepository.findById(id)
                .map(integration -> {

                    if (request.getName() != null &&
                            !request.getName().isBlank()) {

                        integration.setName(
                                request.getName().trim()
                        );
                    }

                    if (request.getCategory() != null) {

                        integration.setCategory(
                                request.getCategory()
                        );
                    }

                    if (request.getDescription() != null) {

                        integration.setDescription(
                                request.getDescription()
                        );
                    }

                    if (request.getWebhookUrl() != null) {

                        integration.setWebhookUrl(
                                request.getWebhookUrl()
                        );
                    }

                    if (request.getSyncFrequency() != null) {

                        integration.setSyncFrequency(
                                request.getSyncFrequency()
                        );
                    }

                    if (request.getStatus() != null &&
                            !request.getStatus().isBlank()) {

                        validateStatus(
                                request.getStatus()
                        );

                        integration.setStatus(
                                request.getStatus()
                                        .trim()
                                        .toUpperCase()
                        );
                    }

                    Integration updated =
                            integrationRepository.save(
                                    integration
                            );

                    return mapToResponse(updated);
                });
    }

    // =========================================================
    // UPDATE STATUS
    // =========================================================

    public Optional<IntegrationResponse>
            updateIntegrationStatus(
                    Long id,
                    String status) {

        validateStatus(status);

        return integrationRepository.findById(id)
                .map(integration -> {

                    String normalizedStatus =
                            status.trim().toUpperCase();

                    integration.setStatus(
                            normalizedStatus
                    );

                    /*
                     * When an integration becomes ACTIVE,
                     * record the sync time.
                     */
                    if ("ACTIVE".equals(normalizedStatus)) {

                        integration.setLastSyncAt(
                                LocalDateTime.now()
                        );
                    }

                    Integration updated =
                            integrationRepository.save(
                                    integration
                            );

                    return mapToResponse(updated);
                });
    }

    // =========================================================
    // DELETE
    // =========================================================

    public boolean deleteIntegration(Long id) {

        if (integrationRepository.existsById(id)) {

            integrationRepository.deleteById(id);

            return true;
        }

        return false;
    }

    // =========================================================
    // SUMMARY
    // =========================================================

    public IntegrationSummaryResponse getSummary() {

        List<Integration> all =
                integrationRepository.findAll();

        long total = all.size();

        long active =
                all.stream()
                        .filter(i ->
                                "ACTIVE".equalsIgnoreCase(
                                        i.getStatus()
                                ))
                        .count();

        long inactive =
                all.stream()
                        .filter(i ->
                                "INACTIVE".equalsIgnoreCase(
                                        i.getStatus()
                                ))
                        .count();

        long failed =
                all.stream()
                        .filter(i ->
                                "FAILED".equalsIgnoreCase(
                                        i.getStatus()
                                ))
                        .count();

        return new IntegrationSummaryResponse(
                total,
                active,
                inactive,
                failed
        );
    }

    // =========================================================
    // STATUS VALIDATION
    // =========================================================

    private void validateStatus(String status) {

        if (status == null ||
                status.isBlank()) {

            return;
        }

        String normalizedStatus =
                status.trim().toUpperCase();

        if (!VALID_STATUSES.contains(
                normalizedStatus)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid status: " +
                    status +
                    ". Must be one of " +
                    VALID_STATUSES
            );
        }
    }

    // =========================================================
    // ENTITY -> RESPONSE
    // =========================================================

    private IntegrationResponse mapToResponse(
            Integration integration) {

        return new IntegrationResponse(
                integration.getId(),
                integration.getName(),
                integration.getCategory(),
                integration.getDescription(),
                integration.getStatus(),
                integration.getWebhookUrl(),
                integration.getSyncFrequency(),
                integration.getLastSyncAt(),
                integration.getConnectedAt()
        );
    }
}