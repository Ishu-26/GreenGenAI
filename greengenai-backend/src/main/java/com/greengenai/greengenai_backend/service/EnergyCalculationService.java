
package com.greengenai.greengenai_backend.service;

import com.greengenai.greengenai_backend.dto.request.EnergyCalculationRequest;
import com.greengenai.greengenai_backend.dto.response.EnergyCalculationResponse;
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
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;

@Service
public class EnergyCalculationService {

    private static final BigDecimal THOUSAND =
            new BigDecimal("1000");

    private static final String METHODOLOGY_VERSION =
            "GG-ENERGY-1.0";

    private final AiUsageRecordRepository usageRepository;
    private final EnvironmentalFactorRepository factorRepository;
    private final CurrentUserService currentUserService;
    private final ImpactCalculationAuditService auditService;

    public EnergyCalculationService(
            AiUsageRecordRepository usageRepository,
            EnvironmentalFactorRepository factorRepository,
            CurrentUserService currentUserService,
            ImpactCalculationAuditService auditService
    ) {
        this.usageRepository = usageRepository;
        this.factorRepository = factorRepository;
        this.currentUserService = currentUserService;
        this.auditService = auditService;
    }

    @Transactional
    public EnergyCalculationResponse calculate(
            EnergyCalculationRequest request
    ) {

        // 1. Get authenticated user's organization
        var currentUser =
                currentUserService.getCurrentUserWithOrganization();

        UUID organizationId =
                currentUser.getOrganization().getId();

        // 2. Retrieve usage record within the organization
        AiUsageRecord usageRecord =
                usageRepository.findByIdAndOrganization_Id(
                        request.usageRecordId(),
                        organizationId
                ).orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Usage record not found"
                        )
                );

        BigDecimal inputEnergyWh = usageRecord.getEnergyWh();

        // 3. Handle missing or unknown energy evidence
        if (inputEnergyWh == null
                || usageRecord.getDataQuality() == null
                || usageRecord.getDataQuality() == DataQuality.UNKNOWN) {

            String reason =
                    "Energy cannot be calculated without known energy evidence.";

            return notCalculated(
                    request,
                    usageRecord,
                    inputEnergyWh,
                    null,
                    null,
                    DataQuality.UNKNOWN,
                    null,
                    "Energy value is missing or its evidence quality is UNKNOWN.",
                    reason
            );
        }

        // 4. Validate energy consumption
        if (inputEnergyWh.signum() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.UNPROCESSABLE_CONTENT,
                    "Energy consumption cannot be negative"
            );
        }

        // 5. Determine calculation date
        ZoneId zoneId;

        try {
            zoneId = request.timeZone() == null
                    || request.timeZone().isBlank()
                    ? ZoneOffset.UTC
                    : ZoneId.of(request.timeZone());

        } catch (Exception exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid time zone"
            );
        }

        LocalDate calculationDate =
                usageRecord.getTimestamp()
                        .atZone(zoneId)
                        .toLocalDate();

        BigDecimal facilityEnergyWh;
        BigDecimal pueValue = null;
        EnvironmentalFactor pueFactor = null;

        DataQuality finalQuality =
                usageRecord.getDataQuality();

        String assumptions;
        String calculationMethod;

        // 6. Calculate according to energy basis
        if (request.energyBasis() == EnergyBasis.FACILITY_TOTAL) {

            facilityEnergyWh = inputEnergyWh;

            calculationMethod =
                    "Facility energy = supplied facility energy";

            assumptions =
                    "Input energy already includes facility overhead. "
                            + "PUE was not applied.";

        } else {

            // IT equipment energy requires a valid PUE factor
            List<EnvironmentalFactor> factors =
                    factorRepository.findApplicableFactors(
                            EnvironmentalFactorType.POWER_USAGE_EFFECTIVENESS,
                            request.regionCode().trim(),
                            calculationDate
                    );

            if (factors.isEmpty()) {

                String reason =
                        "No valid PUE factor found for the supplied region and date.";

                return notCalculated(
                        request,
                        usageRecord,
                        inputEnergyWh,
                        null,
                        null,
                        usageRecord.getDataQuality(),
                        "IT equipment energy × PUE",
                        "PUE factor was unavailable.",
                        reason
                );
            }

            pueFactor = factors.getFirst();

            // Validate PUE unit
            if (pueFactor.getUnit() == null
                    || !"dimensionless".equalsIgnoreCase(
                    pueFactor.getUnit().trim())) {

                return notCalculated(
                        request,
                        usageRecord,
                        inputEnergyWh,
                        null,
                        pueFactor,
                        weakerQuality(
                                usageRecord.getDataQuality(),
                                pueFactor.getEvidenceQuality()
                        ),
                        "IT equipment energy × PUE",
                        "PUE factor: " + pueFactor.getAssumptions(),
                        "PUE factor must use the dimensionless unit."
                );
            }

            pueValue = pueFactor.getValue();

            // Validate PUE value
            if (pueValue == null
                    || pueValue.compareTo(BigDecimal.ONE) < 0) {

                return notCalculated(
                        request,
                        usageRecord,
                        inputEnergyWh,
                        null,
                        pueFactor,
                        weakerQuality(
                                usageRecord.getDataQuality(),
                                pueFactor.getEvidenceQuality()
                        ),
                        "IT equipment energy × PUE",
                        "PUE factor: " + pueFactor.getAssumptions(),
                        "PUE factor must be greater than or equal to 1."
                );
            }

            // Calculate facility energy
            facilityEnergyWh =
                    inputEnergyWh.multiply(pueValue);

            finalQuality = weakerQuality(
                    usageRecord.getDataQuality(),
                    pueFactor.getEvidenceQuality()
            );

            calculationMethod =
                    "Facility energy = IT equipment energy × PUE";

            assumptions =
                    "PUE factor: " + pueValue + ". "
                            + pueFactor.getAssumptions();
        }

        // 7. Convert Wh to kWh
        BigDecimal facilityEnergyKwh =
                facilityEnergyWh.divide(
                        THOUSAND,
                        8,
                        RoundingMode.HALF_UP
                );

        // 8. Record successful calculation
        auditService.record(
                usageRecord.getOrganization(),
                usageRecord,
                CalculationType.ENERGY,
                CalculationStatus.CALCULATED,
                request.energyBasis(),
                request.regionCode(),
                inputEnergyWh,
                facilityEnergyKwh,
                pueFactor,
                facilityEnergyKwh,
                "kWh",
                finalQuality,
                calculationMethod,
                METHODOLOGY_VERSION,
                assumptions,
                null
        );

        // 9. Return calculation result
        return new EnergyCalculationResponse(
                usageRecord.getId(),
                request.regionCode().trim().toUpperCase(),
                request.energyBasis(),
                inputEnergyWh,
                pueValue,
                facilityEnergyWh,
                facilityEnergyKwh,
                finalQuality,
                "CALCULATED",
                calculationMethod,
                assumptions,
                pueFactor == null ? null : pueFactor.getId(),
                METHODOLOGY_VERSION,
                null
        );
    }

    // Handles all unsuccessful energy calculation attempts
    private EnergyCalculationResponse notCalculated(
            EnergyCalculationRequest request,
            AiUsageRecord usageRecord,
            BigDecimal inputEnergyWh,
            BigDecimal facilityEnergyWh,
            EnvironmentalFactor factor,
            DataQuality availableQuality,
            String calculationMethod,
            String assumptions,
            String reason
    ) {

        // 1. Record unsuccessful calculation
        auditService.record(
                usageRecord.getOrganization(),
                usageRecord,
                CalculationType.ENERGY,
                CalculationStatus.NOT_CALCULATED,
                request.energyBasis(),
                request.regionCode(),
                inputEnergyWh,
                facilityEnergyWh,
                factor,
                null,
                null,
                availableQuality == null
                        ? DataQuality.UNKNOWN
                        : availableQuality,
                calculationMethod == null
                        ? "Energy calculation"
                        : calculationMethod,
                METHODOLOGY_VERSION,
                assumptions,
                reason
        );

        // 2. Return NOT_CALCULATED response
        return new EnergyCalculationResponse(
                usageRecord.getId(),
                request.regionCode(),
                request.energyBasis(),
                inputEnergyWh,
                factor == null ? null : factor.getValue(),
                facilityEnergyWh,
                null,
                availableQuality == null
                        ? DataQuality.UNKNOWN
                        : availableQuality,
                "NOT_CALCULATED",
                calculationMethod,
                assumptions,
                factor == null ? null : factor.getId(),
                METHODOLOGY_VERSION,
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
