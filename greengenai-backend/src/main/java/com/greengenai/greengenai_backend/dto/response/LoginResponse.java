package com.greengenai.greengenai_backend.dto.response;


import java.util.UUID;

public record LoginResponse(

        String message,
        String accessToken,
        String tokenType,
        long expiresIn,
        UUID userId,
        String fullName,
        String email,
        String role,
        String status,
        UUID organizationId,
        String organizationName

) {}

