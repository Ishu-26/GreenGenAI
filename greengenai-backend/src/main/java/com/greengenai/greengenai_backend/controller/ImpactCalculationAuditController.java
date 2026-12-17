
package com.greengenai.greengenai_backend.controller;

import com.greengenai.greengenai_backend.dto.response.ImpactCalculationAuditResponse;
import com.greengenai.greengenai_backend.entity.ImpactCalculationAudit;
import com.greengenai.greengenai_backend.repository.ImpactCalculationAuditRepository;
import com.greengenai.greengenai_backend.service.CurrentUserService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/impact/audit")
public class ImpactCalculationAuditController {

    private final ImpactCalculationAuditRepository auditRepository;
    private final CurrentUserService currentUserService;

    public ImpactCalculationAuditController(
            ImpactCalculationAuditRepository auditRepository,
            CurrentUserService currentUserService
    ) {
        this.auditRepository = auditRepository;
        this.currentUserService = currentUserService;
    }

    @GetMapping("/usage/{usageRecordId}")
    @PreAuthorize("hasAnyRole('PLATFORM_ADMIN', 'ORG_ADMIN', "
            + "'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER', "
            + "'CUSTOMER_VIEWER')")
    public List<ImpactCalculationAuditResponse> getUsageAuditHistory(
            @PathVariable UUID usageRecordId
    ) {

        var currentUser =
                currentUserService.getCurrentUserWithOrganization();

        UUID organizationId =
                currentUser.getOrganization().getId();

        return auditRepository
                .findByUsageRecord_IdAndOrganization_IdOrderByCalculatedAtDesc(
                        usageRecordId,
                        organizationId
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private ImpactCalculationAuditResponse toResponse(
            ImpactCalculationAudit audit
    ) {
        return new ImpactCalculationAuditResponse(
                audit.getId(),
                audit.getUsageRecord().getId(),
                audit.getCalculationType(),
                audit.getCalculationStatus(),
                audit.getEnergyBasis(),
                audit.getRegionCode(),
                audit.getInputEnergyWh(),
                audit.getFacilityEnergyKwh(),
                audit.getFactorId(),
                audit.getFactorName(),
                audit.getFactorValue(),
                audit.getFactorUnit(),
                audit.getFactorSource(),
                audit.getFactorSourceUrl(),
                audit.getFactorValidFrom(),
                audit.getFactorValidTo(),
                audit.getResultValue(),
                audit.getResultUnit(),
                audit.getEvidenceQuality(),
                audit.getCalculationMethod(),
                audit.getMethodologyVersion(),
                audit.getAssumptions(),
                audit.getReason(),
                audit.getCalculatedAt()
        );
    }
}
