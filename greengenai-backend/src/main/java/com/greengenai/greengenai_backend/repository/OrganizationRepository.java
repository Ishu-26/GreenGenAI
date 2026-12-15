package com.greengenai.greengenai_backend.repository;




import com.greengenai.greengenai_backend.entity.Organization;
import com.greengenai.greengenai_backend.enums.OrganizationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface OrganizationRepository
        extends JpaRepository<Organization, UUID> {

    List<Organization> findByStatus(OrganizationStatus status);
}
