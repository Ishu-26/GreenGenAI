package com.greengenai.greengenai_backend.dto.response;

import com.greengenai.greengenai_backend.enums.DataQuality;
import com.greengenai.greengenai_backend.enums.EnergyBasis;

import java.math.BigDecimal;
import java.util.UUID;

public record EnergyCalculationResponse(

        UUID usageRecordId,

        String regionCode,

        EnergyBasis energyBasis,

        BigDecimal inputEnergyWh,

        BigDecimal pueFactor,

        BigDecimal facilityEnergyWh,

        BigDecimal facilityEnergyKwh,

        DataQuality evidenceQuality,

        String calculationStatus,

        String calculationMethod,

        String assumptions,

        UUID pueFactorId,

        String methodologyVersion,

        String reason

) {}