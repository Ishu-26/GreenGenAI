package com.greengenai.greengenai_backend.controller;


import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/rbac")
public class RbacController {

    // Only Platform Admin
    @GetMapping("/platform")
    @PreAuthorize("hasRole('PLATFORM_ADMIN')")
    public ResponseEntity<Map<String, String>> platformAccess() {

        return ResponseEntity.ok(
                Map.of(
                        "message", "Welcome to Platform Administration",
                        "requiredRole", "PLATFORM_ADMIN"
                )
        );
    }

    // Platform Admin and Organization Admin
    @GetMapping("/organization")
    @PreAuthorize("hasAnyRole('PLATFORM_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<Map<String, String>> organizationAccess() {

        return ResponseEntity.ok(
                Map.of(
                        "message", "Welcome to Organization Management",
                        "requiredRoles", "PLATFORM_ADMIN, ORG_ADMIN"
                )
        );
    }

    // Platform Admin, Organization Admin,
    // Sustainability Manager and Customer Viewer
    @GetMapping("/reports")
    @PreAuthorize("hasAnyRole('PLATFORM_ADMIN', 'ORG_ADMIN', 'SUSTAINABILITY_MANAGER', 'CUSTOMER_VIEWER')")
    public ResponseEntity<Map<String, String>> reportsAccess() {

        return ResponseEntity.ok(
                Map.of(
                        "message", "Welcome to Environmental Reports",
                        "requiredRoles",
                        "PLATFORM_ADMIN, ORG_ADMIN, SUSTAINABILITY_MANAGER, CUSTOMER_VIEWER"
                )
        );
    }

    // Platform Admin, Organization Admin and AI Developer
    @GetMapping("/applications")
    @PreAuthorize("""
            hasAnyRole(
                'PLATFORM_ADMIN',
                'ORG_ADMIN',
                'AI_DEVELOPER'
            )
            """)
    public ResponseEntity<Map<String, String>> applicationsAccess() {

        return ResponseEntity.ok(
                Map.of(
                        "message", "Welcome to AI Application Management",
                        "requiredRoles",
                        "PLATFORM_ADMIN, ORG_ADMIN, AI_DEVELOPER"
                )
        );
    }
}
