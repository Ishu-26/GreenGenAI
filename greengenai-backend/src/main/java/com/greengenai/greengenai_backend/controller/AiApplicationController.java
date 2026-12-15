package com.greengenai.greengenai_backend.controller;



import com.greengenai.greengenai_backend.dto.request.CreateAiApplicationRequest;
import com.greengenai.greengenai_backend.dto.request.UpdateAiApplicationRequest;
import com.greengenai.greengenai_backend.dto.response.AiApplicationResponse;
import com.greengenai.greengenai_backend.service.AiApplicationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/applications")
public class AiApplicationController {

    private final AiApplicationService aiApplicationService;

    public AiApplicationController(
            AiApplicationService aiApplicationService) {
        this.aiApplicationService = aiApplicationService;
    }

    // Create application
    @PostMapping
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'AI_DEVELOPER')")
    public ResponseEntity<AiApplicationResponse> createApplication(
            @Valid @RequestBody CreateAiApplicationRequest request) {

        AiApplicationResponse response =
                aiApplicationService.createApplication(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Get all applications of current organization
    @GetMapping
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER', 'CUSTOMER_VIEWER')")
    public ResponseEntity<List<AiApplicationResponse>> getMyApplications() {

        return ResponseEntity.ok(
                aiApplicationService.getMyApplications()
        );
    }

    // Get application by ID
    @GetMapping("/{applicationId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER', 'CUSTOMER_VIEWER')")
    public ResponseEntity<AiApplicationResponse> getApplication(
            @PathVariable UUID applicationId) {

        return ResponseEntity.ok(
                aiApplicationService.getApplication(applicationId)
        );
    }

    // Update application
    @PutMapping("/{applicationId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'AI_DEVELOPER')")
    public ResponseEntity<AiApplicationResponse> updateApplication(
            @PathVariable UUID applicationId,
            @Valid @RequestBody UpdateAiApplicationRequest request) {

        return ResponseEntity.ok(
                aiApplicationService.updateApplication(
                        applicationId, request
                )
        );
    }
}
