package ecommerce_backend.entity;

import com.fasterxml.jackson.annotation.JsonAlias;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(
    name = "colors",
    uniqueConstraints = {
        @UniqueConstraint(columnNames = "name")
    }
)
public class Color {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(length = 100)
    @JsonAlias({"hex", "hexColor", "colorCode"})
    private String hexCode;

    @Column(length = 1000)
    private String description;

    @Column(name = "status", length = 20)
    private String status = "Active";

    // Computed on read - not stored in DB
    @Transient
    private Long usageCount = 0L;

    public Color() {
    }

    public Color(String name, String hexCode, String description) {
        this.name = name;
        this.hexCode = hexCode;
        this.description = description;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getHexCode() {
        return hexCode;
    }

    public void setHexCode(String hexCode) {
        this.hexCode = hexCode;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    // Legacy rows created before this column existed are treated as Active
    public String getStatus() {
        return (status == null || status.isBlank()) ? "Active" : status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Long getUsageCount() {
        return usageCount;
    }

    public void setUsageCount(Long usageCount) {
        this.usageCount = usageCount;
    }
}