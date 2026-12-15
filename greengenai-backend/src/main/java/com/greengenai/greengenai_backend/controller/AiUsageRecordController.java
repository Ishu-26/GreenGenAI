
package com.greengenai.greengenai_backend.controller;

import com.greengenai.greengenai_backend.dto.request.CreateAiUsageRecordRequest;
import com.greengenai.greengenai_backend.dto.response.AiUsageRecordResponse;
import com.greengenai.greengenai_backend.service.AiUsageRecordService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/usage-records")
public class AiUsageRecordController {

    private final AiUsageRecordService aiUsageRecordService;

    public AiUsageRecordController(
            AiUsageRecordService aiUsageRecordService) {
        this.aiUsageRecordService = aiUsageRecordService;
    }

    // Create a usage record
    @PostMapping
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'AI_DEVELOPER')")
    public ResponseEntity<AiUsageRecordResponse> createUsageRecord(
            @Valid @RequestBody CreateAiUsageRecordRequest request) {

        AiUsageRecordResponse response =
                aiUsageRecordService.createUsageRecord(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Get all usage records for current organization
    @GetMapping
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER', 'CUSTOMER_VIEWER')")
    public ResponseEntity<List<AiUsageRecordResponse>> getMyUsageRecords() {

        return ResponseEntity.ok(
                aiUsageRecordService.getMyUsageRecords()
        );
    }

    // Get one usage record
    @GetMapping("/{recordId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER', 'CUSTOMER_VIEWER')")
    public ResponseEntity<AiUsageRecordResponse> getUsageRecord(
            @PathVariable UUID recordId) {

        return ResponseEntity.ok(
                aiUsageRecordService.getUsageRecord(recordId)
        );
    }

    // Get usage records for a particular application
    @GetMapping("/application/{applicationId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER', 'CUSTOMER_VIEWER')")
    public ResponseEntity<List<AiUsageRecordResponse>>
    getUsageRecordsByApplication(
            @PathVariable UUID applicationId) {

        return ResponseEntity.ok(
                aiUsageRecordService
                        .getUsageRecordsByApplication(applicationId)
        );
    }
}
