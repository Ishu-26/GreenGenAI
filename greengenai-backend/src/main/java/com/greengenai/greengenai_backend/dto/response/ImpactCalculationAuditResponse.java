
package com.greengenai.greengenai_backend.dto.response;

import com.greengenai.greengenai_backend.enums.CalculationStatus;
import com.greengenai.greengenai_backend.enums.CalculationType;
import com.greengenai.greengenai_backend.enums.DataQuality;
import com.greengenai.greengenai_backend.enums.EnergyBasis;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record ImpactCalculationAuditResponse(

        UUID auditId,

        UUID usageRecordId,

        CalculationType calculationType,

        CalculationStatus calculationStatus,

        EnergyBasis energyBasis,

        String regionCode,

        BigDecimal inputEnergyWh,

        BigDecimal facilityEnergyKwh,

        UUID factorId,

        String factorName,

        BigDecimal factorValue,

        String factorUnit,

        String factorSource,

        String factorSourceUrl,

        LocalDate factorValidFrom,

        LocalDate factorValidTo,

        BigDecimal resultValue,

        String resultUnit,

        DataQuality evidenceQuality,

        String calculationMethod,

        String methodologyVersion,

        String assumptions,

        String reason,

        Instant calculatedAt
) {}
