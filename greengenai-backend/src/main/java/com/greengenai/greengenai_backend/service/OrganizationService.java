package com.greengenai.greengenai_backend.service;



import com.greengenai.greengenai_backend.dto.request.UpdateOrganizationRequest;
import com.greengenai.greengenai_backend.dto.response.OrganizationResponse;
import com.greengenai.greengenai_backend.entity.AppUser;
import com.greengenai.greengenai_backend.entity.Organization;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


import com.greengenai.greengenai_backend.dto.response.MemberResponse;
import com.greengenai.greengenai_backend.enums.UserRole;
import com.greengenai.greengenai_backend.repository.AppUserRepository;

import org.springframework.security.access.AccessDeniedException;

import com.greengenai.greengenai_backend.dto.request.AddMemberRequest;
import com.greengenai.greengenai_backend.enums.UserRole;
import com.greengenai.greengenai_backend.enums.UserStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.greengenai.greengenai_backend.dto.request.UpdateMemberRoleRequest;

import java.util.List;
import java.util.UUID;

@Service
public class OrganizationService {

    private final CurrentUserService currentUserService;
    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;

    public OrganizationService(CurrentUserService currentUserService, AppUserRepository appUserRepository, PasswordEncoder passwordEncoder) {
        this.currentUserService = currentUserService;
        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public OrganizationResponse getMyOrganization() {

        AppUser user = currentUserService.getCurrentUserWithOrganization();

        Organization organization = user.getOrganization();

        return mapToResponse(organization);
    }

    @Transactional
    public OrganizationResponse updateMyOrganization(
            UpdateOrganizationRequest request) {

        AppUser user = currentUserService.getCurrentUserWithOrganization();

        Organization organization = user.getOrganization();

        organization.setName(request.name().trim());
        organization.setIndustry(request.industry().trim());
        organization.setCountry(request.country().trim());

        return mapToResponse(organization);
    }

    private OrganizationResponse mapToResponse(Organization organization) {

        return new OrganizationResponse(
                organization.getId(),
                organization.getName(),
                organization.getIndustry(),
                organization.getCountry(),
                organization.getStatus().name(),
                organization.getCreatedAt()
        );
    }


    @Transactional(readOnly = true)
    public List<MemberResponse> getOrganizationMembers() {

        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        if (currentUser.getRole() != UserRole.ORG_ADMIN) {
            throw new AccessDeniedException(
                    "Only organization admins can view members"
            );
        }

        var organizationId = currentUser.getOrganization().getId();

        return appUserRepository
                .findByOrganization_Id(organizationId)
                .stream()
                .map(this::mapToMemberResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public MemberResponse getOrganizationMember(UUID userId) {

        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        if (currentUser.getRole() != UserRole.ORG_ADMIN) {
            throw new AccessDeniedException(
                    "Only organization admins can view member details"
            );
        }

        var organizationId = currentUser.getOrganization().getId();

        AppUser member = appUserRepository
                .findByIdAndOrganization_Id(userId, organizationId)
                .orElseThrow(() ->
                        new org.springframework.web.server.ResponseStatusException(
                                org.springframework.http.HttpStatus.NOT_FOUND,
                                "Member not found in your organization"
                        )
                );

        return mapToMemberResponse(member);
    }

    private MemberResponse mapToMemberResponse(AppUser user) {

        return new MemberResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name(),
                user.getStatus().name(),
                user.getCreatedAt()
        );
    }


    @Transactional
    public MemberResponse addOrganizationMember(AddMemberRequest request) {

        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        // Only organization admins can add members
        if (currentUser.getRole() != UserRole.ORG_ADMIN) {
            throw new AccessDeniedException(
                    "Only organization admins can add members"
            );
        }

        // Prevent privileged role assignment through this API
        if (request.role() == UserRole.PLATFORM_ADMIN ||
                request.role() == UserRole.ORG_ADMIN) {

            throw new AccessDeniedException(
                    "You are not allowed to assign this role"
            );
        }

        String normalizedEmail = request.email().trim().toLowerCase();

        // Email addresses must be unique across the entire platform
        if (appUserRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A user with this email already exists"
            );
        }

        AppUser newUser = new AppUser();

        newUser.setFullName(request.fullName().trim());
        newUser.setEmail(normalizedEmail);
        newUser.setPasswordHash(
                passwordEncoder.encode(request.password())
        );

        // Always use the current admin's organization
        newUser.setOrganization(currentUser.getOrganization());

        newUser.setRole(request.role());
        newUser.setStatus(UserStatus.ACTIVE);

        AppUser savedUser = appUserRepository.save(newUser);

        return mapToMemberResponse(savedUser);
    }

    @Transactional
    public MemberResponse updateMemberRole(
            UUID userId,
            UpdateMemberRoleRequest request) {

        // Get the currently logged-in user
        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        // Only ORG_ADMIN can assign roles
        if (currentUser.getRole() != UserRole.ORG_ADMIN) {
            throw new AccessDeniedException(
                    "Only organization admins can assign roles"
            );
        }

        // Prevent organization admins from changing their own role
        if (currentUser.getId().equals(userId)) {
            throw new AccessDeniedException(
                    "You cannot change your own role"
            );
        }

        UserRole newRole = request.role();

        // Prevent assignment of privileged roles
        if (newRole == UserRole.PLATFORM_ADMIN ||
                newRole == UserRole.ORG_ADMIN) {

            throw new AccessDeniedException(
                    "You are not allowed to assign this role"
            );
        }

        // Get the admin's organization
        UUID organizationId =
                currentUser.getOrganization().getId();

        // Find the member only within the same organization
        AppUser member = appUserRepository
                .findByIdAndOrganization_Id(userId, organizationId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Member not found in your organization"
                        )
                );

        // Update role
        member.setRole(newRole);

        AppUser updatedMember = appUserRepository.save(member);

        return mapToMemberResponse(updatedMember);
    }


}
