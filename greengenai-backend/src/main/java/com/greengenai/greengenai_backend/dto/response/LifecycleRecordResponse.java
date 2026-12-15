
package com.greengenai.greengenai_backend.dto.response;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record LifecycleRecordResponse(

        UUID lifecycleRecordId,
        UUID applicationId,
        String stage,
        BigDecimal energyKwh,
        BigDecimal carbonKgCo2e,
        BigDecimal waterLitres,
        String dataQuality,
        String evidenceSource,
        String methodologyVersion,
        Instant lastUpdatedAt,
        String notes
) {}
