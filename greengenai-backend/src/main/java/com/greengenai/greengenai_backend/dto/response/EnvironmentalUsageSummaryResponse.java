package com.greengenai.greengenai_backend.dto.response;

import java.math.BigDecimal;
import java.util.List;

public record EnvironmentalUsageSummaryResponse(

        Long totalUsageRecords,

        BigDecimal totalEnergyWh,

        BigDecimal totalCarbonKgCo2e,

        BigDecimal totalWaterLitres,

        EnvironmentalMetricCoverageResponse energyCoverage,

        EnvironmentalMetricCoverageResponse carbonCoverage,

        EnvironmentalMetricCoverageResponse waterCoverage,

        List<DataQualityBreakdownResponse> dataQualityBreakdown

) {
}