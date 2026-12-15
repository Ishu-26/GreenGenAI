package com.greengenai.greengenai_backend.repository;

public interface UsageSummaryProjection {

    Long getTotalRequests();

    Long getSuccessfulRequests();

    Long getFailedRequests();

    Long getPendingRequests();

    Long getTotalInputTokens();

    Long getTotalOutputTokens();

    Double getAverageLatencyMs();

    Double getTotalEnergyWh();

    Double getTotalCarbonKgCo2e();

    Double getTotalWaterLitres();
}