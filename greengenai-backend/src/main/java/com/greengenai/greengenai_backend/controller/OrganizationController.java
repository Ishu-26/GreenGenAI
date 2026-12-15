package com.greengenai.greengenai_backend.controller;


import com.greengenai.greengenai_backend.dto.request.UpdateOrganizationRequest;
import com.greengenai.greengenai_backend.dto.response.OrganizationResponse;
import com.greengenai.greengenai_backend.service.OrganizationService;
import com.greengenai.greengenai_backend.dto.request.UpdateMemberRoleRequest;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.greengenai.greengenai_backend.dto.response.MemberResponse;

import com.greengenai.greengenai_backend.dto.request.AddMemberRequest;
import jakarta.validation.Valid;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/organizations")
public class OrganizationController {

    private final OrganizationService organizationService;

    public OrganizationController(OrganizationService organizationService) {
        this.organizationService = organizationService;
    }

    // View the logged-in user's organization
    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER', 'CUSTOMER_VIEWER')")
    public ResponseEntity<OrganizationResponse> getMyOrganization() {

        return ResponseEntity.ok(
                organizationService.getMyOrganization()
        );
    }

    // Update the logged-in user's organization
    @PutMapping("/me")
    @PreAuthorize("hasRole('ORG_ADMIN')")
    public ResponseEntity<OrganizationResponse> updateMyOrganization(
            @Valid @RequestBody UpdateOrganizationRequest request) {

        return ResponseEntity.ok(
                organizationService.updateMyOrganization(request)
        );
    }


    @GetMapping("/members")
    @PreAuthorize("hasRole('ORG_ADMIN')")
    public ResponseEntity<List<MemberResponse>> getOrganizationMembers() {

        return ResponseEntity.ok(
                organizationService.getOrganizationMembers()
        );
    }

    @GetMapping("/members/{userId}")
    @PreAuthorize("hasRole('ORG_ADMIN')")
    public ResponseEntity<MemberResponse> getOrganizationMember(
            @PathVariable UUID userId) {

        return ResponseEntity.ok(
                organizationService.getOrganizationMember(userId)
        );
    }


    @PostMapping("/members")
    @PreAuthorize("hasRole('ORG_ADMIN')")
    public ResponseEntity<MemberResponse> addOrganizationMember(
            @Valid @RequestBody AddMemberRequest request) {

        MemberResponse response =
                organizationService.addOrganizationMember(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PatchMapping("/members/{userId}/role")
    @PreAuthorize("hasRole('ORG_ADMIN')")
    public ResponseEntity<MemberResponse> updateMemberRole(
            @PathVariable UUID userId,
            @Valid @RequestBody UpdateMemberRoleRequest request) {

        return ResponseEntity.ok(
                organizationService.updateMemberRole(userId, request)
        );
    }


}
