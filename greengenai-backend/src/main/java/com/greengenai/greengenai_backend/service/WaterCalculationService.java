
package com.greengenai.greengenai_backend.service;

import com.greengenai.greengenai_backend.dto.request.EnergyCalculationRequest;
import com.greengenai.greengenai_backend.dto.request.WaterCalculationRequest;
import com.greengenai.greengenai_backend.dto.response.EnergyCalculationResponse;
import com.greengenai.greengenai_backend.dto.response.WaterCalculationResponse;
import com.greengenai.greengenai_backend.entity.AiUsageRecord;
import com.greengenai.greengenai_backend.entity.EnvironmentalFactor;
import com.greengenai.greengenai_backend.enums.CalculationStatus;
import com.greengenai.greengenai_backend.enums.CalculationType;
import com.greengenai.greengenai_backend.enums.DataQuality;
import com.greengenai.greengenai_backend.enums.EnergyBasis;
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
public class WaterCalculationService {

    private static final String METHODOLOGY_VERSION = "GG-WATER-1.0";
    private static final String EXPECTED_UNIT = "L/kWh";

    private final EnergyCalculationService energyCalculationService;
    private final AiUsageRecordRepository usageRecordRepository;
    private final EnvironmentalFactorRepository factorRepository;
    private final CurrentUserService currentUserService;
    private final ImpactCalculationAuditService auditService;

    public WaterCalculationService(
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
    public WaterCalculationResponse calculateWater(
            WaterCalculationRequest request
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

        // 4. Stop if energy calculation is unavailable
        if (!"CALCULATED".equals(energy.calculationStatus())
                || energy.facilityEnergyKwh() == null) {

            return notCalculated(
                    request,
                    usageRecord,
                    energy,
                    null,
                    "Energy calculation is unavailable."
            );
        }

        // 5. Select energy denominator matching the factor's basis
        BigDecimal energyKwh;
        String energyDenominator;

        if (request.energyBasis() == EnergyBasis.IT_EQUIPMENT) {

            if (energy.inputEnergyWh() == null) {
                return notCalculated(
                        request,
                        usageRecord,
                        energy,
                        null,
                        "IT equipment energy is unavailable."
                );
            }

            energyKwh = energy.inputEnergyWh()
                    .divide(
                            BigDecimal.valueOf(1000),
                            8,
                            RoundingMode.HALF_UP
                    );

            energyDenominator = "IT equipment energy";

        } else {

            if (energy.facilityEnergyKwh() == null) {
                return notCalculated(
                        request,
                        usageRecord,
                        energy,
                        null,
                        "Facility energy is unavailable."
                );
            }

            energyKwh = energy.facilityEnergyKwh();
            energyDenominator = "Facility energy";
        }

        // 6. Determine usage date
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

        // 7. Find applicable water intensity factors
        List<EnvironmentalFactor> factors =
                factorRepository.findApplicableFactors(
                        EnvironmentalFactorType.WATER_USAGE_EFFECTIVENESS,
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

        // 8. Handle missing water factor
        if (factor == null) {
            return notCalculated(
                    request,
                    usageRecord,
                    energy,
                    null,
                    "No valid water intensity factor was found for "
                            + request.regionCode() + " on " + usageDate
            );
        }

        // 9. Validate water factor value
        if (factor.getValue() == null
                || factor.getValue().compareTo(BigDecimal.ZERO) < 0) {

            return notCalculated(
                    request,
                    usageRecord,
                    energy,
                    factor,
                    "The selected water factor has an invalid value."
            );
        }

        // 10. Calculate water consumption
        BigDecimal waterLitres = energyKwh
                .multiply(factor.getValue())
                .setScale(8, RoundingMode.HALF_UP);

        // 11. Combine evidence quality
        DataQuality combinedQuality = weakerQuality(
                energy.evidenceQuality(),
                factor.getEvidenceQuality()
        );

        // 12. Document calculation assumptions
        String assumptions =
                "Water consumption is estimated using energy multiplied "
                        + "by a regional water intensity factor. "
                        + "Energy denominator: " + energyDenominator + ". "
                        + "The factor's assumptions must use the same denominator. "
                        + "This calculation does not represent total watershed "
                        + "impact or water scarcity. "
                        + "Energy assumptions: " + energy.assumptions()
                        + " Water factor assumptions: " + factor.getAssumptions();

        // 13. Record successful calculation
        auditService.record(
                usageRecord.getOrganization(),
                usageRecord,
                CalculationType.WATER,
                CalculationStatus.CALCULATED,
                request.energyBasis(),
                request.regionCode(),
                energy.inputEnergyWh(),
                energy.facilityEnergyKwh(),
                factor,
                waterLitres,
                "L",
                combinedQuality,
                "Energy (kWh) × water intensity (L/kWh)",
                METHODOLOGY_VERSION,
                assumptions,
                null
        );

        // 14. Return calculated result
        return new WaterCalculationResponse(
                request.usageRecordId(),
                request.regionCode(),
                request.energyBasis(),
                energyDenominator,
                energyKwh,
                factor.getValue(),
                factor.getUnit(),
                waterLitres,
                combinedQuality,
                "CALCULATED",
                "Energy (kWh) × water intensity (L/kWh)",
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

    // Handles all unsuccessful water calculation attempts
    private WaterCalculationResponse notCalculated(
            WaterCalculationRequest request,
            AiUsageRecord usageRecord,
            EnergyCalculationResponse energy,
            EnvironmentalFactor factor,
            String reason
    ) {

        // Use the weakest available evidence quality
        DataQuality availableQuality =
                factor == null
                        ? (energy.evidenceQuality() == null
                           ? DataQuality.UNKNOWN
                           : energy.evidenceQuality())
                        : weakerQuality(
                        energy.evidenceQuality(),
                        factor.getEvidenceQuality()
                );

        // Record unsuccessful calculation before returning
        auditService.record(
                usageRecord.getOrganization(),
                usageRecord,
                CalculationType.WATER,
                CalculationStatus.NOT_CALCULATED,
                request.energyBasis(),
                request.regionCode(),
                energy.inputEnergyWh(),
                energy.facilityEnergyKwh(),
                factor,
                null,
                null,
                availableQuality,
                "Energy (kWh) × water intensity (L/kWh)",
                METHODOLOGY_VERSION,
                energy.assumptions(),
                reason
        );

        return new WaterCalculationResponse(
                request.usageRecordId(),
                request.regionCode(),
                request.energyBasis(),
                null,
                null,
                null,
                null,
                null,
                availableQuality,
                "NOT_CALCULATED",
                "Energy (kWh) × water intensity (L/kWh)",
                null,
                null,
                null,
                null,
                null,
                null,
                METHODOLOGY_VERSION,
                "Water consumption is not reported when a required "
                        + "input or valid factor is unavailable.",
                reason
        );
    }

    // Returns the weaker evidence quality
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
