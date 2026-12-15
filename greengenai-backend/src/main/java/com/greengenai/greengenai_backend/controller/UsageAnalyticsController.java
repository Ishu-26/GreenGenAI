package com.greengenai.greengenai_backend.controller;

import com.greengenai.greengenai_backend.dto.response.ApplicationUsageSummaryResponse;
import com.greengenai.greengenai_backend.dto.response.OrganizationUsageSummaryResponse;
import com.greengenai.greengenai_backend.service.UsageAnalyticsService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.greengenai.greengenai_backend.dto.response.DailyUsageSummaryResponse;

import org.springframework.format.annotation.DateTimeFormat;
import com.greengenai.greengenai_backend.dto.response.EnvironmentalUsageSummaryResponse;

import java.time.LocalDate;
import java.util.List;


@RestController
@RequestMapping("/api/v1/analytics")
public class UsageAnalyticsController {

    private final UsageAnalyticsService usageAnalyticsService;

    public UsageAnalyticsController(
            UsageAnalyticsService usageAnalyticsService
    ) {
        this.usageAnalyticsService = usageAnalyticsService;
    }

    // Organization-wide usage summary
    @GetMapping("/usage/summary")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER', 'CUSTOMER_VIEWER')")
    public ResponseEntity<OrganizationUsageSummaryResponse>
    getOrganizationUsageSummary() {

        return ResponseEntity.ok(
                usageAnalyticsService.getOrganizationUsageSummary()
        );
    }

    // Application-wise usage analytics
    @GetMapping("/applications")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER', 'CUSTOMER_VIEWER')")
    public ResponseEntity<List<ApplicationUsageSummaryResponse>>
    getApplicationUsageSummaries() {

        return ResponseEntity.ok(
                usageAnalyticsService.getApplicationUsageSummaries()
        );
    }

    // Date-wise usage monitoring
    @GetMapping("/usage/daily")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER', 'CUSTOMER_VIEWER')")
    public ResponseEntity<List<DailyUsageSummaryResponse>>
    getDailyUsageSummaries(

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate,

            @RequestParam(defaultValue = "UTC")
            String timeZone

    ) {

        return ResponseEntity.ok(
                usageAnalyticsService.getDailyUsageSummaries(
                        startDate,
                        endDate,
                        timeZone
                )
        );
    }

    // Environmental metrics and data-quality summary
    @GetMapping("/environmental-summary")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER', 'CUSTOMER_VIEWER')")
    public ResponseEntity<EnvironmentalUsageSummaryResponse>
    getEnvironmentalUsageSummary() {

        return ResponseEntity.ok(
                usageAnalyticsService.getEnvironmentalUsageSummary()
        );
    }
}