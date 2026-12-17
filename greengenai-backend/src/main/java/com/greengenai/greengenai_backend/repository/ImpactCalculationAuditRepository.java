
package com.greengenai.greengenai_backend.repository;

import com.greengenai.greengenai_backend.entity.ImpactCalculationAudit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ImpactCalculationAuditRepository
        extends JpaRepository<ImpactCalculationAudit, UUID> {

    List<ImpactCalculationAudit>
    findByUsageRecord_IdAndOrganization_IdOrderByCalculatedAtDesc(
            UUID usageRecordId,
            UUID organizationId
    );

    Optional<ImpactCalculationAudit>
    findByIdAndOrganization_Id(
            UUID auditId,
            UUID organizationId
    );
}
