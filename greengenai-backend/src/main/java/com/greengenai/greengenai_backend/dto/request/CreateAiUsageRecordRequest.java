package com.greengenai.greengenai_backend.dto.request;


import com.greengenai.greengenai_backend.enums.DataQuality;
import com.greengenai.greengenai_backend.enums.RequestStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.UUID;

public record CreateAiUsageRecordRequest(

        @NotBlank
        @Size(max = 100)
        String requestId,

        @NotNull
        UUID applicationId,

        @NotBlank
        @Size(max = 100)
        String provider,

        @NotBlank
        @Size(max = 150)
        String modelId,

        @PositiveOrZero
        Integer inputTokens,

        @PositiveOrZero
        Integer outputTokens,

        @DecimalMin("0.0")
        BigDecimal energyWh,

        @DecimalMin("0.0")
        BigDecimal carbonKgCo2e,

        @DecimalMin("0.0")
        BigDecimal waterLitres,

        @PositiveOrZero
        Long latencyMs,

        @NotNull
        DataQuality dataQuality,

        @NotNull
        RequestStatus status
) {}
