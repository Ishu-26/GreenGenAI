package com.greengenai.greengenai_backend.controller;

import com.greengenai.greengenai_backend.dto.request.CreateEnvironmentalFactorRequest;
import com.greengenai.greengenai_backend.dto.response.EnvironmentalFactorResponse;
import com.greengenai.greengenai_backend.service.EnvironmentalFactorService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/environmental-factors")
public class EnvironmentalFactorController {

    private final EnvironmentalFactorService service;

    public EnvironmentalFactorController(
            EnvironmentalFactorService service
    ) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('PLATFORM_ADMIN')")
    public EnvironmentalFactorResponse create(
            @Valid @RequestBody CreateEnvironmentalFactorRequest request
    ) {
        return service.create(request);
    }

    @GetMapping
    @PreAuthorize("hasRole('PLATFORM_ADMIN')")
    public List<EnvironmentalFactorResponse> getAllActive() {
        return service.getAllActive();
    }
}