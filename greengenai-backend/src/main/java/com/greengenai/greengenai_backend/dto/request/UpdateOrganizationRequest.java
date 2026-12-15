package com.greengenai.greengenai_backend.dto.request;



import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateOrganizationRequest(

        @NotBlank(message = "Organization name is required")
        @Size(max = 150, message = "Organization name cannot exceed 150 characters")
        String name,

        @NotBlank(message = "Industry is required")
        @Size(max = 100, message = "Industry cannot exceed 100 characters")
        String industry,

        @NotBlank(message = "Country is required")
        @Size(max = 100, message = "Country cannot exceed 100 characters")
        String country

) {}
