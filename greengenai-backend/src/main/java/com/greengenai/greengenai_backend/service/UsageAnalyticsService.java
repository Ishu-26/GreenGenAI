package com.greengenai.greengenai_backend.service;

import com.greengenai.greengenai_backend.dto.response.OrganizationUsageSummaryResponse;
import com.greengenai.greengenai_backend.entity.AppUser;
import com.greengenai.greengenai_backend.enums.RequestStatus;
import com.greengenai.greengenai_backend.repository.AiUsageRecordRepository;
import com.greengenai.greengenai_backend.repository.UsageSummaryProjection;
import com.greengenai.greengenai_backend.dto.response.ApplicationUsageSummaryResponse;
import com.greengenai.greengenai_backend.repository.ApplicationUsageSummaryProjection;
import com.greengenai.greengenai_backend.dto.response.DailyUsageSummaryResponse;
import com.greengenai.greengenai_backend.repository.DailyUsageSummaryProjection;

import com.greengenai.greengenai_backend.dto.response.DataQualityBreakdownResponse;
import com.greengenai.greengenai_backend.dto.response.EnvironmentalMetricCoverageResponse;
import com.greengenai.greengenai_backend.dto.response.EnvironmentalUsageSummaryResponse;

import com.greengenai.greengenai_backend.enums.DataQuality;

import com.greengenai.greengenai_backend.repository.EnvironmentalQualityProjection;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.EnumMap;
import java.util.Map;

import java.time.DateTimeException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class UsageAnalyticsService {

    private final AiUsageRecordRepository usageRecordRepository;

    private final CurrentUserService currentUserService;

    public UsageAnalyticsService(
            AiUsageRecordRepository usageRecordRepository,
            CurrentUserService currentUserService
    ) {
        this.usageRecordRepository = usageRecordRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public OrganizationUsageSummaryResponse getOrganizationUsageSummary() {

        // Get authenticated user
        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        // Identify the user's organization
        UUID organizationId =
                currentUser.getOrganization().getId();

        // Fetch aggregated values from the database
        UsageSummaryProjection summary =
                usageRecordRepository.getOrganizationUsageSummary(
                        organizationId,
                        RequestStatus.SUCCESS,
                        RequestStatus.FAILED,
                        RequestStatus.PENDING
                );

        // Handle missing token values without treating them as errors
        Long inputTokens = summary.getTotalInputTokens() == null
                ? 0L
                : summary.getTotalInputTokens();

        Long outputTokens = summary.getTotalOutputTokens() == null
                ? 0L
                : summary.getTotalOutputTokens();

        Long totalTokens = inputTokens + outputTokens;

        // Build API response
        return new OrganizationUsageSummaryResponse(

                summary.getTotalRequests(),

                summary.getSuccessfulRequests(),

                summary.getFailedRequests(),

                summary.getPendingRequests(),

                inputTokens,

                outputTokens,

                totalTokens,

                summary.getAverageLatencyMs(),

                summary.getTotalEnergyWh(),

                summary.getTotalCarbonKgCo2e(),

                summary.getTotalWaterLitres()
        );
    }

    @Transactional(readOnly = true)
    public List<ApplicationUsageSummaryResponse> getApplicationUsageSummaries() {

        // Get the currently authenticated user
        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        // Get the organization ID from the authenticated user
        UUID organizationId =
                currentUser.getOrganization().getId();

        // Fetch application-wise aggregated usage
        List<ApplicationUsageSummaryProjection> summaries =
                usageRecordRepository.getApplicationUsageSummaries(
                        organizationId,
                        RequestStatus.SUCCESS,
                        RequestStatus.FAILED,
                        RequestStatus.PENDING
                );

        // Convert database projections into API response DTOs
        return summaries.stream()
                .map(summary -> {

                    Long inputTokens =
                            summary.getTotalInputTokens() == null
                                    ? 0L
                                    : summary.getTotalInputTokens();

                    Long outputTokens =
                            summary.getTotalOutputTokens() == null
                                    ? 0L
                                    : summary.getTotalOutputTokens();

                    Long totalTokens = inputTokens + outputTokens;

                    return new ApplicationUsageSummaryResponse(

                            summary.getApplicationId(),

                            summary.getApplicationName(),

                            summary.getTotalRequests(),

                            summary.getSuccessfulRequests(),

                            summary.getFailedRequests(),

                            summary.getPendingRequests(),

                            inputTokens,

                            outputTokens,

                            totalTokens,

                            summary.getAverageLatencyMs(),

                            summary.getTotalEnergyWh(),

                            summary.getTotalCarbonKgCo2e(),

                            summary.getTotalWaterLitres()
                    );
                })
                .collect(Collectors.toList());
    }
    @Transactional(readOnly = true)
    public List<DailyUsageSummaryResponse> getDailyUsageSummaries(
            LocalDate startDate,
            LocalDate endDate,
            String timeZone
    ) {

        // Validate date range
        if (startDate == null || endDate == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Start date and end date are required"
            );
        }

        if (startDate.isAfter(endDate)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Start date cannot be after end date"
            );
        }

        // Validate timezone
        ZoneId zoneId;

        try {
            zoneId = ZoneId.of(timeZone);
        } catch (DateTimeException | NullPointerException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid timezone: " + timeZone
            );
        }

        // Get authenticated user and organization
        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        UUID organizationId =
                currentUser.getOrganization().getId();

        // Convert local dates into UTC instants using selected timezone
        Instant startInstant =
                startDate.atStartOfDay(zoneId).toInstant();

        Instant endExclusiveInstant =
                endDate.plusDays(1)
                        .atStartOfDay(zoneId)
                        .toInstant();

        // Fetch aggregated daily records from PostgreSQL
        List<DailyUsageSummaryProjection> projections =
                usageRecordRepository.getDailyUsageSummaries(
                        organizationId,
                        startInstant,
                        endExclusiveInstant,
                        zoneId.getId(),
                        RequestStatus.SUCCESS.name(),
                        RequestStatus.FAILED.name(),
                        RequestStatus.PENDING.name()
                );

        // Index database results by date
        Map<LocalDate, DailyUsageSummaryProjection> dailyMap =
                new HashMap<>();

        for (DailyUsageSummaryProjection projection : projections) {
            dailyMap.put(projection.getUsageDate(), projection);
        }

        // Build a complete date sequence, including days with no requests
        List<DailyUsageSummaryResponse> responses =
                new ArrayList<>();

        for (LocalDate date = startDate;
             !date.isAfter(endDate);
             date = date.plusDays(1)) {

            DailyUsageSummaryProjection summary = dailyMap.get(date);

            if (summary == null) {

                // No usage records on this date
                responses.add(new DailyUsageSummaryResponse(
                        date,
                        0L,
                        0L,
                        0L,
                        0L,
                        0L,
                        0L,
                        0L,
                        null,
                        null,
                        null,
                        null
                ));

            } else {

                Long inputTokens =
                        summary.getTotalInputTokens() == null
                                ? 0L
                                : summary.getTotalInputTokens();

                Long outputTokens =
                        summary.getTotalOutputTokens() == null
                                ? 0L
                                : summary.getTotalOutputTokens();

                Long totalTokens = inputTokens + outputTokens;

                responses.add(new DailyUsageSummaryResponse(
                        date,
                        summary.getTotalRequests(),
                        summary.getSuccessfulRequests(),
                        summary.getFailedRequests(),
                        summary.getPendingRequests(),
                        inputTokens,
                        outputTokens,
                        totalTokens,
                        summary.getAverageLatencyMs(),
                        summary.getTotalEnergyWh(),
                        summary.getTotalCarbonKgCo2e(),
                        summary.getTotalWaterLitres()
                ));
            }
        }

        return responses;
    }

    @Transactional(readOnly = true)
    public EnvironmentalUsageSummaryResponse getEnvironmentalUsageSummary() {

        // Get the authenticated user
        AppUser currentUser =
                currentUserService.getCurrentUserWithOrganization();

        UUID organizationId =
                currentUser.getOrganization().getId();

        // Fetch environmental records grouped by data quality
        List<EnvironmentalQualityProjection> projections =
                usageRecordRepository.getEnvironmentalQualitySummary(
                        organizationId
                );

        // Store projections by quality category
        Map<DataQuality, EnvironmentalQualityProjection> qualityMap =
                new EnumMap<>(DataQuality.class);

        for (EnvironmentalQualityProjection projection : projections) {
            qualityMap.put(projection.getDataQuality(), projection);
        }

        // Initialize aggregate counts
        long totalRecords = 0L;

        long energyRecords = 0L;
        long carbonRecords = 0L;
        long waterRecords = 0L;

        // Initialize environmental totals
        BigDecimal totalEnergy = null;
        BigDecimal totalCarbon = null;
        BigDecimal totalWater = null;
        final long totalRecordsForPercentage = totalRecords;

        // Prepare quality breakdown
        List<DataQualityBreakdownResponse> breakdown =
                new ArrayList<>();

        // Include every quality category, even if its count is zero
        for (DataQuality quality : DataQuality.values()) {

            EnvironmentalQualityProjection projection =
                    qualityMap.get(quality);

            if (projection == null) {

                breakdown.add(new DataQualityBreakdownResponse(
                        quality,
                        0L,
                        0.0,
                        0L,
                        0L,
                        0L,
                        null,
                        null,
                        null
                ));

                continue;
            }

            long recordCount = projection.getRecordCount();

            long energyCount = projection.getEnergyRecordCount();
            long carbonCount = projection.getCarbonRecordCount();
            long waterCount = projection.getWaterRecordCount();

            totalRecords += recordCount;

            energyRecords += energyCount;
            carbonRecords += carbonCount;
            waterRecords += waterCount;

            // Add only available measurements
            if (projection.getTotalEnergyWh() != null) {
                totalEnergy = totalEnergy == null
                        ? projection.getTotalEnergyWh()
                        : totalEnergy.add(projection.getTotalEnergyWh());
            }

            if (projection.getTotalCarbonKgCo2e() != null) {
                totalCarbon = totalCarbon == null
                        ? projection.getTotalCarbonKgCo2e()
                        : totalCarbon.add(projection.getTotalCarbonKgCo2e());
            }

            if (projection.getTotalWaterLitres() != null) {
                totalWater = totalWater == null
                        ? projection.getTotalWaterLitres()
                        : totalWater.add(projection.getTotalWaterLitres());
            }


            Double recordPercentage = 0.0;
            breakdown.add(new DataQualityBreakdownResponse(
                    quality,
                    recordCount,
                    recordPercentage,
                    energyCount,
                    carbonCount,
                    waterCount,
                    projection.getTotalEnergyWh(),
                    projection.getTotalCarbonKgCo2e(),
                    projection.getTotalWaterLitres()
            ));
        }

        // Calculate percentages after obtaining the total record count
        long finalTotalRecords = totalRecords;
        List<DataQualityBreakdownResponse> finalBreakdown =
                breakdown.stream()
                        .map(item -> new DataQualityBreakdownResponse(
                                item.dataQuality(),
                                item.recordCount(),
                                percentage(item.recordCount(), totalRecordsForPercentage),
                                item.energyRecordCount(),
                                item.carbonRecordCount(),
                                item.waterRecordCount(),
                                item.totalEnergyWh(),
                                item.totalCarbonKgCo2e(),
                                item.totalWaterLitres()
                        ))
                        .toList();

        return new EnvironmentalUsageSummaryResponse(

                totalRecords,

                totalEnergy,

                totalCarbon,

                totalWater,

                new EnvironmentalMetricCoverageResponse(
                        energyRecords,
                        percentage(energyRecords, totalRecords)
                ),

                new EnvironmentalMetricCoverageResponse(
                        carbonRecords,
                        percentage(carbonRecords, totalRecords)
                ),

                new EnvironmentalMetricCoverageResponse(
                        waterRecords,
                        percentage(waterRecords, totalRecords)
                ),

                finalBreakdown
        );
    }

    // Calculate coverage or category percentage
    private Double percentage(long value, long total) {

        if (total == 0) {
            return 0.0;
        }

        return BigDecimal.valueOf(value)
                .multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(total), 2, RoundingMode.HALF_UP)
                .doubleValue();
    }
}