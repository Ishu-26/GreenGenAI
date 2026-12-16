package com.greengenai.greengenai_backend.service;

import com.greengenai.greengenai_backend.dto.request.CreateEnvironmentalFactorRequest;
import com.greengenai.greengenai_backend.dto.response.EnvironmentalFactorResponse;
import com.greengenai.greengenai_backend.entity.EnvironmentalFactor;
import com.greengenai.greengenai_backend.repository.EnvironmentalFactorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EnvironmentalFactorService {

    private final EnvironmentalFactorRepository repository;

    public EnvironmentalFactorService(
            EnvironmentalFactorRepository repository
    ) {
        this.repository = repository;
    }

    @Transactional
    public EnvironmentalFactorResponse create(
            CreateEnvironmentalFactorRequest request
    ) {

        if (request.validTo() != null &&
                request.validTo().isBefore(request.validFrom())) {
            throw new IllegalArgumentException(
                    "validTo cannot be earlier than validFrom"
            );
        }

        EnvironmentalFactor factor = new EnvironmentalFactor();

        factor.setFactorType(request.factorType());
        factor.setFactorName(request.factorName());
        factor.setRegionCode(request.regionCode().trim().toUpperCase());
        factor.setValue(request.value());
        factor.setUnit(request.unit());
        factor.setSourceName(request.sourceName());
        factor.setSourceUrl(request.sourceUrl());
        factor.setMethodologyVersion(request.methodologyVersion());
        factor.setEvidenceQuality(request.evidenceQuality());
        factor.setAssumptions(request.assumptions());
        factor.setValidFrom(request.validFrom());
        factor.setValidTo(request.validTo());
        factor.setActive(true);

        return toResponse(repository.save(factor));
    }

    @Transactional(readOnly = true)
    public List<EnvironmentalFactorResponse> getAllActive() {

        return repository.findByActiveTrue()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private EnvironmentalFactorResponse toResponse(
            EnvironmentalFactor factor
    ) {

        return new EnvironmentalFactorResponse(
                factor.getId(),
                factor.getFactorType(),
                factor.getFactorName(),
                factor.getRegionCode(),
                factor.getValue(),
                factor.getUnit(),
                factor.getSourceName(),
                factor.getSourceUrl(),
                factor.getMethodologyVersion(),
                factor.getEvidenceQuality(),
                factor.getAssumptions(),
                factor.getValidFrom(),
                factor.getValidTo(),
                factor.isActive(),
                factor.getCreatedAt()
        );
    }
}