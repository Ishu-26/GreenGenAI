package com.greengenai.greengenai_backend.entity;




import com.greengenai.greengenai_backend.enums.DataQuality;
import com.greengenai.greengenai_backend.enums.RequestStatus;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "ai_usage_records",
        indexes = {
                @Index(name = "idx_usage_org", columnList = "organization_id"),
                @Index(name = "idx_usage_app", columnList = "application_id"),
                @Index(name = "idx_usage_timestamp", columnList = "timestamp")
        },
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_usage_request_id",
                        columnNames = "request_id"
                )
        }
)
public class AiUsageRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "request_id", nullable = false, length = 100)
    private String requestId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false)
    private AiApplication application;

    @Column(nullable = false, length = 100)
    private String provider;

    @Column(nullable = false, length = 150)
    private String modelId;

    private Integer inputTokens;

    private Integer outputTokens;

    @Column(precision = 16, scale = 6)
    private BigDecimal energyWh;

    @Column(precision = 16, scale = 8)
    private BigDecimal carbonKgCo2e;

    @Column(precision = 16, scale = 6)
    private BigDecimal waterLitres;

    private Long latencyMs;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private DataQuality dataQuality = DataQuality.UNKNOWN;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private RequestStatus status = RequestStatus.PENDING;

    @Column(nullable = false)
    private Instant timestamp;

    public AiUsageRecord() {
    }

    @PrePersist
    protected void onCreate() {
        if (timestamp == null) {
            timestamp = Instant.now();
        }
    }

    // Generate getters and setters using IntelliJ

    public Integer getOutputTokens() {
        return outputTokens;
    }

    public void setOutputTokens(Integer outputTokens) {
        this.outputTokens = outputTokens;
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getRequestId() {
        return requestId;
    }

    public void setRequestId(String requestId) {
        this.requestId = requestId;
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

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }

    public String getModelId() {
        return modelId;
    }

    public void setModelId(String modelId) {
        this.modelId = modelId;
    }

    public Integer getInputTokens() {
        return inputTokens;
    }

    public void setInputTokens(Integer inputTokens) {
        this.inputTokens = inputTokens;
    }

    public BigDecimal getEnergyWh() {
        return energyWh;
    }

    public void setEnergyWh(BigDecimal energyWh) {
        this.energyWh = energyWh;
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

    public Long getLatencyMs() {
        return latencyMs;
    }

    public void setLatencyMs(Long latencyMs) {
        this.latencyMs = latencyMs;
    }

    public DataQuality getDataQuality() {
        return dataQuality;
    }

    public void setDataQuality(DataQuality dataQuality) {
        this.dataQuality = dataQuality;
    }

    public RequestStatus getStatus() {
        return status;
    }

    public void setStatus(RequestStatus status) {
        this.status = status;
    }

    public Instant getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Instant timestamp) {
        this.timestamp = timestamp;
    }
}
