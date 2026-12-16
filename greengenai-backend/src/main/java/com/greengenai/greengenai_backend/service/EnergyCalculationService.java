package com.greengenai.greengenai_backend.service;

import com.greengenai.greengenai_backend.dto.request.EnergyCalculationRequest;
import com.greengenai.greengenai_backend.dto.response.EnergyCalculationResponse;
import com.greengenai.greengenai_backend.entity.AiUsageRecord;
import com.greengenai.greengenai_backend.entity.EnvironmentalFactor;
import com.greengenai.greengenai_backend.enums.DataQuality;
import com.greengenai.greengenai_backend.enums.EnergyBasis;
import com.greengenai.greengenai_backend.enums.EnvironmentalFactorType;
import com.greengenai.greengenai_backend.repository.AiUsageRecordRepository;
import com.greengenai.greengenai_backend.repository.EnvironmentalFactorRepository;
import com.greengenai.greengenai_backend.service.CurrentUserService;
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

    public EnergyCalculationService(
            AiUsageRecordRepository usageRepository,
            EnvironmentalFactorRepository factorRepository,
            CurrentUserService currentUserService
    ) {
        this.usageRepository = usageRepository;
        this.factorRepository = factorRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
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
        if (inputEnergyWh == null ||
                usageRecord.getDataQuality() == null ||
                usageRecord.getDataQuality() == DataQuality.UNKNOWN) {

            return new EnergyCalculationResponse(
                    usageRecord.getId(),
                    request.regionCode(),
                    request.energyBasis(),
                    inputEnergyWh,
                    null,
                    null,
                    null,
                    DataQuality.UNKNOWN,
                    "NOT_CALCULATED",
                    null,
                    "Energy cannot be calculated without known energy evidence.",
                    null,
                    METHODOLOGY_VERSION,
                    "Energy value is missing or its evidence quality is UNKNOWN."
            );
        }

        if (inputEnergyWh.signum() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.UNPROCESSABLE_CONTENT,
                    "Energy consumption cannot be negative"
            );
        }

        // 4. Determine calculation date
        ZoneId zoneId;

        try {
            zoneId = request.timeZone() == null ||
                    request.timeZone().isBlank()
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
        UUID pueFactorId = null;
        DataQuality finalQuality = usageRecord.getDataQuality();

        String assumptions;
        String calculationMethod;

        // 5. Calculate according to energy basis
        if (request.energyBasis() == EnergyBasis.FACILITY_TOTAL) {

            facilityEnergyWh = inputEnergyWh;

            calculationMethod =
                    "Facility energy = supplied facility energy";

            assumptions =
                    "Input energy already includes facility overhead. " +
                            "PUE was not applied.";

        } else {

            // IT equipment energy requires a valid PUE factor
            List<EnvironmentalFactor> factors =
                    factorRepository.findApplicableFactors(
                            EnvironmentalFactorType.POWER_USAGE_EFFECTIVENESS,
                            request.regionCode().trim(),
                            calculationDate
                    );

            if (factors.isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.UNPROCESSABLE_CONTENT,
                        "No valid PUE factor found for the supplied region and date"
                );
            }

            EnvironmentalFactor pueFactor = factors.getFirst();

            if (!"dimensionless".equalsIgnoreCase(
                    pueFactor.getUnit().trim())) {

                throw new ResponseStatusException(
                        HttpStatus.UNPROCESSABLE_CONTENT,
                        "PUE factor must use the dimensionless unit"
                );
            }

            pueValue = pueFactor.getValue();
            pueFactorId = pueFactor.getId();

            if (pueValue == null ||
                    pueValue.compareTo(BigDecimal.ONE) < 0) {

                throw new ResponseStatusException(
                        HttpStatus.UNPROCESSABLE_CONTENT,
                        "PUE factor must be greater than or equal to 1"
                );
            }

            facilityEnergyWh =
                    inputEnergyWh.multiply(pueValue);

            finalQuality = combineQuality(
                    usageRecord.getDataQuality(),
                    pueFactor.getEvidenceQuality()
            );

            calculationMethod =
                    "Facility energy = IT equipment energy × PUE";

            assumptions =
                    "PUE factor: " + pueValue +
                            ". " + pueFactor.getAssumptions();
        }

        // 6. Convert Wh to kWh
        BigDecimal facilityEnergyKwh =
                facilityEnergyWh.divide(
                        THOUSAND,
                        8,
                        RoundingMode.HALF_UP
                );

        // 7. Return calculation result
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
                pueFactorId,
                METHODOLOGY_VERSION,
                null
        );
    }

    private DataQuality combineQuality(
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