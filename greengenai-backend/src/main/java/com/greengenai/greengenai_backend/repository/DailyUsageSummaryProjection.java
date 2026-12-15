package com.greengenai.greengenai_backend.repository;

import java.math.BigDecimal;
import java.time.LocalDate;

public interface DailyUsageSummaryProjection {

    LocalDate getUsageDate();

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