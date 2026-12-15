package com.greengenai.greengenai_backend.dto.response;

import com.greengenai.greengenai_backend.enums.DataQuality;

import java.math.BigDecimal;

public record DataQualityBreakdownResponse(

        DataQuality dataQuality,

        Long recordCount,

        Double recordPercentage,

        Long energyRecordCount,

        Long carbonRecordCount,

        Long waterRecordCount,

        BigDecimal totalEnergyWh,

        BigDecimal totalCarbonKgCo2e,

        BigDecimal totalWaterLitres

) {
}