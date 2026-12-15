package com.greengenai.greengenai_backend.dto.response;



import java.util.UUID;

public record RegisterResponse(
        String message,
        UUID userId,
        String fullName,
        String email,
        String role,
        UUID organizationId,
        String organizationName
) {}
