package com.greengenai.greengenai_backend.dto.request;

import com.greengenai.greengenai_backend.enums.DataQuality;
import com.greengenai.greengenai_backend.enums.EnvironmentalFactorType;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CreateEnvironmentalFactorRequest(

        @NotNull
        EnvironmentalFactorType factorType,

        @NotBlank
        String factorName,

        @NotBlank
        String regionCode,

        @NotNull
        @DecimalMin(value = "0.0", inclusive = false)
        BigDecimal value,

        @NotBlank
        String unit,

        @NotBlank
        String sourceName,

        String sourceUrl,

        @NotBlank
        String methodologyVersion,

        @NotNull
        DataQuality evidenceQuality,

        String assumptions,

        @NotNull
        LocalDate validFrom,

        LocalDate validTo

) {}