package com.greengenai.greengenai_backend.controller;




import com.greengenai.greengenai_backend.dto.request.RegisterRequest;
import com.greengenai.greengenai_backend.dto.response.RegisterResponse;
import com.greengenai.greengenai_backend.service.AuthService;
import com.greengenai.greengenai_backend.dto.request.LoginRequest;
import com.greengenai.greengenai_backend.dto.response.LoginResponse;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import java.util.Map;
import java.util.Objects;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }


    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request) {

        LoginResponse response = authService.login(request);

        return ResponseEntity.ok(response);
    }


    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        RegisterResponse response =
                authService.register(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    @GetMapping("/me")
    public ResponseEntity<Map<String, String>> me(
            Authentication authentication) {

        return ResponseEntity.ok(
                Map.of(
                        "message", "You are authenticated!",
                        "email", authentication.getName(),
                        "role", authentication.getAuthorities()
                                .iterator()
                                .next()
                                .getAuthority()
                )
        );
    }



}
