package com.greengenai.greengenai_backend.dto.response;

public record OrganizationUsageSummaryResponse(

        Long totalRequests,

        Long successfulRequests,

        Long failedRequests,

        Long pendingRequests,

        Long totalInputTokens,

        Long totalOutputTokens,

        Long totalTokens,

        Double averageLatencyMs,

        Double totalEnergyWh,

        Double totalCarbonKgCo2e,

        Double totalWaterLitres

) {
}