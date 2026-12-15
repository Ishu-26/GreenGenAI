package com.greengenai.greengenai_backend.repository;

import com.greengenai.greengenai_backend.enums.DataQuality;

import java.math.BigDecimal;

public interface EnvironmentalQualityProjection {

    DataQuality getDataQuality();

    Long getRecordCount();

    Long getEnergyRecordCount();

    Long getCarbonRecordCount();

    Long getWaterRecordCount();

    BigDecimal getTotalEnergyWh();

    BigDecimal getTotalCarbonKgCo2e();

    BigDecimal getTotalWaterLitres();
}