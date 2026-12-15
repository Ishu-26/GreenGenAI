
package com.greengenai.greengenai_backend.dto.request;

import com.greengenai.greengenai_backend.enums.DataQuality;
import com.greengenai.greengenai_backend.enums.LifecycleStage;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.UUID;

public record CreateLifecycleRecordRequest(

        @NotNull(message = "Application ID is required")
        UUID applicationId,

        @NotNull(message = "Lifecycle stage is required")
        LifecycleStage stage,

        @DecimalMin(value = "0.0", message = "Energy cannot be negative")
        BigDecimal energyKwh,

        @DecimalMin(value = "0.0", message = "Carbon cannot be negative")
        BigDecimal carbonKgCo2e,

        @DecimalMin(value = "0.0", message = "Water usage cannot be negative")
        BigDecimal waterLitres,

        @NotNull(message = "Data quality is required")
        DataQuality dataQuality,

        @Size(max = 255, message = "Evidence source cannot exceed 255 characters")
        String evidenceSource,

        @NotBlank(message = "Methodology version is required")
        @Size(max = 50, message = "Methodology version cannot exceed 50 characters")
        String methodologyVersion,

        @Size(max = 1000, message = "Notes cannot exceed 1000 characters")
        String notes
) {}
