package com.greengenai.greengenai_backend.dto.response;



import java.util.UUID;

public record OrganizationResponse(
        UUID organizationId,
        String name,
        String industry,
        String country,
        String status,
        java.time.Instant createdAt
) {}
