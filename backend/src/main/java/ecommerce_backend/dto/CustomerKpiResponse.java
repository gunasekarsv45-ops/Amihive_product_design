package ecommerce_backend.dto;

public class CustomerKpiResponse {

    private Long totalCustomers;
    private Long activeCustomers;
    private Long newCustomersLast30Days;
    private Double avgCustomerSpend;
    private Long openSupportTickets;

    // =========================================================
    // TREND (compared with 7 days ago)
    // null = trend not available for that metric
    // =========================================================

    private KpiTrend totalCustomersTrend;
    private KpiTrend activeCustomersTrend;
    private KpiTrend newCustomersTrend;
    private KpiTrend avgCustomerSpendTrend;
    private KpiTrend openSupportTicketsTrend;

    private String comparisonLabel = "vs last 7 days";

    public CustomerKpiResponse() {
    }

    public CustomerKpiResponse(Long totalCustomers, Long activeCustomers,
                                Long newCustomersLast30Days, Double avgCustomerSpend,
                                Long openSupportTickets) {
        this.totalCustomers = totalCustomers;
        this.activeCustomers = activeCustomers;
        this.newCustomersLast30Days = newCustomersLast30Days;
        this.avgCustomerSpend = avgCustomerSpend;
        this.openSupportTickets = openSupportTickets;
    }

    public Long getTotalCustomers() {
        return totalCustomers;
    }

    public void setTotalCustomers(Long totalCustomers) {
        this.totalCustomers = totalCustomers;
    }

    public Long getActiveCustomers() {
        return activeCustomers;
    }

    public void setActiveCustomers(Long activeCustomers) {
        this.activeCustomers = activeCustomers;
    }

    public Long getNewCustomersLast30Days() {
        return newCustomersLast30Days;
    }

    public void setNewCustomersLast30Days(Long newCustomersLast30Days) {
        this.newCustomersLast30Days = newCustomersLast30Days;
    }

    public Double getAvgCustomerSpend() {
        return avgCustomerSpend;
    }

    public void setAvgCustomerSpend(Double avgCustomerSpend) {
        this.avgCustomerSpend = avgCustomerSpend;
    }

    public Long getOpenSupportTickets() {
        return openSupportTickets;
    }

    public void setOpenSupportTickets(Long openSupportTickets) {
        this.openSupportTickets = openSupportTickets;
    }

    public KpiTrend getTotalCustomersTrend() {
        return totalCustomersTrend;
    }

    public void setTotalCustomersTrend(KpiTrend totalCustomersTrend) {
        this.totalCustomersTrend = totalCustomersTrend;
    }

    public KpiTrend getActiveCustomersTrend() {
        return activeCustomersTrend;
    }

    public void setActiveCustomersTrend(KpiTrend activeCustomersTrend) {
        this.activeCustomersTrend = activeCustomersTrend;
    }

    public KpiTrend getNewCustomersTrend() {
        return newCustomersTrend;
    }

    public void setNewCustomersTrend(KpiTrend newCustomersTrend) {
        this.newCustomersTrend = newCustomersTrend;
    }

    public KpiTrend getAvgCustomerSpendTrend() {
        return avgCustomerSpendTrend;
    }

    public void setAvgCustomerSpendTrend(KpiTrend avgCustomerSpendTrend) {
        this.avgCustomerSpendTrend = avgCustomerSpendTrend;
    }

    public KpiTrend getOpenSupportTicketsTrend() {
        return openSupportTicketsTrend;
    }

    public void setOpenSupportTicketsTrend(KpiTrend openSupportTicketsTrend) {
        this.openSupportTicketsTrend = openSupportTicketsTrend;
    }

    public String getComparisonLabel() {
        return comparisonLabel;
    }

    public void setComparisonLabel(String comparisonLabel) {
        this.comparisonLabel = comparisonLabel;
    }
}