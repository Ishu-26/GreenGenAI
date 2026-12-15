package com.greengenai.greengenai_backend.service;



import com.greengenai.greengenai_backend.entity.AppUser;
import com.greengenai.greengenai_backend.enums.UserStatus;
import com.greengenai.greengenai_backend.repository.AppUserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class CurrentUserService {

    private final AppUserRepository appUserRepository;

    public CurrentUserService(AppUserRepository appUserRepository) {
        this.appUserRepository = appUserRepository;
    }

    public AppUser getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                authentication.getPrincipal().equals("anonymousUser")) {
            throw new AccessDeniedException("User is not authenticated");
        }

        String email = authentication.getName();

        AppUser user = appUserRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new AccessDeniedException("User account not found"));

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new AccessDeniedException("User account is not active");
        }

        return user;
    }

    public AppUser getCurrentUserWithOrganization() {

        AppUser user = getCurrentUser();

        if (user.getOrganization() == null) {
            throw new AccessDeniedException(
                    "This operation requires an organization account"
            );
        }

        return user;
    }
}
