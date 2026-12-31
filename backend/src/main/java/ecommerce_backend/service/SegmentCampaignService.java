package ecommerce_backend.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.CampaignRequest;
import ecommerce_backend.dto.CampaignResponse;
import ecommerce_backend.entity.Segment;
import ecommerce_backend.entity.SegmentCampaign;
import ecommerce_backend.repository.SegmentCampaignRepository;
import ecommerce_backend.repository.SegmentRepository;

@Service
public class SegmentCampaignService {

    private final SegmentCampaignRepository campaignRepository;
    private final SegmentRepository segmentRepository;
    private final SegmentActivityService activityService;

    public SegmentCampaignService(
            SegmentCampaignRepository campaignRepository,
            SegmentRepository segmentRepository,
            SegmentActivityService activityService) {

        this.campaignRepository = campaignRepository;
        this.segmentRepository = segmentRepository;
        this.activityService = activityService;
    }

    public CampaignResponse createCampaign(
            CampaignRequest request,
            String performedBy) {

        if (request.getName() == null ||
                request.getName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Campaign name is required");
        }

        if (request.getSegmentId() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Segment ID is required");
        }

        Segment segment = segmentRepository.findById(request.getSegmentId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Segment not found"));

        SegmentCampaign campaign = new SegmentCampaign();

        campaign.setName(request.getName());
        campaign.setSegment(segment);
        campaign.setStatus("DRAFT");
        campaign.setSentCount(0L);
        campaign.setOpenedCount(0L);
        campaign.setGeneratedRevenue(0.0);
        campaign.setCreatedAt(LocalDateTime.now());

        SegmentCampaign saved = campaignRepository.save(campaign);

        activityService.log(
                segment.getId(),
                segment.getName(),
                "CAMPAIGN_CREATED",
                "Campaign '" + campaign.getName() + "' created",
                performedBy
        );

        return map(saved);
    }

    public CampaignResponse sendCampaign(
            Long campaignId,
            String performedBy) {

        SegmentCampaign campaign =
                campaignRepository.findById(campaignId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Campaign not found"));

        Segment segment = campaign.getSegment();

        campaign.setStatus("SENT");

        long recipients =
                segment.getEstimatedCustomers() != null
                        ? segment.getEstimatedCustomers()
                        : 0L;

        campaign.setSentCount(recipients);
        campaign.setSentAt(LocalDateTime.now());

        SegmentCampaign saved = campaignRepository.save(campaign);

        activityService.log(
                segment.getId(),
                segment.getName(),
                "CAMPAIGN_SENT",
                "Campaign '" + campaign.getName() +
                        "' sent to " + recipients + " customers",
                performedBy
        );

        return map(saved);
    }

    public CampaignResponse recordOpen(Long campaignId) {

        SegmentCampaign campaign =
                campaignRepository.findById(campaignId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Campaign not found"));

        if (!"SENT".equalsIgnoreCase(campaign.getStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Campaign must be SENT before recording opens");
        }

        long sent = campaign.getSentCount() != null
                ? campaign.getSentCount()
                : 0L;

        long opened = campaign.getOpenedCount() != null
                ? campaign.getOpenedCount()
                : 0L;

        if (opened >= sent && sent > 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Opened count cannot exceed sent count");
        }

        campaign.setOpenedCount(opened + 1);

        return map(campaignRepository.save(campaign));
    }

    public List<CampaignResponse> getAllCampaigns() {

        return campaignRepository.findAll()
                .stream()
                .map(this::map)
                .collect(Collectors.toList());
    }

    private CampaignResponse map(SegmentCampaign campaign) {

        CampaignResponse response = new CampaignResponse();

        response.setId(campaign.getId());
        response.setName(campaign.getName());
        response.setSegmentId(campaign.getSegment().getId());
        response.setSegmentName(campaign.getSegment().getName());
        response.setStatus(campaign.getStatus());
        response.setSentCount(campaign.getSentCount());
        response.setOpenedCount(campaign.getOpenedCount());

        long sent = campaign.getSentCount() != null
                ? campaign.getSentCount()
                : 0L;

        long opened = campaign.getOpenedCount() != null
                ? campaign.getOpenedCount()
                : 0L;

        response.setOpenRate(
                sent > 0
                        ? opened * 100.0 / sent
                        : 0.0
        );

        response.setGeneratedRevenue(
                campaign.getGeneratedRevenue() != null
                        ? campaign.getGeneratedRevenue()
                        : 0.0
        );

        response.setCreatedAt(campaign.getCreatedAt());
        response.setSentAt(campaign.getSentAt());

        return response;
    }
}