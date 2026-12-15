package com.greengenai.greengenai_backend.dto.response;



import java.time.Instant;
import java.util.UUID;

public record AiApplicationResponse(
        UUID applicationId,
        String name,
        String description,
        String category,
        String provider,
        String modelId,
        String status,
        Instant createdAt,
        Instant updatedAt
) {}
