package com.greengenai.greengenai_backend.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;

public record DailyUsageSummaryResponse(

        LocalDate usageDate,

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