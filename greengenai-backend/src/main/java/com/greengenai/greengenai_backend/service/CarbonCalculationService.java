
package com.greengenai.greengenai_backend.service;

import com.greengenai.greengenai_backend.dto.request.CarbonCalculationRequest;
import com.greengenai.greengenai_backend.dto.request.EnergyCalculationRequest;
import com.greengenai.greengenai_backend.dto.response.CarbonCalculationResponse;
import com.greengenai.greengenai_backend.dto.response.EnergyCalculationResponse;
import com.greengenai.greengenai_backend.entity.AiUsageRecord;
import com.greengenai.greengenai_backend.entity.EnvironmentalFactor;
import com.greengenai.greengenai_backend.enums.CalculationStatus;
import com.greengenai.greengenai_backend.enums.CalculationType;
import com.greengenai.greengenai_backend.enums.DataQuality;
import com.greengenai.greengenai_backend.enums.EnvironmentalFactorType;
import com.greengenai.greengenai_backend.repository.AiUsageRecordRepository;
import com.greengenai.greengenai_backend.repository.EnvironmentalFactorRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
public class CarbonCalculationService {

    private static final String METHODOLOGY_VERSION = "GG-CARBON-1.0";
    private static final String EXPECTED_UNIT = "kgCO2e/kWh";

    private final EnergyCalculationService energyCalculationService;
    private final AiUsageRecordRepository usageRecordRepository;
    private final EnvironmentalFactorRepository factorRepository;
    private final CurrentUserService currentUserService;
    private final ImpactCalculationAuditService auditService;

    public CarbonCalculationService(
            EnergyCalculationService energyCalculationService,
            AiUsageRecordRepository usageRecordRepository,
            EnvironmentalFactorRepository factorRepository,
            CurrentUserService currentUserService,
            ImpactCalculationAuditService auditService
    ) {
        this.energyCalculationService = energyCalculationService;
        this.usageRecordRepository = usageRecordRepository;
        this.factorRepository = factorRepository;
        this.currentUserService = currentUserService;
        this.auditService = auditService;
    }

    @Transactional
    public CarbonCalculationResponse calculateCarbon(
            CarbonCalculationRequest request
    ) {

        // 1. Get authenticated user's organization
        var currentUser =
                currentUserService.getCurrentUserWithOrganization();

        UUID organizationId =
                currentUser.getOrganization().getId();

        // 2. Retrieve usage record within the organization
        AiUsageRecord usageRecord = usageRecordRepository
                .findByIdAndOrganization_Id(
                        request.usageRecordId(),
                        organizationId
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usage record not found"
                ));

        // 3. Reuse Phase 5.2 energy calculation
        EnergyCalculationRequest energyRequest =
                new EnergyCalculationRequest(
                        request.usageRecordId(),
                        request.energyBasis(),
                        request.regionCode(),
                        request.timeZone()
                );

        EnergyCalculationResponse energy =
                energyCalculationService.calculate(energyRequest);

        // 4. Stop if facility energy is unavailable
        if (!"CALCULATED".equals(energy.calculationStatus())
                || energy.facilityEnergyKwh() == null) {

            return notCalculated(
                    request,
                    usageRecord,
                    energy,
                    null,
                    "Facility energy is unavailable or has insufficient evidence."
            );
        }

        // 5. Determine usage date using requested timezone
        ZoneId zoneId;

        try {
            zoneId = ZoneId.of(
                    request.timeZone() == null
                            || request.timeZone().isBlank()
                            ? "UTC"
                            : request.timeZone()
            );
        } catch (Exception ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid timezone"
            );
        }

        LocalDate usageDate =
                usageRecord.getTimestamp()
                        .atZone(zoneId)
                        .toLocalDate();

        // 6. Find applicable regional grid carbon factor
        List<EnvironmentalFactor> factors =
                factorRepository.findApplicableFactors(
                        EnvironmentalFactorType.GRID_CARBON_INTENSITY,
                        request.regionCode().trim(),
                        usageDate
                );

        EnvironmentalFactor factor = factors.stream()
                .filter(f -> f.getUnit() != null
                        && EXPECTED_UNIT.equalsIgnoreCase(
                        f.getUnit().trim()
                ))
                .min(Comparator.comparing(
                        EnvironmentalFactor::getValidFrom,
                        Comparator.reverseOrder()
                ))
                .orElse(null);

        // 7. Handle missing grid factor
        if (factor == null) {
            return notCalculated(
                    request,
                    usageRecord,
                    energy,
                    null,
                    "No valid grid carbon intensity factor was found for "
                            + request.regionCode() + " on " + usageDate
            );
        }

        // 8. Validate factor value
        if (factor.getValue() == null
                || factor.getValue().compareTo(BigDecimal.ZERO) < 0) {

            return notCalculated(
                    request,
                    usageRecord,
                    energy,
                    factor,
                    "The selected grid factor has an invalid value."
            );
        }

        // 9. Calculate carbon emissions
        BigDecimal carbonKgCo2e =
                energy.facilityEnergyKwh()
                        .multiply(factor.getValue())
                        .setScale(8, RoundingMode.HALF_UP);

        // 10. Determine weakest evidence quality
        DataQuality combinedQuality = weakerQuality(
                energy.evidenceQuality(),
                factor.getEvidenceQuality()
        );

        // 11. Document calculation assumptions
        String assumptions =
                "Operational electricity emissions only. "
                        + "Facility energy is multiplied by the applicable "
                        + "regional grid carbon intensity factor. "
                        + "Embodied hardware emissions are excluded. "
                        + "Energy assumptions: " + energy.assumptions()
                        + " Grid factor assumptions: " + factor.getAssumptions();

        // 12. Save successful calculation audit
        auditService.record(
                usageRecord.getOrganization(),
                usageRecord,
                CalculationType.CARBON,
                CalculationStatus.CALCULATED,
                request.energyBasis(),
                request.regionCode(),
                energy.inputEnergyWh(),
                energy.facilityEnergyKwh(),
                factor,
                carbonKgCo2e,
                "kgCO2e",
                combinedQuality,
                "Facility energy (kWh) × grid carbon intensity (kgCO2e/kWh)",
                METHODOLOGY_VERSION,
                assumptions,
                null
        );

        // 13. Return calculated result
        return new CarbonCalculationResponse(
                request.usageRecordId(),
                request.regionCode(),
                request.energyBasis(),
                energy.facilityEnergyKwh(),
                factor.getValue(),
                factor.getUnit(),
                carbonKgCo2e,
                combinedQuality,
                "CALCULATED",
                "Facility energy (kWh) × grid carbon intensity (kgCO2e/kWh)",
                factor.getFactorName(),
                factor.getSourceName(),
                factor.getSourceUrl(),
                factor.getValidFrom(),
                factor.getValidTo(),
                factor.getId(),
                METHODOLOGY_VERSION,
                assumptions,
                null
        );
    }

    // Handles calculations that cannot be completed
    private CarbonCalculationResponse notCalculated(
            CarbonCalculationRequest request,
            AiUsageRecord usageRecord,
            EnergyCalculationResponse energy,
            EnvironmentalFactor factor,
            String reason
    ) {

        auditService.record(
                usageRecord.getOrganization(),
                usageRecord,
                CalculationType.CARBON,
                CalculationStatus.NOT_CALCULATED,
                request.energyBasis(),
                request.regionCode(),
                energy.inputEnergyWh(),
                energy.facilityEnergyKwh(),
                factor,
                null,
                null,
                energy.evidenceQuality(),
                "Facility energy (kWh) × grid carbon intensity (kgCO2e/kWh)",
                METHODOLOGY_VERSION,
                energy.assumptions(),
                reason
        );

        return new CarbonCalculationResponse(
                request.usageRecordId(),
                request.regionCode(),
                request.energyBasis(),
                energy.facilityEnergyKwh(),
                null,
                null,
                null,
                energy.evidenceQuality(),
                "NOT_CALCULATED",
                "Facility energy × grid carbon intensity",
                null,
                null,
                null,
                null,
                null,
                null,
                METHODOLOGY_VERSION,
                "Carbon emissions are not reported when a required input or valid factor is unavailable.",
                reason
        );
    }

    // Returns the weaker of two evidence quality levels
    private DataQuality weakerQuality(
            DataQuality first,
            DataQuality second
    ) {

        if (first == null || second == null) {
            return DataQuality.UNKNOWN;
        }

        return qualityRank(first) >= qualityRank(second)
                ? first
                : second;
    }

    private int qualityRank(DataQuality quality) {

        return switch (quality) {
            case MEASURED -> 1;
            case PROVIDER_REPORTED -> 2;
            case ESTIMATED -> 3;
            case UNKNOWN -> 4;
        };
    }
}
