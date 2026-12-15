package com.greengenai.greengenai_backend.dto.request;




import com.greengenai.greengenai_backend.enums.UserRole;
import jakarta.validation.constraints.NotNull;

public record UpdateMemberRoleRequest(

        @NotNull(message = "New role is required")
        UserRole role

) {}
