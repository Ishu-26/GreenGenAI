package com.greengenai.greengenai_backend.controller;

import com.greengenai.greengenai_backend.dto.request.EnergyCalculationRequest;
import com.greengenai.greengenai_backend.dto.response.EnergyCalculationResponse;
import com.greengenai.greengenai_backend.service.EnergyCalculationService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/impact/energy")
public class EnergyCalculationController {

    private final EnergyCalculationService service;

    public EnergyCalculationController(
            EnergyCalculationService service
    ) {
        this.service = service;
    }

    @PostMapping("/calculate")
    @PreAuthorize("hasAuthority('ROLE_ORG_ADMIN') || hasAuthority('ROLE_PLATFORM_ADMIN') || hasAuthority('ROLE_SUSTAINABILITY_MANAGER') || hasAuthority('ROLE_AI_DEVELOPER')")
    public EnergyCalculationResponse calculate(
            @Valid @RequestBody EnergyCalculationRequest request
    ) {
        return service.calculate(request);
    }
}