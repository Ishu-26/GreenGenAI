package com.greengenai.greengenai_backend.repository;



import com.greengenai.greengenai_backend.entity.AiApplication;
import com.greengenai.greengenai_backend.entity.Organization;
import com.greengenai.greengenai_backend.enums.ApplicationStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;
import java.util.Optional;




public interface AiApplicationRepository
        extends JpaRepository<AiApplication, UUID> {

    List<AiApplication> findByOrganization_Id(UUID organizationId);

    List<AiApplication> findByOrganization_IdAndStatus(
            UUID organizationId,
            ApplicationStatus status
    );

    Optional<AiApplication> findByIdAndOrganization_Id(
            UUID applicationId,
            UUID organizationId
    );

    // Check whether an application belongs to this organization
    boolean existsByIdAndOrganization_Id(
            UUID applicationId,
            UUID organizationId
    );

}
