package com.greengenai.greengenai_backend.entity;

import com.greengenai.greengenai_backend.enums.DataQuality;
import com.greengenai.greengenai_backend.enums.EnvironmentalFactorType;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(
        name = "environmental_factors",
        indexes = {
                @Index(
                        name = "idx_environmental_factor_lookup",
                        columnList = "factor_type, region_code, valid_from, valid_to"
                )
        }
)
public class EnvironmentalFactor {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(name = "factor_type", nullable = false)
    private EnvironmentalFactorType factorType;

    @Column(name = "factor_name", nullable = false)
    private String factorName;

    @Column(name = "region_code", nullable = false)
    private String regionCode;

    @Column(nullable = false, precision = 20, scale = 10)
    private BigDecimal value;

    @Column(nullable = false)
    private String unit;

    @Column(name = "source_name", nullable = false)
    private String sourceName;

    @Column(name = "source_url", length = 1000)
    private String sourceUrl;

    @Column(name = "methodology_version", nullable = false)
    private String methodologyVersion;

    @Enumerated(EnumType.STRING)
    @Column(name = "evidence_quality", nullable = false)
    private DataQuality evidenceQuality;

    @Column(columnDefinition = "TEXT")
    private String assumptions;

    @Column(name = "valid_from", nullable = false)
    private LocalDate validFrom;

    @Column(name = "valid_to")
    private LocalDate validTo;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    public void onCreate() {
        createdAt = Instant.now();
    }

    // Getters and setters

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public EnvironmentalFactorType getFactorType() { return factorType; }
    public void setFactorType(EnvironmentalFactorType factorType) {
        this.factorType = factorType;
    }

    public String getFactorName() { return factorName; }
    public void setFactorName(String factorName) {
        this.factorName = factorName;
    }

    public String getRegionCode() { return regionCode; }
    public void setRegionCode(String regionCode) {
        this.regionCode = regionCode;
    }

    public BigDecimal getValue() { return value; }
    public void setValue(BigDecimal value) { this.value = value; }

    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }

    public String getSourceName() { return sourceName; }
    public void setSourceName(String sourceName) {
        this.sourceName = sourceName;
    }

    public String getSourceUrl() { return sourceUrl; }
    public void setSourceUrl(String sourceUrl) {
        this.sourceUrl = sourceUrl;
    }

    public String getMethodologyVersion() { return methodologyVersion; }
    public void setMethodologyVersion(String methodologyVersion) {
        this.methodologyVersion = methodologyVersion;
    }

    public DataQuality getEvidenceQuality() { return evidenceQuality; }
    public void setEvidenceQuality(DataQuality evidenceQuality) {
        this.evidenceQuality = evidenceQuality;
    }

    public String getAssumptions() { return assumptions; }
    public void setAssumptions(String assumptions) {
        this.assumptions = assumptions;
    }

    public LocalDate getValidFrom() { return validFrom; }
    public void setValidFrom(LocalDate validFrom) {
        this.validFrom = validFrom;
    }

    public LocalDate getValidTo() { return validTo; }
    public void setValidTo(LocalDate validTo) {
        this.validTo = validTo;
    }

    public boolean isActive() { return active; }
    public void setActive(boolean active) {
        this.active = active;
    }

    public Instant getCreatedAt() { return createdAt; }
}