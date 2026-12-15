package com.greengenai.greengenai_backend.repository;

import java.math.BigDecimal;
import java.util.UUID;

public interface ApplicationUsageSummaryProjection {

    UUID getApplicationId();

    String getApplicationName();

    Long getTotalRequests();

    Long getSuccessfulRequests();

    Long getFailedRequests();

    Long getPendingRequests();

    Long getTotalInputTokens();

    Long getTotalOutputTokens();

    Double getAverageLatencyMs();

    BigDecimal getTotalEnergyWh();

    BigDecimal getTotalCarbonKgCo2e();

    BigDecimal getTotalWaterLitres();
}