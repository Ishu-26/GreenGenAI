
package com.greengenai.greengenai_backend.security;

import com.greengenai.greengenai_backend.entity.AppUser;
import com.greengenai.greengenai_backend.enums.UserStatus;
import com.greengenai.greengenai_backend.repository.AppUserRepository;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;



import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.jspecify.annotations.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final AppUserRepository appUserRepository;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            AppUserRepository appUserRepository) {

        this.jwtService = jwtService;
        this.appUserRepository = appUserRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {
        System.out.println("====== CUSTOM JWT FILTER IS RUNNING ======");

        String authHeader = request.getHeader("Authorization");
        System.out.println(
                request.getMethod()
                        + " "
                        + request.getRequestURI()
                        + " | Authorization present="
                        + (authHeader != null)
        );

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);

        try {
            Claims claims = jwtService.extractAllClaims(token);

            // Extract email from JWT
            String email = claims.getSubject();

            if (email != null &&
                    SecurityContextHolder.getContext().getAuthentication() == null) {

                // Fetch latest user details from PostgreSQL
                AppUser user = appUserRepository
                        .findByEmailIgnoreCase(email)
                        .orElse(null);

                // Authenticate only active users
                if (user == null) {
                    System.out.println("JWT user not found: " + email);
                } else if (user.getStatus() != UserStatus.ACTIVE) {
                    System.out.println("JWT user is not active: "
                            + email + ", status=" + user.getStatus());
                } else {
                    String currentRole = user.getRole().name();

                    var authorities = List.of(
                            new SimpleGrantedAuthority("ROLE_" + currentRole)
                    );

                    var authentication =
                            new UsernamePasswordAuthenticationToken(
                                    email,
                                    null,
                                    authorities
                            );

                    authentication.setDetails(
                            new WebAuthenticationDetailsSource()
                                    .buildDetails(request)
                    );

                    SecurityContextHolder.getContext()
                            .setAuthentication(authentication);

                    System.out.println(
                            "Authenticated " + email
                                    + " with authorities " + authorities
                                    + " for " + request.getRequestURI()
                    );
                }
            }

        } catch (JwtException | IllegalArgumentException exception) {
        System.out.println("JWT validation failed for "
                + request.getRequestURI()
                + ": "
                + exception.getMessage());

        SecurityContextHolder.clearContext();
    }

        filterChain.doFilter(request, response);
    }
}
