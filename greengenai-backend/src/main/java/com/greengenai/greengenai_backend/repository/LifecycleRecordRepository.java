
package com.greengenai.greengenai_backend.repository;

import com.greengenai.greengenai_backend.entity.LifecycleRecord;
import com.greengenai.greengenai_backend.enums.LifecycleStage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface LifecycleRecordRepository
        extends JpaRepository<LifecycleRecord, UUID> {

    List<LifecycleRecord> findByOrganization_Id(UUID organizationId);

    List<LifecycleRecord> findByApplication_Id(UUID applicationId);

    List<LifecycleRecord> findByApplication_IdAndStage(
            UUID applicationId, LifecycleStage stage);

    List<LifecycleRecord> findByApplication_IdAndOrganization_Id(
            UUID applicationId, UUID organizationId);

    List<LifecycleRecord> findByApplication_IdAndStageAndOrganization_Id(
            UUID applicationId, LifecycleStage stage, UUID organizationId);

    Optional<LifecycleRecord> findByIdAndOrganization_Id(
            UUID recordId, UUID organizationId);
}
