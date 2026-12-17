
package com.greengenai.greengenai_backend.controller;

import com.greengenai.greengenai_backend.dto.request.CarbonCalculationRequest;
import com.greengenai.greengenai_backend.dto.response.CarbonCalculationResponse;
import com.greengenai.greengenai_backend.service.CarbonCalculationService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/impact/carbon")
public class CarbonCalculationController {

    private final CarbonCalculationService carbonCalculationService;

    public CarbonCalculationController(
            CarbonCalculationService carbonCalculationService
    ) {
        this.carbonCalculationService = carbonCalculationService;
    }

    @PostMapping("/calculate")
    @PreAuthorize("hasAnyRole('PLATFORM_ADMIN', 'ORG_ADMIN', "
            + "'SUSTAINABILITY_MANAGER', 'AI_DEVELOPER')")
    public CarbonCalculationResponse calculateCarbon(
            @Valid @RequestBody CarbonCalculationRequest request
    ) {
        return carbonCalculationService.calculateCarbon(request);
    }
}
