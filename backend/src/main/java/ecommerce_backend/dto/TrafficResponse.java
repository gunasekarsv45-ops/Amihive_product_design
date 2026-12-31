package ecommerce_backend.dto;

public class TrafficResponse {

    private Long direct;
    private Long organicSearch;
    private Long socialMedia;
    private Long referral;
    private Long other;
    private Long totalSessions;

    public TrafficResponse() {
    }

    public TrafficResponse(
            Long direct,
            Long organicSearch,
            Long socialMedia,
            Long referral,
            Long other,
            Long totalSessions) {

        this.direct = direct;
        this.organicSearch = organicSearch;
        this.socialMedia = socialMedia;
        this.referral = referral;
        this.other = other;
        this.totalSessions = totalSessions;
    }

    public Long getDirect() {
        return direct;
    }

    public void setDirect(Long direct) {
        this.direct = direct;
    }

    public Long getOrganicSearch() {
        return organicSearch;
    }

    public void setOrganicSearch(Long organicSearch) {
        this.organicSearch = organicSearch;
    }

    public Long getSocialMedia() {
        return socialMedia;
    }

    public void setSocialMedia(Long socialMedia) {
        this.socialMedia = socialMedia;
    }

    public Long getReferral() {
        return referral;
    }

    public void setReferral(Long referral) {
        this.referral = referral;
    }

    public Long getOther() {
        return other;
    }

    public void setOther(Long other) {
        this.other = other;
    }

    public Long getTotalSessions() {
        return totalSessions;
    }

    public void setTotalSessions(Long totalSessions) {
        this.totalSessions = totalSessions;
    }
}