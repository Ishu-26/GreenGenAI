
package com.greengenai.greengenai_backend.controller;

import com.greengenai.greengenai_backend.dto.request.CreateLifecycleRecordRequest;
import com.greengenai.greengenai_backend.dto.request.UpdateLifecycleRecordRequest;
import com.greengenai.greengenai_backend.dto.response.LifecycleRecordResponse;
import com.greengenai.greengenai_backend.enums.LifecycleStage;
import com.greengenai.greengenai_backend.service.LifecycleRecordService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/lifecycle-records")
public class LifecycleRecordController {

    private final LifecycleRecordService lifecycleRecordService;

    public LifecycleRecordController(
            LifecycleRecordService lifecycleRecordService) {
        this.lifecycleRecordService = lifecycleRecordService;
    }

    // CREATE lifecycle record
    @PostMapping
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER')")
    public ResponseEntity<LifecycleRecordResponse> createLifecycleRecord(
            @Valid @RequestBody CreateLifecycleRecordRequest request) {

        LifecycleRecordResponse response =
                lifecycleRecordService.createLifecycleRecord(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // GET all records for logged-in user's organization
    @GetMapping
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER', 'CUSTOMER_VIEWER')")
    public ResponseEntity<List<LifecycleRecordResponse>> getMyLifecycleRecords() {

        return ResponseEntity.ok(
                lifecycleRecordService.getMyLifecycleRecords()
        );
    }

    // GET one lifecycle record
    @GetMapping("/{recordId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER', 'CUSTOMER_VIEWER')")
    public ResponseEntity<LifecycleRecordResponse> getLifecycleRecord(
            @PathVariable UUID recordId) {

        return ResponseEntity.ok(
                lifecycleRecordService.getLifecycleRecord(recordId)
        );
    }

    // GET records by application
    @GetMapping("/application/{applicationId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER', 'CUSTOMER_VIEWER')")
    public ResponseEntity<List<LifecycleRecordResponse>> getRecordsByApplication(
            @PathVariable UUID applicationId) {

        return ResponseEntity.ok(
                lifecycleRecordService.getRecordsByApplication(applicationId)
        );
    }

    // GET records by application and lifecycle stage
    @GetMapping("/application/{applicationId}/stage/{stage}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER', 'CUSTOMER_VIEWER')")
    public ResponseEntity<List<LifecycleRecordResponse>> getRecordsByApplicationAndStage(
            @PathVariable UUID applicationId,
            @PathVariable LifecycleStage stage) {

        return ResponseEntity.ok(
                lifecycleRecordService.getRecordsByApplicationAndStage(
                        applicationId, stage
                )
        );
    }

    // UPDATE lifecycle record
    @PutMapping("/{recordId}")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER')")
    public ResponseEntity<LifecycleRecordResponse> updateLifecycleRecord(
            @PathVariable UUID recordId,
            @Valid @RequestBody UpdateLifecycleRecordRequest request) {

        return ResponseEntity.ok(
                lifecycleRecordService.updateLifecycleRecord(recordId, request)
        );
    }
}
