package ecommerce_backend.dto;

/**
 * Trend of one KPI metric compared with its value 7 days ago.
 *
 * percent   : signed percentage change, rounded to 1 decimal (e.g. 8.2, -3.5, 0.0)
 * direction : "up" | "down" | "flat"
 */
public class KpiTrend {

    private Double percent;
    private String direction;

    public KpiTrend() {
    }

    public KpiTrend(Double percent, String direction) {
        this.percent = percent;
        this.direction = direction;
    }

    /**
     * Builds a trend from the current value and the value 7 days ago.
     * Previous = 0 is handled safely (no divide-by-zero):
     *   current > 0  -> +100.0
     *   current == 0 -> 0.0
     */
    public static KpiTrend of(double current, double previous) {

        double percent;

        if (previous == 0) {
            percent = current > 0 ? 100.0 : 0.0;
        } else {
            percent = ((current - previous) / previous) * 100.0;
        }

        percent = Math.round(percent * 10.0) / 10.0;

        String direction =
                percent > 0 ? "up"
                        : percent < 0 ? "down"
                        : "flat";

        return new KpiTrend(percent, direction);
    }

    public Double getPercent() {
        return percent;
    }

    public void setPercent(Double percent) {
        this.percent = percent;
    }

    public String getDirection() {
        return direction;
    }

    public void setDirection(String direction) {
        this.direction = direction;
    }
}