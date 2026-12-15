package com.greengenai.greengenai_backend.dto.response;




import java.util.UUID;

public record MemberResponse(
        UUID userId,
        String fullName,
        String email,
        String role,
        String status,
        java.time.Instant createdAt
) {}
