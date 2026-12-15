
package com.greengenai.greengenai_backend.repository;

import com.greengenai.greengenai_backend.entity.AiUsageRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import com.greengenai.greengenai_backend.enums.RequestStatus;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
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

    @Query("""
    SELECT
        COUNT(r) AS totalRequests,

        SUM(CASE WHEN r.status = :successStatus THEN 1 ELSE 0 END)
            AS successfulRequests,

        SUM(CASE WHEN r.status = :failedStatus THEN 1 ELSE 0 END)
            AS failedRequests,

        SUM(CASE WHEN r.status = :pendingStatus THEN 1 ELSE 0 END)
            AS pendingRequests,

        SUM(r.inputTokens) AS totalInputTokens,
        SUM(r.outputTokens) AS totalOutputTokens,

        AVG(r.latencyMs) AS averageLatencyMs,

        SUM(r.energyWh) AS totalEnergyWh,
        SUM(r.carbonKgCo2e) AS totalCarbonKgCo2e,
        SUM(r.waterLitres) AS totalWaterLitres

    FROM AiUsageRecord r
    WHERE r.organization.id = :organizationId
    """)
    UsageSummaryProjection getOrganizationUsageSummary(
            @Param("organizationId") UUID organizationId,
            @Param("successStatus") RequestStatus successStatus,
            @Param("failedStatus") RequestStatus failedStatus,
            @Param("pendingStatus") RequestStatus pendingStatus
    );

    // Application-wise usage analytics within an organization
    @Query("""
    SELECT
        r.application.id AS applicationId,

        r.application.name AS applicationName,

        COUNT(r) AS totalRequests,

        COUNT(CASE WHEN r.status = :successStatus
                   THEN r.id END) AS successfulRequests,

        COUNT(CASE WHEN r.status = :failedStatus
                   THEN r.id END) AS failedRequests,

        COUNT(CASE WHEN r.status = :pendingStatus
                   THEN r.id END) AS pendingRequests,

        SUM(r.inputTokens) AS totalInputTokens,

        SUM(r.outputTokens) AS totalOutputTokens,

        AVG(r.latencyMs) AS averageLatencyMs,

        SUM(r.energyWh) AS totalEnergyWh,

        SUM(r.carbonKgCo2e) AS totalCarbonKgCo2e,

        SUM(r.waterLitres) AS totalWaterLitres

    FROM AiUsageRecord r

    WHERE r.organization.id = :organizationId

    GROUP BY r.application.id, r.application.name

    ORDER BY r.application.name ASC
    """)
    List<ApplicationUsageSummaryProjection> getApplicationUsageSummaries(
            @Param("organizationId") UUID organizationId,
            @Param("successStatus") RequestStatus successStatus,
            @Param("failedStatus") RequestStatus failedStatus,
            @Param("pendingStatus") RequestStatus pendingStatus
    );

    // Daily usage analytics for an organization within a date range

    @Query(value = """
    SELECT
        CAST((r.timestamp AT TIME ZONE CAST(:timeZone AS text)) AS date)
            AS "usageDate",

        COUNT(*) AS "totalRequests",

        COUNT(CASE WHEN r.status = :successStatus
                   THEN 1 END) AS "successfulRequests",

        COUNT(CASE WHEN r.status = :failedStatus
                   THEN 1 END) AS "failedRequests",

        COUNT(CASE WHEN r.status = :pendingStatus
                   THEN 1 END) AS "pendingRequests",

        COALESCE(SUM(r.input_tokens), 0)
            AS "totalInputTokens",

        COALESCE(SUM(r.output_tokens), 0)
            AS "totalOutputTokens",

        CAST(AVG(r.latency_ms) AS double precision)
            AS "averageLatencyMs",

        COALESCE(SUM(r.energy_wh), 0)
            AS "totalEnergyWh",

        COALESCE(SUM(r.carbon_kg_co2e), 0)
            AS "totalCarbonKgCo2e",

        COALESCE(SUM(r.water_litres), 0)
            AS "totalWaterLitres"

    FROM ai_usage_records r

    WHERE r.organization_id = :organizationId
      AND r.timestamp >= :startInstant
      AND r.timestamp < :endExclusiveInstant

    GROUP BY 1

    ORDER BY 1 ASC
    """, nativeQuery = true)
    List<DailyUsageSummaryProjection> getDailyUsageSummaries(
            @Param("organizationId") UUID organizationId,
            @Param("startInstant") Instant startInstant,
            @Param("endExclusiveInstant") Instant endExclusiveInstant,
            @Param("timeZone") String timeZone,
            @Param("successStatus") String successStatus,
            @Param("failedStatus") String failedStatus,
            @Param("pendingStatus") String pendingStatus
    );

    // Environmental metrics grouped by data quality
    @Query("""
    SELECT
        r.dataQuality AS dataQuality,

        COUNT(r) AS recordCount,

        COUNT(r.energyWh) AS energyRecordCount,

        COUNT(r.carbonKgCo2e) AS carbonRecordCount,

        COUNT(r.waterLitres) AS waterRecordCount,

        SUM(r.energyWh) AS totalEnergyWh,

        SUM(r.carbonKgCo2e) AS totalCarbonKgCo2e,

        SUM(r.waterLitres) AS totalWaterLitres

    FROM AiUsageRecord r

    WHERE r.organization.id = :organizationId

    GROUP BY r.dataQuality

    """)
    List<EnvironmentalQualityProjection> getEnvironmentalQualitySummary(
            @Param("organizationId") UUID organizationId
    );

}
