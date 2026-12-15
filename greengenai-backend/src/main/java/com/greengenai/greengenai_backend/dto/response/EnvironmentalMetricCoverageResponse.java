package com.greengenai.greengenai_backend.dto.response;

public record EnvironmentalMetricCoverageResponse(

        Long recordsWithValue,

        Double coveragePercentage

) {
}