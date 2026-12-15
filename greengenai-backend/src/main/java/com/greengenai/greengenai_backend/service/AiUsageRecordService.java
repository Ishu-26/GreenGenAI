
package com.greengenai.greengenai_backend.service;

import com.greengenai.greengenai_backend.dto.request.CreateAiUsageRecordRequest;
import com.greengenai.greengenai_backend.dto.response.AiUsageRecordResponse;
import com.greengenai.greengenai_backend.entity.AiApplication;
import com.greengenai.greengenai_backend.entity.AiUsageRecord;
import com.greengenai.greengenai_backend.entity.AppUser;
import com.greengenai.greengenai_backend.repository.AiApplicationRepository;
import com.greengenai.greengenai_backend.repository.AiUsageRecordRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
public class AiUsageRecordService {

    private final AiUsageRecordRepository aiUsageRecordRepository;
    private final AiApplicationRepository aiApplicationRepository;
    private final CurrentUserService currentUserService;

    public AiUsageRecordService(
            AiUsageRecordRepository aiUsageRecordRepository,
            AiApplicationRepository aiApplicationRepository,
            CurrentUserService currentUserService) {

        this.aiUsageRecordRepository = aiUsageRecordRepository;
        this.aiApplicationRepository = aiApplicationRepository;
        this.currentUserService = currentUserService;
    }

    // Create a usage record for an application in the current organization
    @Transactional
    public AiUsageRecordResponse createUsageRecord(
            CreateAiUsageRecordRequest request) {

        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        UUID organizationId =
                currentUser.getOrganization().getId();

        // Prevent duplicate request IDs
        if (aiUsageRecordRepository
                .findByRequestId(request.requestId().trim())
                .isPresent()) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Request ID already exists"
            );
        }

        // Verify that the application belongs to this organization
        AiApplication application = aiApplicationRepository
                .findByIdAndOrganization_Id(
                        request.applicationId(),
                        organizationId
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Application not found"
                ));

        AiUsageRecord record = new AiUsageRecord();

        record.setRequestId(request.requestId().trim());
        record.setOrganization(currentUser.getOrganization());
        record.setApplication(application);

        record.setProvider(request.provider().trim());
        record.setModelId(request.modelId().trim());

        record.setInputTokens(request.inputTokens());
        record.setOutputTokens(request.outputTokens());

        record.setEnergyWh(request.energyWh());
        record.setCarbonKgCo2e(request.carbonKgCo2e());
        record.setWaterLitres(request.waterLitres());

        record.setLatencyMs(request.latencyMs());
        record.setDataQuality(request.dataQuality());
        record.setStatus(request.status());

        AiUsageRecord saved =
                aiUsageRecordRepository.save(record);

        return mapToResponse(saved);
    }

    // Get all usage records belonging to the current organization
    @Transactional(readOnly = true)
    public List<AiUsageRecordResponse> getMyUsageRecords() {

        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        UUID organizationId =
                currentUser.getOrganization().getId();

        return aiUsageRecordRepository
                .findByOrganization_Id(organizationId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Get one usage record within the current organization
    @Transactional(readOnly = true)
    public AiUsageRecordResponse getUsageRecord(UUID recordId) {

        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        UUID organizationId =
                currentUser.getOrganization().getId();

        AiUsageRecord record = aiUsageRecordRepository
                .findByIdAndOrganization_Id(recordId, organizationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usage record not found"
                ));

        return mapToResponse(record);
    }

    // Get usage records for an application in the current organization
    @Transactional(readOnly = true)
    public List<AiUsageRecordResponse> getUsageRecordsByApplication(
            UUID applicationId) {

        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        UUID organizationId =
                currentUser.getOrganization().getId();

        // Verify application ownership first
        boolean applicationExists =
                aiApplicationRepository.existsByIdAndOrganization_Id(
                        applicationId,
                        organizationId
                );

        if (!applicationExists) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Application not found"
            );
        }

        return aiUsageRecordRepository
                .findByApplication_IdAndOrganization_Id(
                        applicationId,
                        organizationId
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    private AiUsageRecordResponse mapToResponse(
            AiUsageRecord record) {

        return new AiUsageRecordResponse(
                record.getId(),
                record.getRequestId(),
                record.getApplication().getId(),
                record.getProvider(),
                record.getModelId(),
                record.getInputTokens(),
                record.getOutputTokens(),
                record.getEnergyWh(),
                record.getCarbonKgCo2e(),
                record.getWaterLitres(),
                record.getLatencyMs(),
                record.getDataQuality().name(),
                record.getStatus().name(),
                record.getTimestamp()
        );
    }
}
