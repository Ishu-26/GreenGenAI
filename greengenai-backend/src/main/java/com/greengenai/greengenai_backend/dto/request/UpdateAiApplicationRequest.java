package com.greengenai.greengenai_backend.dto.request;




import com.greengenai.greengenai_backend.enums.ApplicationCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateAiApplicationRequest(

        @NotBlank
        @Size(max = 150)
        String name,

        @Size(max = 500)
        String description,

        @NotNull
        ApplicationCategory category,

        @Size(max = 100)
        String provider,

        @Size(max = 150)
        String modelId
) {}
