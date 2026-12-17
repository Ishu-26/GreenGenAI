
package com.greengenai.greengenai_backend.dto.request;

import com.greengenai.greengenai_backend.enums.EnergyBasis;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record WaterCalculationRequest(

        @NotNull
        UUID usageRecordId,

        @NotNull
        EnergyBasis energyBasis,

        @NotBlank
        String regionCode,

        String timeZone
) {}
