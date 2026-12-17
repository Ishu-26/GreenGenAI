
package com.greengenai.greengenai_backend.dto.response;

import com.greengenai.greengenai_backend.enums.DataQuality;
import com.greengenai.greengenai_backend.enums.EnergyBasis;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record CarbonCalculationResponse(

        UUID usageRecordId,

        String regionCode,

        EnergyBasis energyBasis,

        BigDecimal facilityEnergyKwh,

        BigDecimal gridCarbonIntensity,

        String gridFactorUnit,

        BigDecimal carbonKgCo2e,

        DataQuality evidenceQuality,

        String calculationStatus,

        String calculationMethod,

        String factorName,

        String factorSource,

        String factorSourceUrl,

        LocalDate factorValidFrom,

        LocalDate factorValidTo,

        UUID gridFactorId,

        String methodologyVersion,

        String assumptions,

        String reason
) {}
