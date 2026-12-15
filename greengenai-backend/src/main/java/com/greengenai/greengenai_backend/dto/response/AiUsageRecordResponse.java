
package com.greengenai.greengenai_backend.dto.response;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record AiUsageRecordResponse(
        UUID usageRecordId,
        String requestId,
        UUID applicationId,
        String provider,
        String modelId,
        Integer inputTokens,
        Integer outputTokens,
        BigDecimal energyWh,
        BigDecimal carbonKgCo2e,
        BigDecimal waterLitres,
        Long latencyMs,
        String dataQuality,
        String status,
        Instant timestamp
) {}
