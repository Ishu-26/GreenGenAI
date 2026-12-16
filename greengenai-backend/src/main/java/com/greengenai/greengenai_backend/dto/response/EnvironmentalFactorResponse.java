package com.greengenai.greengenai_backend.dto.response;

import com.greengenai.greengenai_backend.enums.DataQuality;
import com.greengenai.greengenai_backend.enums.EnvironmentalFactorType;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record EnvironmentalFactorResponse(
        UUID id,
        EnvironmentalFactorType factorType,
        String factorName,
        String regionCode,
        BigDecimal value,
        String unit,
        String sourceName,
        String sourceUrl,
        String methodologyVersion,
        DataQuality evidenceQuality,
        String assumptions,
        LocalDate validFrom,
        LocalDate validTo,
        boolean active,
        Instant createdAt
) {}