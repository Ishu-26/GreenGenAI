
package com.greengenai.greengenai_backend.dto.response;

import com.greengenai.greengenai_backend.enums.DataQuality;
import com.greengenai.greengenai_backend.enums.EnergyBasis;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record WaterCalculationResponse(

        UUID usageRecordId,

        String regionCode,

        EnergyBasis energyBasis,

        String energyDenominator,

        BigDecimal energyKwh,

        BigDecimal waterIntensity,

        String waterIntensityUnit,

        BigDecimal waterLitres,

        DataQuality evidenceQuality,

        String calculationStatus,

        String calculationMethod,

        String factorName,

        String factorSource,

        String factorSourceUrl,

        LocalDate factorValidFrom,

        LocalDate factorValidTo,

        UUID waterFactorId,

        String methodologyVersion,

        String assumptions,

        String reason
) {}
