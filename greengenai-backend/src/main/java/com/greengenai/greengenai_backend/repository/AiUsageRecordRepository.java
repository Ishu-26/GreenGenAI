
package com.greengenai.greengenai_backend.repository;

import com.greengenai.greengenai_backend.entity.AiUsageRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AiUsageRecordRepository
        extends JpaRepository<AiUsageRecord, UUID> {

    Optional<AiUsageRecord> findByRequestId(String requestId);

    // All usage records belonging to an organization
    List<AiUsageRecord> findByOrganization_Id(UUID organizationId);

    // Usage records for an application within an organization
    List<AiUsageRecord> findByApplication_IdAndOrganization_Id(
            UUID applicationId,
            UUID organizationId
    );

    // Find a usage record only within the current organization
    Optional<AiUsageRecord> findByIdAndOrganization_Id(
            UUID recordId,
            UUID organizationId
    );

    // Find a request only within the current organization
    Optional<AiUsageRecord> findByRequestIdAndOrganization_Id(
            String requestId,
            UUID organizationId
    );
}
