package com.greengenai.greengenai_backend.service;


import com.greengenai.greengenai_backend.dto.request.RegisterRequest;
import com.greengenai.greengenai_backend.dto.response.RegisterResponse;
import com.greengenai.greengenai_backend.entity.AppUser;
import com.greengenai.greengenai_backend.entity.Organization;
import com.greengenai.greengenai_backend.enums.OrganizationStatus;
import com.greengenai.greengenai_backend.enums.UserRole;
import com.greengenai.greengenai_backend.enums.UserStatus;
import com.greengenai.greengenai_backend.repository.AppUserRepository;
import com.greengenai.greengenai_backend.repository.OrganizationRepository;
import com.greengenai.greengenai_backend.security.JwtService;


import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.greengenai.greengenai_backend.dto.request.LoginRequest;
import com.greengenai.greengenai_backend.dto.response.LoginResponse;

@Service
public class AuthService {

    private final AppUserRepository appUserRepository;
    private final OrganizationRepository organizationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            AppUserRepository appUserRepository,
            OrganizationRepository organizationRepository,
            PasswordEncoder passwordEncoder, JwtService jwtService) {

        this.appUserRepository = appUserRepository;
        this.organizationRepository = organizationRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public RegisterResponse register(RegisterRequest request) {

        // 1. Check whether email already exists
        if (appUserRepository.existsByEmailIgnoreCase(
                request.email().trim())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An account with this email already exists"
            );
        }

        // 2. Create a new organization
        Organization organization = new Organization();

        organization.setName(request.organizationName().trim());
        organization.setIndustry(request.industry());
        organization.setCountry(request.country());
        organization.setStatus(OrganizationStatus.ACTIVE);

        Organization savedOrganization =
                organizationRepository.save(organization);

        // 3. Create the user
        AppUser user = new AppUser();

        user.setFullName(request.fullName().trim());
        user.setEmail(request.email().trim().toLowerCase());

        // Never store the original password
        user.setPasswordHash(
                passwordEncoder.encode(request.password())
        );

        // Automatically assign organization admin role
        user.setRole(UserRole.ORG_ADMIN);
        user.setStatus(UserStatus.ACTIVE);
        user.setOrganization(savedOrganization);

        AppUser savedUser = appUserRepository.save(user);

        // 4. Return safe response
        return new RegisterResponse(
                "Registration successful!",
                savedUser.getId(),
                savedUser.getFullName(),
                savedUser.getEmail(),
                savedUser.getRole().name(),
                savedOrganization.getId(),
                savedOrganization.getName()
        );
    }

    @Transactional(readOnly = true)

    public LoginResponse login(LoginRequest request) {

        // 1. Find user by email
        AppUser user = appUserRepository
                .findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Invalid email or password"
                ));

        // 2. Check account status
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Your account is not active"
            );
        }

        // 3. Verify password
        boolean passwordMatches = passwordEncoder.matches(
                request.password(),
                user.getPasswordHash()
        );

        if (!passwordMatches) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid email or password"
            );
        }

        // 4. Generate JWT
        String token = jwtService.generateToken(user);

        // 5. Get organization details
        Organization organization = user.getOrganization();

        // 6. Return profile + JWT
        return new LoginResponse(
                "Login successful!",
                token,
                "Bearer",
                jwtService.getExpirationMs() / 1000,
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name(),
                user.getStatus().name(),
                organization != null ? organization.getId() : null,
                organization != null ? organization.getName() : null
        );
    }


}

