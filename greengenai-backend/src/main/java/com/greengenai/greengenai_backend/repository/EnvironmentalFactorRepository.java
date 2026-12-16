package com.greengenai.greengenai_backend.repository;

import com.greengenai.greengenai_backend.entity.EnvironmentalFactor;
import com.greengenai.greengenai_backend.enums.EnvironmentalFactorType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EnvironmentalFactorRepository
        extends JpaRepository<EnvironmentalFactor, UUID> {

    List<EnvironmentalFactor> findByActiveTrue();

    List<EnvironmentalFactor> findByFactorTypeAndActiveTrue(
            EnvironmentalFactorType factorType
    );

    Optional<EnvironmentalFactor>
    findFirstByFactorTypeAndRegionCodeAndActiveTrueAndValidFromLessThanEqualAndValidToGreaterThanEqualOrderByValidFromDesc(
            EnvironmentalFactorType factorType,
            String regionCode,
            LocalDate date1,
            LocalDate date2
    );

    List<EnvironmentalFactor> findByRegionCodeIgnoreCaseAndActiveTrue(
            String regionCode
    );

    @Query("""
    SELECT f
    FROM EnvironmentalFactor f
    WHERE f.factorType = :factorType
      AND UPPER(f.regionCode) = UPPER(:regionCode)
      AND f.active = true
      AND f.validFrom <= :date
      AND (f.validTo IS NULL OR f.validTo >= :date)
    ORDER BY f.validFrom DESC
""")
    List<EnvironmentalFactor> findApplicableFactors(
            @Param("factorType") EnvironmentalFactorType factorType,
            @Param("regionCode") String regionCode,
            @Param("date") LocalDate date
    );
}