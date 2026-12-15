
package com.greengenai.greengenai_backend.service;

import com.greengenai.greengenai_backend.dto.request.CreateLifecycleRecordRequest;
import com.greengenai.greengenai_backend.dto.request.UpdateLifecycleRecordRequest;
import com.greengenai.greengenai_backend.dto.response.LifecycleRecordResponse;
import com.greengenai.greengenai_backend.entity.AiApplication;
import com.greengenai.greengenai_backend.entity.AppUser;
import com.greengenai.greengenai_backend.entity.LifecycleRecord;
import com.greengenai.greengenai_backend.enums.UserRole;
import com.greengenai.greengenai_backend.repository.AiApplicationRepository;
import com.greengenai.greengenai_backend.repository.LifecycleRecordRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
public class LifecycleRecordService {

    private final LifecycleRecordRepository lifecycleRecordRepository;
    private final AiApplicationRepository aiApplicationRepository;
    private final CurrentUserService currentUserService;

    public LifecycleRecordService(
            LifecycleRecordRepository lifecycleRecordRepository,
            AiApplicationRepository aiApplicationRepository,
            CurrentUserService currentUserService) {

        this.lifecycleRecordRepository = lifecycleRecordRepository;
        this.aiApplicationRepository = aiApplicationRepository;
        this.currentUserService = currentUserService;
    }

    // CREATE a lifecycle record
    @Transactional
    public LifecycleRecordResponse createLifecycleRecord(
            CreateLifecycleRecordRequest request) {

        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();
        checkWritePermission(currentUser);

        UUID organizationId = currentUser.getOrganization().getId();

        AiApplication application =
                aiApplicationRepository.findByIdAndOrganization_Id(
                        request.applicationId(), organizationId
                ).orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Application not found in your organization"
                ));

        LifecycleRecord record = new LifecycleRecord();

        record.setOrganization(currentUser.getOrganization());
        record.setApplication(application);
        record.setStage(request.stage());
        record.setEnergyKwh(request.energyKwh());
        record.setCarbonKgCo2e(request.carbonKgCo2e());
        record.setWaterLitres(request.waterLitres());
        record.setDataQuality(request.dataQuality());
        record.setEvidenceSource(trimToNull(request.evidenceSource()));
        record.setMethodologyVersion(request.methodologyVersion().trim());
        record.setNotes(trimToNull(request.notes()));

        LifecycleRecord savedRecord =
                lifecycleRecordRepository.save(record);

        return mapToResponse(savedRecord);
    }

    // GET all lifecycle records belonging to the current organization
    @Transactional(readOnly = true)
    public List<LifecycleRecordResponse> getMyLifecycleRecords() {

        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        UUID organizationId = currentUser.getOrganization().getId();

        return lifecycleRecordRepository
                .findByOrganization_Id(organizationId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET one lifecycle record
    @Transactional(readOnly = true)
    public LifecycleRecordResponse getLifecycleRecord(UUID recordId) {

        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        UUID organizationId = currentUser.getOrganization().getId();

        LifecycleRecord record =
                lifecycleRecordRepository.findByIdAndOrganization_Id(
                        recordId, organizationId
                ).orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Lifecycle record not found"
                ));

        return mapToResponse(record);
    }

    // GET lifecycle records for a particular application
    @Transactional(readOnly = true)
    public List<LifecycleRecordResponse> getRecordsByApplication(
            UUID applicationId) {

        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        UUID organizationId = currentUser.getOrganization().getId();

        boolean applicationExists =
                aiApplicationRepository.existsByIdAndOrganization_Id(
                        applicationId, organizationId
                );

        if (!applicationExists) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Application not found in your organization"
            );
        }

        return lifecycleRecordRepository
                .findByApplication_IdAndOrganization_Id(
                        applicationId, organizationId
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // FILTER lifecycle records by application and lifecycle stage
    @Transactional(readOnly = true)
    public List<LifecycleRecordResponse> getRecordsByApplicationAndStage(
            UUID applicationId,
            com.greengenai.greengenai_backend.enums.LifecycleStage stage) {

        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        UUID organizationId = currentUser.getOrganization().getId();

        boolean applicationExists =
                aiApplicationRepository.existsByIdAndOrganization_Id(
                        applicationId, organizationId
                );

        if (!applicationExists) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Application not found in your organization"
            );
        }

        return lifecycleRecordRepository
                .findByApplication_IdAndStageAndOrganization_Id(
                        applicationId, stage, organizationId
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // UPDATE an existing lifecycle record
    @Transactional
    public LifecycleRecordResponse updateLifecycleRecord(
            UUID recordId,
            UpdateLifecycleRecordRequest request) {

        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        checkWritePermission(currentUser);

        UUID organizationId = currentUser.getOrganization().getId();

        LifecycleRecord record =
                lifecycleRecordRepository.findByIdAndOrganization_Id(
                        recordId, organizationId
                ).orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Lifecycle record not found"
                ));

        record.setStage(request.stage());
        record.setEnergyKwh(request.energyKwh());
        record.setCarbonKgCo2e(request.carbonKgCo2e());
        record.setWaterLitres(request.waterLitres());
        record.setDataQuality(request.dataQuality());
        record.setEvidenceSource(trimToNull(request.evidenceSource()));
        record.setMethodologyVersion(request.methodologyVersion().trim());
        record.setNotes(trimToNull(request.notes()));

        LifecycleRecord updatedRecord =
                lifecycleRecordRepository.save(record);

        return mapToResponse(updatedRecord);
    }

    // Only authorized organization roles can create or update records
    private void checkWritePermission(AppUser user) {

        UserRole role = user.getRole();

        if (role != UserRole.ORG_ADMIN
                && role != UserRole.SUSTAINABILITY_MANAGER
                && role != UserRole.AI_DEVELOPER) {

            throw new AccessDeniedException(
                    "You are not allowed to modify lifecycle records"
            );
        }
    }

    // Convert blank optional strings to null
    private String trimToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    // Convert entity to response DTO
    private LifecycleRecordResponse mapToResponse(
            LifecycleRecord record) {

        return new LifecycleRecordResponse(
                record.getId(),
                record.getApplication().getId(),
                record.getStage().name(),
                record.getEnergyKwh(),
                record.getCarbonKgCo2e(),
                record.getWaterLitres(),
                record.getDataQuality().name(),
                record.getEvidenceSource(),
                record.getMethodologyVersion(),
                record.getLastUpdatedAt(),
                record.getNotes()
        );
    }
}
