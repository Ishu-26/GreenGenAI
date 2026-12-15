package com.greengenai.greengenai_backend.entity;


import com.greengenai.greengenai_backend.enums.DataQuality;
import com.greengenai.greengenai_backend.enums.LifecycleStage;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "lifecycle_records",
        indexes = {
                @Index(name = "idx_lifecycle_org", columnList = "organization_id"),
                @Index(name = "idx_lifecycle_app", columnList = "application_id"),
                @Index(name = "idx_lifecycle_stage", columnList = "stage")
        }
)
public class LifecycleRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false)
    private AiApplication application;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private LifecycleStage stage;

    @Column(precision = 16, scale = 6)
    private BigDecimal energyKwh;

    @Column(precision = 16, scale = 8)
    private BigDecimal carbonKgCo2e;

    @Column(precision = 16, scale = 6)
    private BigDecimal waterLitres;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private DataQuality dataQuality = DataQuality.UNKNOWN;

    @Column(length = 255)
    private String evidenceSource;

    @Column(nullable = false, length = 50)
    private String methodologyVersion;

    @Column(nullable = false)
    private Instant lastUpdatedAt;

    @Column(length = 1000)
    private String notes;

    public LifecycleRecord() {
    }

    @PrePersist
    @PreUpdate
    protected void onSave() {
        lastUpdatedAt = Instant.now();
    }

    // Generate getters and setters using IntelliJ

    public LifecycleStage getStage() {
        return stage;
    }

    public void setStage(LifecycleStage stage) {
        this.stage = stage;
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public Organization getOrganization() {
        return organization;
    }

    public void setOrganization(Organization organization) {
        this.organization = organization;
    }

    public AiApplication getApplication() {
        return application;
    }

    public void setApplication(AiApplication application) {
        this.application = application;
    }

    public BigDecimal getEnergyKwh() {
        return energyKwh;
    }

    public void setEnergyKwh(BigDecimal energyKwh) {
        this.energyKwh = energyKwh;
    }

    public BigDecimal getCarbonKgCo2e() {
        return carbonKgCo2e;
    }

    public void setCarbonKgCo2e(BigDecimal carbonKgCo2e) {
        this.carbonKgCo2e = carbonKgCo2e;
    }

    public BigDecimal getWaterLitres() {
        return waterLitres;
    }

    public void setWaterLitres(BigDecimal waterLitres) {
        this.waterLitres = waterLitres;
    }

    public DataQuality getDataQuality() {
        return dataQuality;
    }

    public void setDataQuality(DataQuality dataQuality) {
        this.dataQuality = dataQuality;
    }

    public String getEvidenceSource() {
        return evidenceSource;
    }

    public void setEvidenceSource(String evidenceSource) {
        this.evidenceSource = evidenceSource;
    }

    public String getMethodologyVersion() {
        return methodologyVersion;
    }

    public void setMethodologyVersion(String methodologyVersion) {
        this.methodologyVersion = methodologyVersion;
    }

    public Instant getLastUpdatedAt() {
        return lastUpdatedAt;
    }

    public void setLastUpdatedAt(Instant lastUpdatedAt) {
        this.lastUpdatedAt = lastUpdatedAt;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
