
package com.greengenai.greengenai_backend.entity;

import com.greengenai.greengenai_backend.enums.CalculationStatus;
import com.greengenai.greengenai_backend.enums.CalculationType;
import com.greengenai.greengenai_backend.enums.DataQuality;
import com.greengenai.greengenai_backend.enums.EnergyBasis;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(
        name = "impact_calculation_audits",
        indexes = {
                @Index(
                        name = "idx_impact_audit_org",
                        columnList = "organization_id"
                ),
                @Index(
                        name = "idx_impact_audit_usage",
                        columnList = "usage_record_id"
                ),
                @Index(
                        name = "idx_impact_audit_type",
                        columnList = "calculation_type"
                ),
                @Index(
                        name = "idx_impact_audit_time",
                        columnList = "calculated_at"
                )
        }
)
public class ImpactCalculationAudit {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usage_record_id", nullable = false)
    private AiUsageRecord usageRecord;

    @Enumerated(EnumType.STRING)
    @Column(name = "calculation_type", nullable = false)
    private CalculationType calculationType;

    @Enumerated(EnumType.STRING)
    @Column(name = "calculation_status", nullable = false)
    private CalculationStatus calculationStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "energy_basis")
    private EnergyBasis energyBasis;

    @Column(name = "region_code", length = 50)
    private String regionCode;

    @Column(name = "input_energy_wh", precision = 20, scale = 8)
    private BigDecimal inputEnergyWh;

    @Column(name = "facility_energy_kwh", precision = 20, scale = 10)
    private BigDecimal facilityEnergyKwh;

    @Column(name = "factor_id")
    private UUID factorId;

    @Column(name = "factor_name")
    private String factorName;

    @Column(name = "factor_value", precision = 20, scale = 10)
    private BigDecimal factorValue;

    @Column(name = "factor_unit")
    private String factorUnit;

    @Column(name = "factor_source")
    private String factorSource;

    @Column(name = "factor_source_url", length = 2048)
    private String factorSourceUrl;

    @Column(name = "factor_valid_from")
    private LocalDate factorValidFrom;

    @Column(name = "factor_valid_to")
    private LocalDate factorValidTo;

    @Column(name = "result_value", precision = 20, scale = 10)
    private BigDecimal resultValue;

    @Column(name = "result_unit")
    private String resultUnit;

    @Enumerated(EnumType.STRING)
    @Column(name = "evidence_quality")
    private DataQuality evidenceQuality;

    @Column(name = "calculation_method", columnDefinition = "TEXT")
    private String calculationMethod;

    @Column(name = "methodology_version")
    private String methodologyVersion;

    @Column(name = "assumptions", columnDefinition = "TEXT")
    private String assumptions;

    @Column(name = "reason", columnDefinition = "TEXT")
    private String reason;

    @Column(name = "calculated_at", nullable = false, updatable = false)
    private Instant calculatedAt;

    @PrePersist
    protected void onCreate() {
        calculatedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public Organization getOrganization() {
        return organization;
    }

    public void setOrganization(Organization organization) {
        this.organization = organization;
    }

    public AiUsageRecord getUsageRecord() {
        return usageRecord;
    }

    public void setUsageRecord(AiUsageRecord usageRecord) {
        this.usageRecord = usageRecord;
    }

    public CalculationType getCalculationType() {
        return calculationType;
    }

    public void setCalculationType(CalculationType calculationType) {
        this.calculationType = calculationType;
    }

    public CalculationStatus getCalculationStatus() {
        return calculationStatus;
    }

    public void setCalculationStatus(CalculationStatus calculationStatus) {
        this.calculationStatus = calculationStatus;
    }

    public EnergyBasis getEnergyBasis() {
        return energyBasis;
    }

    public void setEnergyBasis(EnergyBasis energyBasis) {
        this.energyBasis = energyBasis;
    }

    public String getRegionCode() {
        return regionCode;
    }

    public void setRegionCode(String regionCode) {
        this.regionCode = regionCode;
    }

    public BigDecimal getInputEnergyWh() {
        return inputEnergyWh;
    }

    public void setInputEnergyWh(BigDecimal inputEnergyWh) {
        this.inputEnergyWh = inputEnergyWh;
    }

    public BigDecimal getFacilityEnergyKwh() {
        return facilityEnergyKwh;
    }

    public void setFacilityEnergyKwh(BigDecimal facilityEnergyKwh) {
        this.facilityEnergyKwh = facilityEnergyKwh;
    }

    public UUID getFactorId() {
        return factorId;
    }

    public void setFactorId(UUID factorId) {
        this.factorId = factorId;
    }

    public String getFactorName() {
        return factorName;
    }

    public void setFactorName(String factorName) {
        this.factorName = factorName;
    }

    public BigDecimal getFactorValue() {
        return factorValue;
    }

    public void setFactorValue(BigDecimal factorValue) {
        this.factorValue = factorValue;
    }

    public String getFactorUnit() {
        return factorUnit;
    }

    public void setFactorUnit(String factorUnit) {
        this.factorUnit = factorUnit;
    }

    public String getFactorSource() {
        return factorSource;
    }

    public void setFactorSource(String factorSource) {
        this.factorSource = factorSource;
    }

    public String getFactorSourceUrl() {
        return factorSourceUrl;
    }

    public void setFactorSourceUrl(String factorSourceUrl) {
        this.factorSourceUrl = factorSourceUrl;
    }

    public LocalDate getFactorValidFrom() {
        return factorValidFrom;
    }

    public void setFactorValidFrom(LocalDate factorValidFrom) {
        this.factorValidFrom = factorValidFrom;
    }

    public LocalDate getFactorValidTo() {
        return factorValidTo;
    }

    public void setFactorValidTo(LocalDate factorValidTo) {
        this.factorValidTo = factorValidTo;
    }

    public BigDecimal getResultValue() {
        return resultValue;
    }

    public void setResultValue(BigDecimal resultValue) {
        this.resultValue = resultValue;
    }

    public String getResultUnit() {
        return resultUnit;
    }

    public void setResultUnit(String resultUnit) {
        this.resultUnit = resultUnit;
    }

    public DataQuality getEvidenceQuality() {
        return evidenceQuality;
    }

    public void setEvidenceQuality(DataQuality evidenceQuality) {
        this.evidenceQuality = evidenceQuality;
    }

    public String getCalculationMethod() {
        return calculationMethod;
    }

    public void setCalculationMethod(String calculationMethod) {
        this.calculationMethod = calculationMethod;
    }

    public String getMethodologyVersion() {
        return methodologyVersion;
    }

    public void setMethodologyVersion(String methodologyVersion) {
        this.methodologyVersion = methodologyVersion;
    }

    public String getAssumptions() {
        return assumptions;
    }

    public void setAssumptions(String assumptions) {
        this.assumptions = assumptions;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public Instant getCalculatedAt() {
        return calculatedAt;
    }
}
