
package com.greengenai.greengenai_backend.controller;

import com.greengenai.greengenai_backend.dto.request.WaterCalculationRequest;
import com.greengenai.greengenai_backend.dto.response.WaterCalculationResponse;
import com.greengenai.greengenai_backend.service.WaterCalculationService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/impact/water")
public class WaterCalculationController {

    private final WaterCalculationService waterCalculationService;

    public WaterCalculationController(
            WaterCalculationService waterCalculationService
    ) {
        this.waterCalculationService = waterCalculationService;
    }

    @PostMapping("/calculate")
    @PreAuthorize("hasAnyRole('PLATFORM_ADMIN', 'ORG_ADMIN', "
            + "'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER')")
    public WaterCalculationResponse calculateWater(
            @Valid @RequestBody WaterCalculationRequest request
    ) {
        return waterCalculationService.calculateWater(request);
    }
}
