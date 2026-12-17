
package com.greengenai.greengenai_backend.service;

import com.greengenai.greengenai_backend.entity.AiUsageRecord;
import com.greengenai.greengenai_backend.entity.EnvironmentalFactor;
import com.greengenai.greengenai_backend.entity.ImpactCalculationAudit;
import com.greengenai.greengenai_backend.entity.Organization;
import com.greengenai.greengenai_backend.enums.CalculationStatus;
import com.greengenai.greengenai_backend.enums.CalculationType;
import com.greengenai.greengenai_backend.enums.DataQuality;
import com.greengenai.greengenai_backend.enums.EnergyBasis;
import com.greengenai.greengenai_backend.repository.ImpactCalculationAuditRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

@Service
public class ImpactCalculationAuditService {

    private final ImpactCalculationAuditRepository auditRepository;

    public ImpactCalculationAuditService(
            ImpactCalculationAuditRepository auditRepository
    ) {
        this.auditRepository = auditRepository;
    }

    @Transactional
    public ImpactCalculationAudit record(
            Organization organization,
            AiUsageRecord usageRecord,
            CalculationType calculationType,
            CalculationStatus calculationStatus,
            EnergyBasis energyBasis,
            String regionCode,
            BigDecimal inputEnergyWh,
            BigDecimal facilityEnergyKwh,
            EnvironmentalFactor factor,
            BigDecimal resultValue,
            String resultUnit,
            DataQuality evidenceQuality,
            String calculationMethod,
            String methodologyVersion,
            String assumptions,
            String reason
    ) {

        ImpactCalculationAudit audit = new ImpactCalculationAudit();

        audit.setOrganization(organization);
        audit.setUsageRecord(usageRecord);

        audit.setCalculationType(calculationType);
        audit.setCalculationStatus(calculationStatus);

        audit.setEnergyBasis(energyBasis);
        audit.setRegionCode(regionCode);

        audit.setInputEnergyWh(inputEnergyWh);
        audit.setFacilityEnergyKwh(facilityEnergyKwh);

        if (factor != null) {
            audit.setFactorId(factor.getId());
            audit.setFactorName(factor.getFactorName());
            audit.setFactorValue(factor.getValue());
            audit.setFactorUnit(factor.getUnit());
            audit.setFactorSource(factor.getSourceName());
            audit.setFactorSourceUrl(factor.getSourceUrl());
            audit.setFactorValidFrom(factor.getValidFrom());
            audit.setFactorValidTo(factor.getValidTo());
        }

        audit.setResultValue(resultValue);
        audit.setResultUnit(resultUnit);

        audit.setEvidenceQuality(evidenceQuality);
        audit.setCalculationMethod(calculationMethod);
        audit.setMethodologyVersion(methodologyVersion);
        audit.setAssumptions(assumptions);
        audit.setReason(reason);

        return auditRepository.save(audit);
    }
}
