package com.greengenai.greengenai_backend.repository;



import com.greengenai.greengenai_backend.entity.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AppUserRepository
        extends JpaRepository<AppUser, UUID> {

    Optional<AppUser> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    List<AppUser> findByOrganization_Id(UUID organizationId);
    Optional<AppUser> findByIdAndOrganization_Id(
            UUID userId,
            UUID organizationId
    );
}
