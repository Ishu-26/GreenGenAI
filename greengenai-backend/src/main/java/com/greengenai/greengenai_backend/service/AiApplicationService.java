package com.greengenai.greengenai_backend.service;

import com.greengenai.greengenai_backend.dto.request.CreateAiApplicationRequest;
import com.greengenai.greengenai_backend.dto.request.UpdateAiApplicationRequest;
import com.greengenai.greengenai_backend.dto.response.AiApplicationResponse;
import com.greengenai.greengenai_backend.entity.AiApplication;
import com.greengenai.greengenai_backend.entity.AppUser;
import com.greengenai.greengenai_backend.repository.AiApplicationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;


import java.util.List;
import java.util.UUID;

@Service
public class AiApplicationService {

    private final AiApplicationRepository aiApplicationRepository;
    private final CurrentUserService currentUserService;

    public AiApplicationService(
            AiApplicationRepository aiApplicationRepository,
            CurrentUserService currentUserService) {

        this.aiApplicationRepository = aiApplicationRepository;
        this.currentUserService = currentUserService;
    }

    // Create an application for the logged-in user's organization
    @Transactional
    public AiApplicationResponse createApplication(
            CreateAiApplicationRequest request) {

        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        AiApplication application = new AiApplication();

        application.setOrganization(currentUser.getOrganization());
        application.setName(request.name().trim());
        application.setDescription(request.description());
        application.setCategory(request.category());
        application.setProvider(request.provider());
        application.setModelId(request.modelId());

        AiApplication saved =
                aiApplicationRepository.save(application);

        return mapToResponse(saved);
    }

    // Get all applications belonging to the current organization
    @Transactional(readOnly = true)
    public List<AiApplicationResponse> getMyApplications() {

        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        UUID organizationId =
                currentUser.getOrganization().getId();

        return aiApplicationRepository
                .findByOrganization_Id(organizationId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Get one application, only if it belongs to the current organization
    @Transactional(readOnly = true)
    public AiApplicationResponse getApplication(UUID applicationId) {

        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        UUID organizationId =
                currentUser.getOrganization().getId();

        AiApplication application = aiApplicationRepository
                .findByIdAndOrganization_Id(applicationId, organizationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Application not found"
                ));

        return mapToResponse(application);
    }

    // Update an application belonging to the current organization
    @Transactional
    public AiApplicationResponse updateApplication(
            UUID applicationId,
            UpdateAiApplicationRequest request) {

        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        UUID organizationId =
                currentUser.getOrganization().getId();

        AiApplication application = aiApplicationRepository
                .findByIdAndOrganization_Id(applicationId, organizationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Application not found"
                ));

        application.setName(request.name().trim());
        application.setDescription(request.description());
        application.setCategory(request.category());
        application.setProvider(request.provider());
        application.setModelId(request.modelId());

        AiApplication updated =
                aiApplicationRepository.save(application);

        return mapToResponse(updated);
    }

    private AiApplicationResponse mapToResponse(
            AiApplication application) {

        return new AiApplicationResponse(
                application.getId(),
                application.getName(),
                application.getDescription(),
                application.getCategory().name(),
                application.getProvider(),
                application.getModelId(),
                application.getStatus().name(),
                application.getCreatedAt(),
                application.getUpdatedAt()
        );
    }
}
