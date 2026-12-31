package ecommerce_backend.dto;

public class BannerKpiResponse {

    private Long totalBanners;
    private Long activeBanners;
    private Long scheduledBanners;
    private Long draftBanners;
    private Long archivedBanners;

    public BannerKpiResponse() {
    }

    public BannerKpiResponse(Long totalBanners, Long activeBanners, Long scheduledBanners,
                              Long draftBanners, Long archivedBanners) {
        this.totalBanners = totalBanners;
        this.activeBanners = activeBanners;
        this.scheduledBanners = scheduledBanners;
        this.draftBanners = draftBanners;
        this.archivedBanners = archivedBanners;
    }

    public Long getTotalBanners() {
        return totalBanners;
    }

    public void setTotalBanners(Long totalBanners) {
        this.totalBanners = totalBanners;
    }

    public Long getActiveBanners() {
        return activeBanners;
    }

    public void setActiveBanners(Long activeBanners) {
        this.activeBanners = activeBanners;
    }

    public Long getScheduledBanners() {
        return scheduledBanners;
    }

    public void setScheduledBanners(Long scheduledBanners) {
        this.scheduledBanners = scheduledBanners;
    }

    public Long getDraftBanners() {
        return draftBanners;
    }

    public void setDraftBanners(Long draftBanners) {
        this.draftBanners = draftBanners;
    }

    public Long getArchivedBanners() {
        return archivedBanners;
    }

    public void setArchivedBanners(Long archivedBanners) {
        this.archivedBanners = archivedBanners;
    }
}