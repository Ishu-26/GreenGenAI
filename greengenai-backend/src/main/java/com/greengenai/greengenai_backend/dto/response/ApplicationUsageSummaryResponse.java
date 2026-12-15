package com.greengenai.greengenai_backend.dto.response;

import java.math.BigDecimal;
import java.util.UUID;

public record ApplicationUsageSummaryResponse(

        UUID applicationId,

        String applicationName,

        Long totalRequests,

        Long successfulRequests,

        Long failedRequests,

        Long pendingRequests,

        Long totalInputTokens,

        Long totalOutputTokens,

        Long totalTokens,

        Double averageLatencyMs,

        BigDecimal totalEnergyWh,

        BigDecimal totalCarbonKgCo2e,

        BigDecimal totalWaterLitres

) {
}